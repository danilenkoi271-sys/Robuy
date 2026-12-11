import { FormEvent, useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { METHODS, eur, getMethod, num, quote, useRates } from "@/lib/pricing";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import type { RobloxUser } from "@/lib/roblox";
import { RobloxField } from "@/components/RobloxField";
import { Lines } from "@/lib/motion";

const PAY = [
  { id: "cash", label: "Cash" },
  { id: "crypto", label: "Cryptocurrency" },
  { id: "balance", label: "RoBuy balance" },
  { id: "balance_plus", label: "Balance + another method" },
];

export default function Order() {
  useRates();
  const { method } = useParams();
  const [sp] = useSearchParams();
  const { user, loading } = useAuth();
  const nav = useNavigate();
  const [id, setId] = useState(getMethod(method).id);
  const [amount, setAmount] = useState(sp.get("amount") || "1000");
  const [username, setUsername] = useState("");
  const [rbx, setRbx] = useState<RobloxUser | null>(null);
  const [pay, setPay] = useState("cash");
  const [details, setDetails] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = user?.user_metadata?.roblox_username as string | undefined;
    if (saved) setUsername((u) => u || saved);
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const m = getMethod(id);
  const q = quote(m, Number(amount));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase || q.amount <= 0 || !rbx) return;
    setBusy(true); setMsg("");
    const { error } = await supabase.from("orders").insert({
      user_id: user!.id, method: m.id, roblox_username: rbx!.name, amount: q.amount,
      total_eur: Number(q.total.toFixed(2)), payment_method: pay, delivery_details: details || null,
    });
    setBusy(false);
    if (error) setMsg(error.message); else nav("/dashboard");
  }

  const field = "mt-2 w-full border-b border-line bg-transparent py-2 text-lg outline-none focus:border-blurple";
  return (
    <section className="wrap pt-40 pb-32">
      <Lines as="h1" onLoad className="display text-6xl md:text-8xl" lines={["Build your", <em key="o">order.</em>]} />
      <form onSubmit={submit} className="mt-16 grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-8">
          <fieldset>
            <legend className="label mb-3">Delivery method</legend>
            <div className="grid grid-cols-2 md:grid-cols-4 border border-line">
              {METHODS.map((x, i) => (
                <button type="button" key={x.id} onClick={() => setId(x.id)} aria-pressed={id === x.id}
                  className={`py-3 font-mono text-xs ${i ? "md:border-l border-line" : ""} ${id === x.id ? "bg-blurple text-white" : "hover:bg-panel"}`}>{x.code}</button>
              ))}
            </div>
          </fieldset>
          <RobloxField value={username} onChange={setUsername} onVerified={setRbx} />
          <label className="block"><span className="label">Robux amount</span>
            <input required inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className={field} /></label>
          <label className="block"><span className="label">Delivery details (gamepass link, game, notes)</span>
            <textarea rows={3} value={details} onChange={(e) => setDetails(e.target.value)} className={field} /></label>
          <fieldset>
            <legend className="label mb-3">Pay your way</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {PAY.map((p) => (
                <label key={p.id} className={`flex cursor-pointer items-center gap-3 border px-4 py-3 ${pay === p.id ? "border-line bg-panel" : "border-line"}`}>
                  <input type="radio" name="pay" className="accent-[#5865F2]" checked={pay === p.id} onChange={() => setPay(p.id)} />{p.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <aside className="lg:col-span-5">
          <div className="border border-line bg-panel p-6 font-mono text-sm space-y-3 lg:sticky lg:top-28">
            <div className="flex justify-between"><span className="text-mute">Method</span><span>{m.name}</span></div>
            <div className="flex justify-between"><span className="text-mute">Rate</span><span>{eur(m.rate)} / 1,000 R$</span></div>
            <div className="flex justify-between"><span className="text-mute">You receive</span><span>{num(q.receive)} R$</span></div>
            <div className="flex items-end justify-between border-t border-dashed border-line pt-4">
              <span className="text-mute">Total</span><span className="font-display text-5xl text-snow">{eur(q.total)}</span>
            </div>
            {msg && <p className="font-sans text-brick">{msg}</p>}
            <button disabled={busy || q.amount <= 0 || !rbx} className="btn btn-ink w-full font-sans disabled:opacity-40">Place order</button>
            <p className="font-sans text-[13px] text-mute">Payment is verified by a person before your order is marked paid. <Link to="/faq" className="underline">Details</Link></p>
          </div>
        </aside>
      </form>
    </section>
  );
}
