import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { METHODS, eur, getMethod, loadRates, num } from "@/lib/pricing";

interface Order {
  id: string; user_id: string; method: string; roblox_username: string; amount: number; total_eur: number;
  payment_method: string; delivery_details: string | null; status: string; created_at: string;
}
interface Ban { reason: string | null; banned_at: string }
interface User { id: string; email: string | null; created_at: string; last_sign_in_at: string | null; roblox_username: string | null; ban: Ban | null }

const STATUSES = ["awaiting_payment", "verifying_payment", "processing", "completed", "cancelled"];
const LABEL: Record<string, string> = {
  awaiting_payment: "Awaiting payment", verifying_payment: "Verifying payment", processing: "Processing", completed: "Completed", cancelled: "Cancelled",
};
const TABS = ["Overview", "Orders", "Pricing", "Users", "Security"] as const;
type Tab = (typeof TABS)[number];
const KEY = "robuy_admin_code";

class AdminError extends Error { constructor(public code: string, public extra?: Record<string, unknown>) { super(code); } }

async function call(body: Record<string, unknown>) {
  if (!supabase) throw new AdminError("offline");
  const { data, error } = await supabase.functions.invoke("admin-orders", { body });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    const j = ctx ? await ctx.json().catch(() => null) : null;
    throw new AdminError(j?.error ?? "network", j ?? undefined);
  }
  return data;
}

const field = "w-full rounded-xl border border-line bg-night px-4 py-2.5 outline-none focus:border-blurple";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-5">
      <div className="label">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</div>
      {sub && <div className="mt-1 text-sm text-mute">{sub}</div>}
    </div>
  );
}

export default function Admin() {
  const [code, setCode] = useState(() => sessionStorage.getItem(KEY) ?? "");
  const [authed, setAuthed] = useState(false);
  const [input, setInput] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Tab>("Overview");
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [rates, setRates] = useState<Record<string, string>>({});
  const [toast, setToast] = useState("");

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2600); };
  const lock = useCallback(() => { sessionStorage.removeItem(KEY); setCode(""); setAuthed(false); setOrders([]); setUsers([]); }, []);

  const loadAll = useCallback(async (c: string) => {
    const [o, u, r] = await Promise.all([call({ code: c, action: "list" }), call({ code: c, action: "users" }), call({ code: c, action: "rates" })]);
    setOrders(o.orders ?? []);
    setUsers(u.users ?? []);
    setRates(Object.fromEntries((r.rates ?? []).map((x: { method: string; rate_eur: number }) => [x.method, String(x.rate_eur)])));
  }, []);

  useEffect(() => {
    if (!code) return;
    loadAll(code).then(() => setAuthed(true)).catch(lock);
  }, [code, loadAll, lock]);

  async function unlock(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      await call({ code: input.trim(), action: "check" });
      sessionStorage.setItem(KEY, input.trim());
      setCode(input.trim());
    } catch (x) {
      const a = x as AdminError;
      setErr(
        a.code === "locked" ? `Too many attempts. Try again in ${Math.ceil(Number(a.extra?.retry_in ?? 900) / 60)} min.`
        : a.code === "invalid_code" ? `Wrong access code.${typeof a.extra?.left === "number" ? ` ${a.extra.left} attempt${a.extra.left === 1 ? "" : "s"} left.` : ""}`
        : "Couldn't reach the admin service.");
    } finally { setBusy(false); }
  }

  const act = async (body: Record<string, unknown>, ok: string, reload = true) => {
    try { await call({ code, ...body }); flash(ok); if (reload) await loadAll(code); return true; }
    catch (x) { flash(`Failed: ${(x as AdminError).code}`); return false; }
  };

  if (!authed) {
    return (
      <section className="wrap flex min-h-[80vh] items-center pt-32 pb-24">
        <form onSubmit={unlock} className="card mx-auto w-full max-w-sm p-8">
          <div className="label">Restricted</div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Admin access</h1>
          <p className="mt-2 text-sm text-mute">Enter the access code to manage RoBuy.</p>
          <input type="password" autoComplete="off" autoFocus value={input} onChange={(e) => setInput(e.target.value)}
            placeholder="Access code" className={`${field} mt-6 py-3 text-lg tracking-widest`} />
          {err && <p className="mt-3 text-sm text-brick">{err}</p>}
          <button disabled={busy || !input} className="btn btn-ink mt-5 w-full disabled:opacity-50">{busy ? "Checking…" : "Unlock"}</button>
        </form>
      </section>
    );
  }

  return (
    <section className="wrap pt-36 pb-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-5xl md:text-7xl">Admin</h1>
        <div className="flex gap-3">
          <button onClick={() => loadAll(code).then(() => flash("Refreshed"))} className="btn btn-line">Refresh</button>
          <button onClick={lock} className="btn btn-line">Lock</button>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-2 border-b border-line pb-4">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === t ? "bg-snow text-night" : "border border-line text-mute hover:text-snow"}`}>{t}</button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "Overview" && <Overview orders={orders} users={users} />}
        {tab === "Orders" && <Orders orders={orders} users={users} onStatus={(id, status) => {
          setOrders((r) => r.map((o) => (o.id === id ? { ...o, status } : o)));
          act({ action: "set_status", id, status }, "Status updated", false);
        }} />}
        {tab === "Pricing" && <Pricing rates={rates} setRates={setRates} onSave={async (m) => {
          const ok = await act({ action: "set_rate", method: m, rate: Number(rates[m]) }, `${getMethod(m).name} price saved`);
          if (ok) loadRates();
        }} />}
        {tab === "Users" && <Users users={users} onBan={(u, reason) => act({ action: "ban", user_id: u.id, reason }, "User banned")}
          onUnban={(u) => act({ action: "unban", user_id: u.id }, "User unbanned")} />}
        {tab === "Security" && <Security onChange={async (next) => {
          const ok = await act({ action: "change_code", new_code: next }, "Access code changed", false);
          if (ok) { sessionStorage.setItem(KEY, next); setCode(next); }
          return ok;
        }} />}
      </div>

      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-line bg-panel2 px-5 py-2.5 text-sm shadow-xl">{toast}</div>}
    </section>
  );
}

function Overview({ orders, users }: { orders: Order[]; users: User[] }) {
  const s = useMemo(() => {
    const done = orders.filter((o) => o.status === "completed");
    const open = orders.filter((o) => ["awaiting_payment", "verifying_payment", "processing"].includes(o.status));
    const day = Date.now() - 864e5;
    return {
      revenue: done.reduce((a, o) => a + Number(o.total_eur), 0),
      robux: done.reduce((a, o) => a + o.amount, 0),
      open: open.length,
      toVerify: orders.filter((o) => o.status === "verifying_payment").length,
      today: orders.filter((o) => new Date(o.created_at).getTime() > day).length,
      banned: users.filter((u) => u.ban).length,
    };
  }, [orders, users]);
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Completed revenue" value={eur(s.revenue)} sub={`${num(s.robux)} R$ delivered`} />
        <Stat label="Needs your attention" value={String(s.toVerify)} sub="payments waiting to be verified" />
        <Stat label="Open orders" value={String(s.open)} sub="not completed or cancelled" />
        <Stat label="Orders, last 24h" value={String(s.today)} />
        <Stat label="Users" value={String(users.length)} />
        <Stat label="Banned" value={String(s.banned)} />
      </div>
      <div>
        <div className="label mb-3">Latest orders</div>
        <div className="border-t border-line">
          {orders.slice(0, 6).map((o) => (
            <div key={o.id} className="flex flex-wrap justify-between gap-2 border-b border-line py-3 text-sm">
              <span><b>{o.roblox_username}</b> · {getMethod(o.method).name}</span>
              <span className="font-mono">{num(o.amount)} R$ · {eur(o.total_eur)} · {LABEL[o.status] ?? o.status}</span>
            </div>
          ))}
          {orders.length === 0 && <p className="py-4 text-mute">No orders yet.</p>}
        </div>
      </div>
    </div>
  );
}

function Orders({ orders, users, onStatus }: { orders: Order[]; users: User[]; onStatus: (id: string, s: string) => void }) {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const email = useMemo(() => new Map(users.map((u) => [u.id, u.email ?? ""])), [users]);
  const shown = orders.filter((o) =>
    (filter === "all" || o.status === filter) &&
    (!q || `${o.id} ${o.roblox_username} ${email.get(o.user_id) ?? ""}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {["all", ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`rounded-full border px-4 py-1.5 text-sm ${filter === s ? "border-blurple bg-blurple/20" : "border-line text-mute"}`}>
            {s === "all" ? `All (${orders.length})` : `${LABEL[s]} (${orders.filter((o) => o.status === s).length})`}
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search username, email or ID" className={`${field} ml-auto max-w-xs`} />
      </div>
      <div className="mt-6 border-t border-line">
        {shown.length === 0 && <p className="py-8 text-mute">No orders match.</p>}
        {shown.map((o) => (
          <div key={o.id} className="grid gap-4 border-b border-line py-5 md:grid-cols-[1.2fr_1fr_1fr_auto] md:items-center">
            <div>
              <div className="text-lg font-semibold">{getMethod(o.method).name} · {o.roblox_username}</div>
              <div className="font-mono text-xs text-mute">#{o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleString()}</div>
              <div className="text-xs text-mute">{email.get(o.user_id)}</div>
            </div>
            <div className="font-mono text-sm">{num(o.amount)} R$ · {eur(o.total_eur)}</div>
            <div className="text-sm text-mute">
              <div>Pays by {o.payment_method}</div>
              {o.delivery_details && <div className="break-all">{o.delivery_details}</div>}
            </div>
            <select value={o.status} onChange={(e) => onStatus(o.id, e.target.value)} className="rounded-xl border border-line bg-panel px-3 py-2 text-sm">
              {STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

function Pricing({ rates, setRates, onSave }: { rates: Record<string, string>; setRates: (r: Record<string, string>) => void; onSave: (m: string) => void }) {
  return (
    <div>
      <p className="max-w-xl text-mute">Price in EUR per 1,000 R$. Changes go live on the site straight away, and the server recalculates every new order from these rates.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {METHODS.map((m) => {
          const v = rates[m.id] ?? "";
          const bad = !(Number(v) > 0);
          return (
            <div key={m.id} className="card p-5">
              <div className="flex items-baseline justify-between"><div className="font-semibold">{m.name}</div><div className="label">{m.code}</div></div>
              <div className="mt-4 flex items-center gap-3">
                <span className="text-mute">€</span>
                <input type="number" min="0.01" step="0.01" value={v} onChange={(e) => setRates({ ...rates, [m.id]: e.target.value })} className={`${field} tabular-nums`} />
                <span className="whitespace-nowrap text-sm text-mute">/ 1,000 R$</span>
              </div>
              <button disabled={bad} onClick={() => onSave(m.id)} className="btn btn-ink mt-4 w-full disabled:opacity-50">Save price</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Users({ users, onBan, onUnban }: { users: User[]; onBan: (u: User, reason: string) => void; onUnban: (u: User) => void }) {
  const [q, setQ] = useState("");
  const [target, setTarget] = useState<User | null>(null);
  const [reason, setReason] = useState("");
  const shown = users.filter((u) => !q || `${u.email} ${u.roblox_username}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search email or Roblox username" className={`${field} max-w-sm`} />
      <div className="mt-6 border-t border-line">
        {shown.length === 0 && <p className="py-8 text-mute">No users.</p>}
        {shown.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4">
            <div>
              <div className="font-semibold">{u.email} {u.ban && <span className="ml-2 rounded-full bg-brick/20 px-2 py-0.5 text-xs text-brick">Banned</span>}</div>
              <div className="text-sm text-mute">Roblox: {u.roblox_username ?? "—"} · joined {new Date(u.created_at).toLocaleDateString()}</div>
              {u.ban?.reason && <div className="text-sm text-brick">Reason: {u.ban.reason}</div>}
            </div>
            {u.ban
              ? <button onClick={() => onUnban(u)} className="btn btn-line">Unban</button>
              : <button onClick={() => { setTarget(u); setReason(""); }} className="btn btn-line !text-brick">Ban</button>}
          </div>
        ))}
      </div>
      {target && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={() => setTarget(null)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); onBan(target, reason); setTarget(null); }} className="card w-full max-w-md p-7">
            <h2 className="text-xl font-semibold">Ban {target.email}?</h2>
            <p className="mt-2 text-sm text-mute">They'll be signed out, can't place orders, and their unpaid orders are cancelled.</p>
            <input autoFocus value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (shown to the user)" className={`${field} mt-5`} />
            <div className="mt-5 flex gap-3">
              <button type="submit" className="btn btn-ink flex-1">Ban user</button>
              <button type="button" onClick={() => setTarget(null)} className="btn btn-line">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Security({ onChange }: { onChange: (next: string) => Promise<boolean> }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [busy, setBusy] = useState(false);
  const problem = a.length < 6 ? "At least 6 characters." : a !== b ? "The two codes don't match." : "";
  return (
    <form className="card max-w-md p-7" onSubmit={async (e) => { e.preventDefault(); setBusy(true); if (await onChange(a)) { setA(""); setB(""); } setBusy(false); }}>
      <h2 className="text-xl font-semibold">Change access code</h2>
      <p className="mt-2 text-sm text-mute">The new code is stored hashed on the server and replaces the old one immediately. Five wrong guesses lock the panel for 15 minutes.</p>
      <input type="password" autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} placeholder="New access code" className={`${field} mt-5`} />
      <input type="password" autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} placeholder="Repeat new code" className={`${field} mt-3`} />
      {a && problem && <p className="mt-3 text-sm text-brick">{problem}</p>}
      <button disabled={busy || Boolean(problem) || !a} className="btn btn-ink mt-5 w-full disabled:opacity-50">{busy ? "Saving…" : "Change code"}</button>
    </form>
  );
}
