import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const encoder = new TextEncoder();

function hex(bytes: Uint8Array): string {
  return [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function verifyStripeSignature(rawBody: string, header: string, secret: string): Promise<boolean> {
  const values = header.split(",").map(part => part.trim());
  const timestamp = values.find(part => part.startsWith("t="))?.slice(2);
  const signatures = values.filter(part => part.startsWith("v1=")).map(part => part.slice(3));
  if (!timestamp || !/^\d+$/.test(timestamp) || !signatures.length) return false;
  const seconds = Number(timestamp);
  if (!Number.isSafeInteger(seconds) || Math.abs(Date.now() / 1000 - seconds) > 300) return false;

  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signed = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${rawBody}`));
  const expected = hex(new Uint8Array(signed));
  return signatures.some(signature => constantTimeEqual(signature, expected));
}

async function stripeFetch(path: string, secret: string) {
  return await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
}

async function applyPurchase(
  supabaseUrl: string,
  serviceKey: string,
  args: Record<string, unknown>,
  functionName: string,
) {
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${functionName}`, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!response.ok) {
    const message = await response.text();
    console.error("Supabase entitlement RPC failed", response.status, message.slice(0, 300));
    throw new Error("entitlement_update_failed");
  }
  return await response.json();
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SECRET_KEY");
  if (!stripeSecret || !webhookSecret || !supabaseUrl || !serviceKey) {
    return new Response("Webhook is not configured", { status: 503 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing Stripe signature", { status: 400 });
  const rawBody = await req.text();
  let valid = false;
  try { valid = await verifyStripeSignature(rawBody, signature, webhookSecret); }
  catch { valid = false; }
  if (!valid) return new Response("Invalid Stripe signature", { status: 400 });

  let event: any;
  try { event = JSON.parse(rawBody); }
  catch { return new Response("Invalid JSON", { status: 400 }); }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data?.object;
      if (!session?.id || session.mode !== "payment" || session.payment_status !== "paid") {
        return new Response("Payment not completed", { status: 200 });
      }
      const userId = session.metadata?.user_id;
      const productKey = session.metadata?.product_key;
      if (!userId || !["no_ads", "season_pass"].includes(productKey)) {
        return new Response("Missing purchase metadata", { status: 400 });
      }
      if (session.client_reference_id !== userId) return new Response("Customer reference mismatch", { status: 400 });

      const expectedPrice = productKey === "no_ads"
        ? Deno.env.get("STRIPE_PRICE_NO_ADS")
        : Deno.env.get("STRIPE_PRICE_SEASON_PASS");
      if (!expectedPrice) return new Response("Product price is not configured", { status: 503 });

      const itemsResponse = await stripeFetch(`checkout/sessions/${encodeURIComponent(session.id)}/line_items?limit=2`, stripeSecret);
      if (!itemsResponse.ok) return new Response("Unable to verify Checkout line items", { status: 502 });
      const items = await itemsResponse.json();
      const lineItems = Array.isArray(items.data) ? items.data : [];
      if (lineItems.length !== 1 || lineItems[0]?.price?.id !== expectedPrice || lineItems[0]?.quantity !== 1) {
        return new Response("Checkout price verification failed", { status: 400 });
      }

      const paymentIntentId = typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id;
      if (!paymentIntentId) return new Response("Missing payment intent", { status: 400 });

      await applyPurchase(supabaseUrl, serviceKey, {
        p_event_id: String(event.id),
        p_event_type: String(event.type),
        p_user_id: userId,
        p_product_key: productKey,
        p_checkout_session_id: String(session.id),
        p_payment_intent_id: String(paymentIntentId),
      }, "apply_stripe_entitlement");
    }

    if (event.type === "charge.refunded" || event.type === "charge.dispute.created") {
      const charge = event.data?.object;
      const refundedFully = event.type !== "charge.refunded" || Number(charge?.amount_refunded) >= Number(charge?.amount);
      if (!refundedFully) return new Response("Partial refund recorded; entitlement retained", { status: 200 });
      const paymentIntentId = typeof charge?.payment_intent === "string"
        ? charge.payment_intent
        : charge?.payment_intent?.id;
      if (paymentIntentId) {
        await applyPurchase(supabaseUrl, serviceKey, {
          p_event_id: String(event.id),
          p_event_type: String(event.type),
          p_payment_intent_id: String(paymentIntentId),
          p_new_status: event.type === "charge.dispute.created" ? "disputed" : "refunded",
        }, "revoke_stripe_entitlement");
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200, headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Stripe webhook processing error", String(error));
    return new Response("Webhook processing failed", { status: 500 });
  }
});
