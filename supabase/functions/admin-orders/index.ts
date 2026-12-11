// Supabase Edge Function: admin panel backend.
// Every request carries the admin code. It is checked here, on the server, never in the browser bundle.
//  - First use: the code is the ADMIN_CODE secret.
//  - After the admin changes it from the panel: the new code is stored hashed (PBKDF2) in admin_settings
//    and takes over; ADMIN_CODE is then ignored.
//  - 5 wrong guesses in a row lock the panel for 15 minutes.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const STATUSES = ["awaiting_payment", "verifying_payment", "processing", "completed", "cancelled"];
const METHODS = ["bt", "at", "ingame", "plus"];
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

async function hash(code: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100_000 }, key, 256);
  return hex(bits);
}
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function getSetting(key: string) {
  const { data } = await db.from("admin_settings").select("value").eq("key", key).maybeSingle();
  return data?.value as string | undefined;
}
const putSetting = (key: string, value: string) => db.from("admin_settings").upsert({ key, value });

async function codeMatches(code: string) {
  const stored = await getSetting("code_hash"); // "salt:hash"
  if (stored) {
    const [salt, h] = stored.split(":");
    return same(await hash(code, salt), h);
  }
  const env = Deno.env.get("ADMIN_CODE");
  return Boolean(env) && same(code, env!);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  if (typeof body.code !== "string") return json({ error: "invalid_code" }, 401);

  // Lockout
  const lock = JSON.parse((await getSetting("lock")) ?? '{"fails":0,"until":0}') as { fails: number; until: number };
  if (lock.until > Date.now()) return json({ error: "locked", retry_in: Math.ceil((lock.until - Date.now()) / 1000) }, 429);

  if (!(await codeMatches(body.code))) {
    const fails = lock.fails + 1;
    await putSetting("lock", JSON.stringify(fails >= MAX_FAILS ? { fails: 0, until: Date.now() + LOCK_MS } : { fails, until: 0 }));
    return json({ error: "invalid_code", left: Math.max(0, MAX_FAILS - fails) }, 401);
  }
  if (lock.fails) await putSetting("lock", '{"fails":0,"until":0}');

  switch (body.action) {
    case "check":
      return json({ ok: true });

    case "list": {
      const { data, error } = await db.from("orders").select("*").order("created_at", { ascending: false }).limit(1000);
      if (error) return json({ error: error.message }, 500);
      return json({ orders: data });
    }

    case "set_status": {
      if (typeof body.id !== "string" || typeof body.status !== "string" || !STATUSES.includes(body.status)) return json({ error: "bad_request" }, 400);
      const { error } = await db.from("orders").update({ status: body.status }).eq("id", body.id);
      return error ? json({ error: error.message }, 500) : json({ ok: true });
    }

    case "rates": {
      const { data, error } = await db.from("method_rates").select("method, rate_eur, updated_at");
      return error ? json({ error: error.message }, 500) : json({ rates: data });
    }

    case "set_rate": {
      const rate = Number(body.rate);
      if (typeof body.method !== "string" || !METHODS.includes(body.method) || !Number.isFinite(rate) || rate <= 0 || rate > 1000)
        return json({ error: "bad_request" }, 400);
      const { error } = await db.from("method_rates").upsert({ method: body.method, rate_eur: Math.round(rate * 100) / 100, updated_at: new Date().toISOString() });
      return error ? json({ error: error.message }, 500) : json({ ok: true });
    }

    case "users": {
      const [{ data: list, error }, { data: profiles }, { data: bans }] = await Promise.all([
        db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
        db.from("profiles").select("id, roblox_username, roblox_display_name"),
        db.from("bans").select("user_id, reason, banned_at"),
      ]);
      if (error) return json({ error: error.message }, 500);
      const p = new Map((profiles ?? []).map((x) => [x.id, x]));
      const b = new Map((bans ?? []).map((x) => [x.user_id, x]));
      return json({
        users: list.users.map((u) => ({
          id: u.id, email: u.email, created_at: u.created_at, last_sign_in_at: u.last_sign_in_at,
          roblox_username: p.get(u.id)?.roblox_username ?? null,
          ban: b.get(u.id) ?? null,
        })),
      });
    }

    case "ban": {
      if (typeof body.user_id !== "string") return json({ error: "bad_request" }, 400);
      const reason = typeof body.reason === "string" ? body.reason.slice(0, 300) : null;
      const { error } = await db.from("bans").upsert({ user_id: body.user_id, reason, banned_at: new Date().toISOString() });
      if (error) return json({ error: error.message }, 500);
      // Stop their open orders from being worked on.
      await db.from("orders").update({ status: "cancelled" }).eq("user_id", body.user_id).eq("status", "awaiting_payment");
      return json({ ok: true });
    }

    case "unban": {
      if (typeof body.user_id !== "string") return json({ error: "bad_request" }, 400);
      const { error } = await db.from("bans").delete().eq("user_id", body.user_id);
      return error ? json({ error: error.message }, 500) : json({ ok: true });
    }

    case "change_code": {
      const next = body.new_code;
      if (typeof next !== "string" || next.length < 6 || next.length > 64) return json({ error: "weak_code" }, 400);
      const salt = crypto.randomUUID();
      const { error } = await putSetting("code_hash", `${salt}:${await hash(next, salt)}`);
      return error ? json({ error: error.message }, 500) : json({ ok: true });
    }

    default:
      return json({ error: "unknown_action" }, 400);
  }
});
