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

type AdminApiKey = { key: string; legacyJwt: boolean };

function getAdminApiKey(): AdminApiKey | null {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return { key: legacy, legacyJwt: true };

  const directSecret = Deno.env.get("SUPABASE_SECRET_KEY");
  if (directSecret) return { key: directSecret, legacyJwt: false };

  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    if (typeof keys.default === "string" && keys.default.length > 0) {
      return { key: keys.default, legacyJwt: false };
    }
  } catch {
    return null;
  }
  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const adminKey = getAdminApiKey();
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const authorization = req.headers.get("authorization");

  if (!supabaseUrl || !adminKey || !anonKey) {
    console.error("delete-account is missing a required Supabase environment variable");
    return json({ error: "delete_service_not_configured" }, 503);
  }
  if (!authorization?.startsWith("Bearer ")) return json({ error: "authentication_required" }, 401);

  const userResponse = await fetch(supabaseUrl + "/auth/v1/user", {
    headers: { apikey: anonKey, Authorization: authorization },
  });
  if (!userResponse.ok) return json({ error: "invalid_session" }, 401);

  const user = await userResponse.json();
  if (!user?.id || typeof user.id !== "string") return json({ error: "invalid_session" }, 401);

  const deleteResponse = await fetch(
    supabaseUrl + "/auth/v1/admin/users/" + encodeURIComponent(user.id),
    {
      method: "DELETE",
      // Modern sb_secret keys must be sent in apikey only; they are not JWTs.
      // Legacy service_role keys are JWTs, so both headers remain valid for them.
      headers: adminKey.legacyJwt
        ? { apikey: adminKey.key, Authorization: "Bearer " + adminKey.key }
        : { apikey: adminKey.key },
    },
  );

  if (!deleteResponse.ok) {
    const detail = await deleteResponse.text();
    console.error("Supabase account deletion failed", deleteResponse.status, detail.slice(0, 300));
    return json({ error: "account_deletion_failed" }, 502);
  }

  return json({ deleted: true });
});
