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
        db.from("profiles").select("id, roblox_username, roblox_display_name, balance_eur"),
        db.from("bans").select("user_id, reason, banned_at"),
      ]);
      if (error) return json({ error: error.message }, 500);
      const p = new Map((profiles ?? []).map((x) => [x.id, x]));
      const b = new Map((bans ?? []).map((x) => [x.user_id, x]));
      return json({
        users: list.users.map((u) => ({
          id: u.id, email: u.email, created_at: u.created_at, last_sign_in_at: u.last_sign_in_at,
          roblox_username: p.get(u.id)?.roblox_username ?? null,
          balance: Number(p.get(u.id)?.balance_eur ?? 0),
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

    case "adjust_balance": {
      const delta = Number(body.delta);
      if (typeof body.user_id !== "string" || !Number.isFinite(delta) || delta === 0 || Math.abs(delta) > 100000) return json({ error: "bad_request" }, 400);
      const { data, error } = await db.rpc("admin_adjust_balance", {
        p_user: body.user_id, p_delta: Math.round(delta * 100) / 100, p_note: typeof body.note === "string" ? body.note : "",
      });
      if (error) return json({ error: /balance_eur_check/.test(error.message) ? "insufficient_balance" : error.message }, 400);
      return json({ ok: true, balance: Number(data) });
    }

    // ---- Order chat ----
    case "inbox": {
      const { data, error } = await db.from("order_messages").select("*").order("created_at", { ascending: true }).limit(3000);
      return error ? json({ error: error.message }, 500) : json({ messages: data });
    }
    case "order_thread": {
      if (typeof body.order_id !== "string") return json({ error: "bad_request" }, 400);
      const { data, error } = await db.from("order_messages").select("*").eq("order_id", body.order_id).order("created_at", { ascending: true });
      return error ? json({ error: error.message }, 500) : json({ messages: data });
    }
    case "ticket_thread": {
      if (typeof body.ticket_id !== "string") return json({ error: "bad_request" }, 400);
      const { data, error } = await db.from("ticket_messages").select("*").eq("ticket_id", body.ticket_id).order("created_at", { ascending: true });
      return error ? json({ error: error.message }, 500) : json({ messages: data });
    }
    case "order_reply": {
      if (typeof body.order_id !== "string" || typeof body.body !== "string" || !body.body.trim()) return json({ error: "bad_request" }, 400);
      const { error } = await db.from("order_messages").insert({ order_id: body.order_id, sender: "admin", body: body.body.trim().slice(0, 2000) });
      return error ? json({ error: error.message }, 500) : json({ ok: true });
    }

    // ---- Support tickets ----
    case "tickets": {
      const [t, m] = await Promise.all([
        db.from("tickets").select("*").order("updated_at", { ascending: false }).limit(500),
        db.from("ticket_messages").select("*").order("created_at", { ascending: true }).limit(5000),
      ]);
      if (t.error || m.error) return json({ error: (t.error ?? m.error)!.message }, 500);
      return json({ tickets: t.data, messages: m.data });
    }
    case "ticket_reply": {
      if (typeof body.ticket_id !== "string" || typeof body.body !== "string" || !body.body.trim()) return json({ error: "bad_request" }, 400);
      const { error } = await db.from("ticket_messages").insert({ ticket_id: body.ticket_id, sender: "admin", body: body.body.trim().slice(0, 4000) });
      if (error) return json({ error: error.message }, 500);
      await db.from("tickets").update({ updated_at: new Date().toISOString() }).eq("id", body.ticket_id);
      return json({ ok: true });
    }
    case "ticket_status": {
      if (typeof body.ticket_id !== "string" || !["open", "closed"].includes(String(body.status))) return json({ error: "bad_request" }, 400);
      const { error } = await db.from("tickets").update({ status: body.status, updated_at: new Date().toISOString() }).eq("id", body.ticket_id);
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
