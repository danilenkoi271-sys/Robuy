import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { eur, getMethod, num } from "@/lib/pricing";
import { Lines, Reveal } from "@/lib/motion";
import { Thread, type Msg } from "@/components/Thread";

interface Row { id: string; method: string; amount: number; total_eur: number; status: string; created_at: string; amount_due?: number; crypto?: string | null }
const STEPS = ["awaiting_payment", "verifying_payment", "processing", "completed"];
const LABEL: Record<string, string> = {
  awaiting_payment: "Awaiting payment", verifying_payment: "Verifying payment", processing: "Processing", completed: "Completed", cancelled: "Cancelled",
};

export default function Dashboard() {
  const { user, loading, signOut } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(true);
  const [balance, setBalance] = useState(0);
  const [chat, setChat] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase || !user) { setBusy(false); return; }
    supabase.from("profiles").select("balance_eur").eq("id", user.id).maybeSingle().then(({ data }) => setBalance(Number(data?.balance_eur ?? 0)));
    supabase.from("orders").select("*").order("created_at", { ascending: false })
      .then(({ data }) => { setRows((data as Row[]) ?? []); setBusy(false); });
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <section className="wrap pt-40 pb-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Lines as="h1" onLoad className="display text-6xl md:text-8xl" lines={["Your", <em key="o">orders.</em>]} />
        <div className="flex gap-3">
          <Link to="/order/bt" className="btn btn-ink">New order</Link>
          <button onClick={signOut} className="btn btn-line">Sign out</button>
        </div>
      </div>
      <p className="mt-4 text-mute">{user.email} · private order history</p>
      <div className="card mt-8 inline-flex items-center gap-4 px-6 py-4"><span className="label">RoBuy balance</span><span className="text-2xl font-semibold tabular-nums">{eur(balance)}</span></div>

      <Reveal stagger={0.08} className="mt-14 border-t border-line">
        {busy && <p className="py-8 text-mute">Loading…</p>}
        {!busy && rows.length === 0 && <p className="py-8 text-mute">No orders yet. Start one from the purchase options.</p>}
        {rows.map((r) => {
          const at = STEPS.indexOf(r.status);
          return (
            <div key={r.id} className="grid gap-6 border-b border-line py-7 md:grid-cols-[1fr_auto_1fr] md:items-center">
              <div>
                <div className="display text-3xl">{getMethod(r.method).name}</div>
                <div className="font-mono text-xs text-mute mt-1">#{r.id.slice(0, 8)} · {new Date(r.created_at).toLocaleDateString()}</div>
              </div>
              <div className="font-mono text-sm md:text-right">{num(r.amount)} R$ · {eur(r.total_eur)}</div>
              <div>
                <div className="flex gap-1">
                  {STEPS.map((s, i) => <i key={s} className={`h-1 flex-1 ${i <= at ? "bg-ok" : "bg-line"}`} />)}
                </div>
                <div className="label mt-2 !text-snow">{LABEL[r.status] ?? r.status}</div>
                <button onClick={() => setChat(chat === r.id ? null : r.id)} className="mt-3 text-sm text-blurple underline">{chat === r.id ? "Hide chat" : "Message the team about this order"}</button>
              </div>
              {chat === r.id && (
                <div className="md:col-span-3">
                  <Thread me="user" placeholder="Ask about this order…"
                    load={async () => ((await supabase!.from("order_messages").select("*").eq("order_id", r.id).order("created_at")).data ?? []) as Msg[]}
                    send={async (body) => { const { error } = await supabase!.from("order_messages").insert({ order_id: r.id, sender: "user", body }); if (error) throw error; }} />
                </div>
              )}
            </div>
          );
        })}
      </Reveal>
    </section>
  );
}
