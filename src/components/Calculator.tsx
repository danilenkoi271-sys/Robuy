import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { METHODS, eur, getMethod, num, quote, useRates, type MethodId } from "@/lib/pricing";
import { useAuth } from "@/lib/auth";
import { gsap, reduced } from "@/lib/motion";
import { Arrow, Coin } from "./Icons";

function useTween(target: number) {
  const [v, setV] = useState(target);
  const obj = useRef({ n: target });
  useEffect(() => {
    if (reduced()) { setV(target); return; }
    const t = gsap.to(obj.current, { n: target, duration: 0.6, ease: "power3.out", onUpdate: () => setV(obj.current.n) });
    return () => { t.kill(); };
  }, [target]);
  return v;
}

export function Calculator() {
  useRates();
  const [id, setId] = useState<MethodId>("bt");
  const [raw, setRaw] = useState("10000");
  const { user } = useAuth();
  const m = getMethod(id);
  const idx = METHODS.findIndex((x) => x.id === id);
  const q = quote(m, Number(raw.replace(/\D/g, "")));
  const receive = useTween(q.receive);
  const total = useTween(q.total);

  return (
    <div className="card spot bg-panel/90 p-6 shadow-[0_40px_90px_-30px_rgba(108,121,255,0.35)] backdrop-blur md:p-7">
      <div className="flex items-baseline justify-between">
        <h2 className="text-xl font-semibold tracking-tight">Build your order</h2>
        <span className="label">Instant estimate</span>
      </div>

      <label htmlFor="amount" className="label mt-6 block">Robux amount</label>
      <div className="mt-2 flex items-center gap-3 rounded-2xl border border-line bg-night px-4 transition-colors focus-within:border-blurple">
        <Coin className="h-6 w-6 shrink-0 text-blurple" />
        <input id="amount" inputMode="numeric" value={raw} onChange={(e) => setRaw(e.target.value.replace(/\D/g, "").slice(0, 9))}
          className="w-full bg-transparent py-4 text-3xl font-semibold tracking-tight tabular-nums outline-none" />
        <span className="text-sm font-medium text-mute">R$</span>
      </div>

      <div className="label mt-5">Delivery method</div>
      <div role="radiogroup" aria-label="Delivery method" className="relative mt-2 grid grid-cols-4 rounded-full border border-line bg-night p-1">
        <span aria-hidden className="absolute bottom-1 left-1 top-1 rounded-full bg-panel2 shadow-[inset_0_0_0_1px_rgba(255,255,255,.1)] transition-transform duration-500 ease-[cubic-bezier(.3,1.2,.4,1)]"
          style={{ width: "calc((100% - 8px) / 4)", transform: `translateX(${idx * 100}%)` }} />
        {METHODS.map((x) => (
          <button key={x.id} role="radio" aria-checked={id === x.id} onClick={() => setId(x.id)}
            className={`relative z-10 py-2.5 text-[12px] font-semibold transition-colors ${id === x.id ? "text-snow" : "text-mute hover:text-snow"}`}>{x.code}</button>
        ))}
      </div>

      <dl className="mt-6 space-y-3 text-[15px]">
        <div className="flex justify-between"><dt className="text-mute">Rate</dt><dd className="font-medium tabular-nums">{eur(m.rate)} / 1,000 R$</dd></div>
        <div className="flex justify-between"><dt className="text-mute">You receive</dt><dd className="font-medium tabular-nums">{num(Math.round(receive))} R$</dd></div>
        {m.taxed && <div className="flex justify-between text-mute"><dt>After 30% Roblox tax</dt><dd className="tabular-nums">−{num(q.amount - q.receive)} R$</dd></div>}
        <div className="flex items-end justify-between border-t border-line pt-4">
          <dt className="text-mute">Total</dt>
          <dd className="text-4xl font-semibold tracking-tight tabular-nums">{eur(total)}</dd>
        </div>
      </dl>

      <Link to={user ? `/order/${id}?amount=${q.amount}` : "/auth"} className="btn btn-ink mt-6 w-full !py-4">
        Continue with {m.code} <Arrow />
      </Link>
      <p className="mt-3 text-center text-[13px] text-mute">{user ? "Your total is re-checked on the server" : "Sign-in required to place your order"}</p>
    </div>
  );
}
