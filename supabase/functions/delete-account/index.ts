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

function getSecretKey(): string | null {
  const direct = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SECRET_KEY");
  if (direct) return direct;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    return keys.default || null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = getSecretKey();
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const authorization = req.headers.get("authorization");

  if (!supabaseUrl || !serviceKey || !anonKey) {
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
      headers: {
        apikey: serviceKey,
        Authorization: "Bearer " + serviceKey,
      },
    },
  );

  if (!deleteResponse.ok) {
    const detail = await deleteResponse.text();
    console.error("Supabase account deletion failed", deleteResponse.status, detail.slice(0, 300));
    return json({ error: "account_deletion_failed" }, 502);
  }

  return json({ deleted: true });
});
