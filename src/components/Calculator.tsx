import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { METHODS, eur, getMethod, num, quote, type MethodId } from "@/lib/pricing";
import { useAuth } from "@/lib/auth";
import { gsap, reduced } from "@/lib/motion";

/** Tweens a number on change so totals roll instead of snapping. */
function useTween(target: number) {
  const [v, setV] = useState(target);
  const obj = useRef({ n: target });
  useEffect(() => {
    if (reduced()) { setV(target); return; }
    const t = gsap.to(obj.current, { n: target, duration: 0.5, ease: "power2.out", onUpdate: () => setV(obj.current.n) });
    return () => { t.kill(); };
  }, [target]);
  return v;
}

export function Calculator() {
  const [id, setId] = useState<MethodId>("bt");
  const [raw, setRaw] = useState("10000");
  const { user } = useAuth();
  const m = getMethod(id);
  const q = quote(m, Number(raw.replace(/\D/g, "")));
  const receive = useTween(q.receive);
  const total = useTween(q.total);

  return (
    <div className="bg-paper2 border border-ink">
      <div className="flex items-center justify-between border-b border-ink px-6 py-3">
        <span className="label !text-ink">Order sheet</span>
        <span className="label">Estimate</span>
      </div>

      <div className="px-6 pt-6 pb-2">
        <label htmlFor="amount" className="label">Robux amount</label>
        <div className="mt-2 flex items-baseline border-b border-ink">
          <input
            id="amount" inputMode="numeric" value={raw}
            onChange={(e) => setRaw(e.target.value.replace(/\D/g, "").slice(0, 9))}
            className="w-full bg-transparent py-2 font-display text-5xl tracking-tight outline-none focus-visible:outline-none"
            aria-describedby="amount-hint"
          />
          <span className="font-mono text-sm text-mute">R$</span>
        </div>
        <p id="amount-hint" className="sr-only">Enter how many Robux you want</p>
      </div>

      <div role="radiogroup" aria-label="Delivery method" className="grid grid-cols-4 border-y border-ink mt-6">
        {METHODS.map((x, i) => (
          <button
            key={x.id} role="radio" aria-checked={id === x.id} onClick={() => setId(x.id)}
            className={`py-3 font-mono text-[11px] tracking-wider transition-colors ${i ? "border-l border-ink" : ""} ${id === x.id ? "bg-ink text-paper" : "hover:bg-paper"}`}
          >
            {x.code}
          </button>
        ))}
      </div>

      <dl className="px-6 py-6 space-y-3 font-mono text-sm">
        <div className="flex justify-between"><dt className="text-mute">Rate</dt><dd>{eur(m.rate)} / 1,000 R$</dd></div>
        <div className="flex justify-between"><dt className="text-mute">You receive</dt><dd>{num(Math.round(receive))} R$</dd></div>
        {m.taxed && <div className="flex justify-between text-flame"><dt>After 30% Roblox tax</dt><dd>−{num(q.amount - q.receive)} R$</dd></div>}
        <div className="flex items-end justify-between border-t border-dashed border-ink pt-4">
          <dt className="text-mute">Total</dt>
          <dd className="font-display text-5xl leading-none tracking-tight text-ink">{eur(total)}</dd>
        </div>
      </dl>

      <div className="px-6 pb-6">
        <Link to={user ? `/order/${id}?amount=${q.amount}` : "/auth"} className="btn btn-ink w-full">
          Continue with {m.code} <span aria-hidden>→</span>
        </Link>
        {!user && <p className="mt-3 text-center text-[13px] text-mute">Sign-in required to place your order</p>}
      </div>
    </div>
  );
}
