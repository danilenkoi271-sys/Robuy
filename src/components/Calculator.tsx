import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { METHODS, eur, getMethod, num, quote, type MethodId } from "@/lib/pricing";
import { useAuth } from "@/lib/auth";
import { gsap, reduced } from "@/lib/motion";
import { Avatar, Coin, Hash } from "./Icons";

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

/** The estimate lives in a Discord-style order channel: the bot types, then posts an embed. */
export function Calculator() {
  const [id, setId] = useState<MethodId>("bt");
  const [raw, setRaw] = useState("10000");
  const [ready, setReady] = useState(false);
  const { user } = useAuth();
  const totalRef = useRef<HTMLSpanElement>(null);
  const m = getMethod(id);
  const q = quote(m, Number(raw.replace(/\D/g, "")));
  const receive = useTween(q.receive);
  const total = useTween(q.total);

  useEffect(() => { const t = setTimeout(() => setReady(true), reduced() ? 0 : 1500); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (!ready || reduced() || !totalRef.current) return;
    gsap.fromTo(totalRef.current, { scale: 1.18 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
  }, [id, ready]);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-panel2 shadow-[0_10px_0_#111214]">
      <div className="flex h-12 items-center gap-2 border-b border-night bg-panel px-4">
        <Hash className="text-mute" /><span className="font-display font-bold">order-desk</span>
        <span className="mx-2 h-5 w-px bg-line" />
        <span className="hidden text-sm text-mute sm:block">Instant estimate</span>
        <span className="ml-auto flex items-center gap-1.5 text-xs text-mute"><i className="h-2 w-2 rounded-full bg-ok" />online</span>
      </div>

      <div className="min-h-[430px] space-y-4 p-4">
        {!ready ? (
          <div className="flex items-center gap-3 pt-2 text-sm text-mute" aria-live="polite">
            <Avatar>R</Avatar>
            <span className="flex gap-1">{[0, 1, 2].map((i) => <i key={i} className="dot h-2 w-2 rounded-full bg-mute" style={{ animationDelay: `${i * 0.15}s` }} />)}</span>
            RoBuy is typing…
          </div>
        ) : (
          <div className="pop flex gap-3">
            <Avatar>R</Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold">RoBuy</span>
                <span className="rounded bg-blurple px-1.5 py-px text-[10px] font-bold uppercase text-white">Bot</span>
                <span className="text-xs text-mute">Today</span>
              </div>
              <p className="text-[15px] text-snow/90">Build your order — pick a method and type an amount.</p>

              <div className="mt-2 rounded-md border-l-4 border-blurple bg-panel p-4">
                <div className="label mb-2">Delivery method</div>
                <div role="radiogroup" aria-label="Delivery method" className="grid grid-cols-4 gap-2">
                  {METHODS.map((x) => (
                    <button key={x.id} role="radio" aria-checked={id === x.id} onClick={() => setId(x.id)}
                      className={`rounded-md py-2 font-display text-[11px] font-bold tracking-wide transition-all duration-150 active:scale-95 ${id === x.id ? "bg-blurple text-white shadow-[0_3px_0_#4752C4]" : "bg-[#4E5058] text-snow hover:bg-[#6D6F78]"}`}>
                      {x.code}
                    </button>
                  ))}
                </div>

                <label htmlFor="amount" className="label mt-4 mb-2 block">Robux amount</label>
                <div className="flex items-center gap-3 rounded-md bg-night px-3 focus-within:ring-2 focus-within:ring-blurple">
                  <Coin className="h-6 w-6 shrink-0" />
                  <input id="amount" inputMode="numeric" value={raw} onChange={(e) => setRaw(e.target.value.replace(/\D/g, "").slice(0, 9))}
                    className="w-full bg-transparent py-3 font-display text-2xl font-bold outline-none" />
                  <span className="font-display text-sm text-mute">R$</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <div className="label">You receive</div>
                    <div className="font-display text-xl font-bold">{num(Math.round(receive))} R$</div>
                    {m.taxed && <div className="text-xs font-semibold text-gold">After 30% Roblox tax</div>}
                  </div>
                  <div className="text-right">
                    <div className="label">Total</div>
                    <span ref={totalRef} className="inline-block origin-right font-display text-3xl font-black text-ok">{eur(total)}</span>
                  </div>
                </div>

                <Link to={user ? `/order/${id}?amount=${q.amount}` : "/auth"} className="btn btn-ink mt-4 w-full">
                  Continue with {m.code} <span aria-hidden>→</span>
                </Link>
                <p className="mt-3 text-center text-xs text-mute">{user ? "Total is checked again on the server" : "Sign-in required to place your order"}</p>
              </div>
              <p className="mt-2 text-xs text-mute">{eur(m.rate)} per 1,000 R$ · order tracking included</p>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-center gap-2 rounded-lg bg-[#383A40] px-4 py-3 font-display text-sm text-mute">
          <span className="rounded bg-night px-1.5 py-0.5 text-blurple">/order</span>
          <span className="truncate">robux:<b className="text-snow">{q.amount || 0}</b> method:<b className="text-snow">{m.code}</b></span>
          <i className="caret ml-0.5 inline-block h-4 w-0.5 bg-snow" />
        </div>
      </div>
    </div>
  );
}
