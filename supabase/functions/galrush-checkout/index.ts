import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY");
  const appBaseUrl = Deno.env.get("APP_BASE_URL");
  if (!supabaseUrl || !supabaseAnonKey || !stripeSecret || !appBaseUrl) {
    return json({ error: "payments_not_configured", message: "Stripe secrets and APP_BASE_URL must be configured by the project owner." }, 503);
  }

  const authorization = req.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "authentication_required" }, 401);

  let body: { product_key?: string };
  try { body = await req.json(); } catch { return json({ error: "invalid_json" }, 400); }

  const productKey = body.product_key;
  if (productKey !== "no_ads" && productKey !== "season_pass") {
    return json({ error: "unknown_product" }, 400);
  }

  const priceId = productKey === "no_ads"
    ? Deno.env.get("STRIPE_PRICE_NO_ADS")
    : Deno.env.get("STRIPE_PRICE_SEASON_PASS");
  if (!priceId) return json({ error: "product_price_not_configured" }, 503);

  const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: supabaseAnonKey, Authorization: authorization },
  });
  if (!userResponse.ok) return json({ error: "invalid_session" }, 401);

  const user = await userResponse.json();
  if (!user?.id) return json({ error: "invalid_session" }, 401);

  const ownedUrl = new URL(`${supabaseUrl}/rest/v1/player_entitlements`);
  ownedUrl.searchParams.set("select", "product_key");
  ownedUrl.searchParams.set("user_id", `eq.${user.id}`);
  ownedUrl.searchParams.set("product_key", `eq.${productKey}`);
  ownedUrl.searchParams.set("status", "eq.active");
  const ownedResponse = await fetch(ownedUrl, {
    headers: { apikey: supabaseAnonKey, Authorization: authorization },
  });
  if (!ownedResponse.ok) return json({ error: "entitlement_check_failed" }, 502);
  const owned = await ownedResponse.json();
  if (Array.isArray(owned) && owned.length) return json({ error: "already_owned" }, 409);

  const base = appBaseUrl.replace(/\/+$/, "");
  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("success_url", `${base}/?galrush_purchase=success&session_id={CHECKOUT_SESSION_ID}`);
  params.set("cancel_url", `${base}/?galrush_purchase=cancelled`);
  params.set("client_reference_id", user.id);
  params.set("payment_method_types[0]", "card");
  params.set("line_items[0][price]", priceId);
  params.set("line_items[0][quantity]", "1");
  params.set("metadata[user_id]", user.id);
  params.set("metadata[product_key]", productKey);
  params.set("allow_promotion_codes", "false");

  const stripeResponse = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeSecret}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });
  const session = await stripeResponse.json();
  if (!stripeResponse.ok || !session?.url) {
    console.error("Stripe Checkout session creation failed", session?.error?.type || stripeResponse.status);
    return json({ error: "checkout_creation_failed" }, 502);
  }

  return json({ url: session.url, session_id: session.id, product_key: productKey });
});
