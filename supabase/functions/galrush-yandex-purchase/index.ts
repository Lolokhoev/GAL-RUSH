import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const allowedProducts = new Set(["no_ads", "season_pass"]);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function readDefaultKey(rawName: string): string | null {
  const raw = Deno.env.get(rawName);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed?.default === "string" ? parsed.default : null;
  } catch {
    return null;
  }
}

function decodeBase64(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, "");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function verifyYandexSignature(signature: string, secret: string) {
  if (typeof signature !== "string" || signature.length > 64_000) {
    throw new Error("invalid_signature");
  }
  const separator = signature.indexOf(".");
  if (separator <= 0 || separator === signature.length - 1 || signature.indexOf(".", separator + 1) !== -1) {
    throw new Error("invalid_signature_format");
  }

  const encodedHmac = signature.slice(0, separator);
  const encodedPayload = signature.slice(separator + 1);
  const message = decodeBase64(encodedPayload);
  const receivedHmac = decodeBase64(encodedHmac);
  const payloadText = new TextDecoder("utf-8", { fatal: true }).decode(message);
  const payload = JSON.parse(payloadText);

  if (payload?.algorithm !== "HMAC-SHA256" || !payload?.data) {
    throw new Error("invalid_signature_payload");
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const valid = await crypto.subtle.verify("HMAC", key, receivedHmac, message);
  if (!valid) throw new Error("signature_verification_failed");

  return payload;
}

function extractPurchases(data: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(data)) {
    return data.filter((item): item is Record<string, unknown> => !!item && typeof item === "object");
  }
  if (!data || typeof data !== "object") return [];
  const item = data as Record<string, unknown>;
  if (Array.isArray(item.purchases)) {
    return item.purchases.filter((value): value is Record<string, unknown> => !!value && typeof value === "object");
  }
  return [item];
}

function productDetails(item: Record<string, unknown>) {
  const product = item.product && typeof item.product === "object"
    ? item.product as Record<string, unknown>
    : null;
  const productKey = String(product?.id ?? item.productID ?? item.product_id ?? "");
  const purchaseToken = String(item.token ?? item.purchaseToken ?? "");
  return { productKey, purchaseToken, developerPayload: item.developerPayload };
}

async function authenticateUser(supabaseUrl: string, publishableKey: string, authorization: string) {
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: publishableKey, Authorization: authorization },
  });
  if (!response.ok) return null;
  const user = await response.json();
  return typeof user?.id === "string" ? user.id : null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY")
    || readDefaultKey("SUPABASE_PUBLISHABLE_KEYS");
  const legacyServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const serviceKey = legacyServiceRoleKey
    || Deno.env.get("SUPABASE_SECRET_KEY")
    || readDefaultKey("SUPABASE_SECRET_KEYS");
  const yandexSecret = Deno.env.get("YAGAMES_PURCHASE_SECRET");

  if (!supabaseUrl || !publishableKey || !serviceKey || !yandexSecret) {
    return json({ error: "purchase_verification_not_configured" }, 503);
  }

  const authorization = req.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: "authentication_required" }, 401);
  }

  let body: { signature?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  let userId: string | null;
  try {
    userId = await authenticateUser(supabaseUrl, publishableKey, authorization);
  } catch {
    userId = null;
  }
  if (!userId) return json({ error: "invalid_session" }, 401);

  let signedPayload: Record<string, unknown>;
  try {
    signedPayload = await verifyYandexSignature(String(body.signature || ""), yandexSecret);
  } catch (error) {
    console.warn("Yandex purchase signature rejected:", String(error));
    return json({ error: "invalid_purchase_signature" }, 400);
  }

  const items = extractPurchases(signedPayload.data);
  if (!items.length) return json({ error: "empty_purchase_payload" }, 400);

  const applied: string[] = [];
  const alreadyOwned: string[] = [];
  const ignored: string[] = [];
  for (const item of items) {
    const { productKey, purchaseToken, developerPayload } = productDetails(item);
    if (!allowedProducts.has(productKey)) {
      ignored.push(productKey || "unknown");
      continue;
    }
    if (!purchaseToken || purchaseToken.length > 512) {
      return json({ error: "missing_purchase_token" }, 400);
    }
    if (typeof item.errorCode === "string" && item.errorCode.trim()) {
      return json({ error: "purchase_provider_error" }, 409);
    }

    if (typeof developerPayload === "string" && developerPayload.length) {
      try {
        const payload = JSON.parse(developerPayload);
        if (payload?.game && payload.game !== "gal-rush") {
          return json({ error: "developer_payload_mismatch" }, 400);
        }
        if (payload?.product_key && payload.product_key !== productKey) {
          return json({ error: "developer_payload_mismatch" }, 400);
        }
      } catch {
        return json({ error: "invalid_developer_payload" }, 400);
      }
    }

    const rpcHeaders: Record<string, string> = {
      apikey: serviceKey,
      "Content-Type": "application/json",
    };
    // Legacy service_role keys are JWTs. New sb_secret_ keys are API keys,
    // not JWTs, and Supabase explicitly requires apikey-only authentication.
    if (legacyServiceRoleKey) rpcHeaders.Authorization = `Bearer ${legacyServiceRoleKey}`;
    const rpcResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/apply_yandex_entitlement`, {
      method: "POST",
      headers: rpcHeaders,
      body: JSON.stringify({
        p_user_id: userId,
        p_product_key: productKey,
        p_purchase_token: purchaseToken,
      }),
    });
    if (!rpcResponse.ok) {
      console.error("Yandex entitlement RPC failed:", rpcResponse.status, (await rpcResponse.text()).slice(0, 250));
      return json({ error: "entitlement_write_failed" }, 502);
    }

    const result = await rpcResponse.json();
    if (result === "token_already_used") {
      return json({ error: "purchase_token_already_used" }, 409);
    }
    if (result === "already_owned" || result === "already_active") alreadyOwned.push(productKey);
    else if (result === "applied") applied.push(productKey);
    else return json({ error: "unexpected_entitlement_result" }, 502);
  }

  return json({ ok: true, applied, alreadyOwned, ignored });
});
