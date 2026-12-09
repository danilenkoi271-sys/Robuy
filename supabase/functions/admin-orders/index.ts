// Supabase Edge Function: admin panel backend.
// Access is gated by the ADMIN_CODE secret (set it in Supabase > Edge Functions > Secrets).
// The code is checked here, on the server, and never ships in the browser bundle.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const STATUSES = ["awaiting_payment", "verifying_payment", "processing", "completed", "cancelled"];
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

// Constant-time string compare.
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let body: { code?: unknown; action?: unknown; id?: unknown; status?: unknown };
  try { body = await req.json(); } catch { return json({ error: "bad_request" }, 400); }

  const secret = Deno.env.get("ADMIN_CODE");
  if (!secret) return json({ error: "not_configured" }, 500);
  if (typeof body.code !== "string" || !same(body.code, secret)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return json({ error: "invalid_code" }, 401);
  }

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  if (body.action === "check") return json({ ok: true });

  if (body.action === "list") {
    const { data, error } = await db.from("orders").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) return json({ error: error.message }, 500);
    return json({ orders: data });
  }

  if (body.action === "set_status") {
    if (typeof body.id !== "string" || typeof body.status !== "string" || !STATUSES.includes(body.status))
      return json({ error: "bad_request" }, 400);
    const { error } = await db.from("orders").update({ status: body.status }).eq("id", body.id);
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true });
  }

  return json({ error: "unknown_action" }, 400);
});
