import { FormEvent, useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { eur, getMethod, num } from "@/lib/pricing";

interface Row {
  id: string; method: string; roblox_username: string; amount: number; total_eur: number;
  payment_method: string; delivery_details: string | null; status: string; created_at: string;
}
const STATUSES = ["awaiting_payment", "verifying_payment", "processing", "completed", "cancelled"];
const LABEL: Record<string, string> = {
  awaiting_payment: "Awaiting payment", verifying_payment: "Verifying payment", processing: "Processing", completed: "Completed", cancelled: "Cancelled",
};
const KEY = "robuy_admin_code";

async function call(body: Record<string, unknown>) {
  if (!supabase) throw new Error("Backend is not connected.");
  const { data, error } = await supabase.functions.invoke("admin-orders", { body });
  if (error) {
    // A non-2xx response carries the JSON body in error.context
    const ctx = (error as { context?: Response }).context;
    const j = ctx ? await ctx.json().catch(() => null) : null;
    throw new Error(j?.error ?? error.message);
  }
  return data;
}

export default function Admin() {
  const [code, setCode] = useState(() => sessionStorage.getItem(KEY) ?? "");
  const [authed, setAuthed] = useState(false);
  const [input, setInput] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [filter, setFilter] = useState("all");

  const load = useCallback(async (c: string) => {
    const r = await call({ code: c, action: "list" });
    setRows(r.orders ?? []);
  }, []);

  const lock = () => { sessionStorage.removeItem(KEY); setCode(""); setAuthed(false); setRows([]); };

  useEffect(() => {
    if (!code) return;
    load(code).then(() => setAuthed(true)).catch(() => lock());
  }, [code, load]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      await call({ code: input.trim(), action: "check" });
      sessionStorage.setItem(KEY, input.trim());
      setCode(input.trim());
    } catch (x) {
      setErr((x as Error).message === "invalid_code" ? "Wrong access code." : "Couldn't reach the admin service.");
    } finally { setBusy(false); }
  }

  async function setStatus(id: string, status: string) {
    setRows((r) => r.map((o) => (o.id === id ? { ...o, status } : o)));
    try { await call({ code, action: "set_status", id, status }); } catch { load(code); }
  }

  if (!authed) {
    return (
      <section className="wrap flex min-h-[80vh] items-center pt-32 pb-24">
        <form onSubmit={submit} className="card mx-auto w-full max-w-sm p-8">
          <div className="label">Restricted</div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Admin access</h1>
          <p className="mt-2 text-sm text-mute">Enter the access code to manage orders.</p>
          <input
            type="password" inputMode="numeric" autoComplete="off" autoFocus value={input}
            onChange={(e) => setInput(e.target.value)} placeholder="Access code"
            className="mt-6 w-full rounded-xl border border-line bg-night px-4 py-3 text-lg tracking-widest outline-none focus:border-blurple"
          />
          {err && <p className="mt-3 text-sm text-brick">{err}</p>}
          <button disabled={busy || !input} className="btn btn-ink mt-5 w-full disabled:opacity-50">{busy ? "Checking…" : "Unlock"}</button>
        </form>
      </section>
    );
  }

  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter);
  return (
    <section className="wrap pt-36 pb-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-5xl md:text-7xl">Admin</h1>
        <div className="flex gap-3">
          <button onClick={() => load(code)} className="btn btn-line">Refresh</button>
          <button onClick={lock} className="btn btn-line">Lock</button>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        {["all", ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`rounded-full border px-4 py-1.5 text-sm ${filter === s ? "border-blurple bg-blurple/20 text-snow" : "border-line text-mute"}`}>
            {s === "all" ? `All (${rows.length})` : `${LABEL[s]} (${rows.filter((r) => r.status === s).length})`}
          </button>
        ))}
      </div>
      <div className="mt-8 border-t border-line">
        {shown.length === 0 && <p className="py-8 text-mute">No orders.</p>}
        {shown.map((r) => (
          <div key={r.id} className="grid gap-4 border-b border-line py-6 md:grid-cols-[1.2fr_1fr_1fr_auto] md:items-center">
            <div>
              <div className="text-lg font-semibold">{getMethod(r.method).name} · {r.roblox_username}</div>
              <div className="font-mono text-xs text-mute">#{r.id.slice(0, 8)} · {new Date(r.created_at).toLocaleString()}</div>
            </div>
            <div className="font-mono text-sm">{num(r.amount)} R$ · {eur(r.total_eur)}</div>
            <div className="text-sm text-mute">
              <div>Pays by {r.payment_method}</div>
              {r.delivery_details && <div className="break-all">{r.delivery_details}</div>}
            </div>
            <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2 text-sm">
              {STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
            </select>
          </div>
        ))}
      </div>
    </section>
  );
}
