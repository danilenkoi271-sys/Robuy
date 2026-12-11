import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { METHODS, eur, getMethod, num, quote, useRates, type MethodId } from "@/lib/pricing";
import { Lines, gsap } from "@/lib/motion";
import { Token } from "./Token";

const MIN = 1000, MAX = 50000;

/** Pinned: your scroll is the slider. The amount climbs and the price, payout and token pile follow. */
export function PriceScroll() {
  const rv = useRates();
  const root = useRef<HTMLElement>(null);
  const big = useRef<HTMLDivElement>(null);
  const out = useRef<{ rate: HTMLElement | null; recv: HTMLElement | null; total: HTMLElement | null; tax: HTMLElement | null }>({ rate: null, recv: null, total: null, tax: null });
  const last = useRef(10000);
  const methodRef = useRef<MethodId>("bt");
  const [method, setMethod] = useState<MethodId>("bt");
  const [slider, setSlider] = useState(10000);

  const paint = (amount: number) => {
    last.current = amount;
    const m = getMethod(methodRef.current);
    const q = quote(m, amount);
    if (big.current) big.current.textContent = num(amount);
    const o = out.current;
    if (o.rate) o.rate.textContent = eur(m.rate);
    if (o.recv) o.recv.textContent = num(q.receive) + " R$";
    if (o.total) o.total.textContent = eur(q.total);
    if (o.tax) o.tax.style.opacity = m.taxed ? "1" : "0";
    const lit = Math.ceil(amount / 1000);
    root.current?.querySelectorAll<HTMLElement>(".ptok").forEach((t, i) => t.classList.toggle("is-lit", i < lit));
  };

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      paint(MIN);
      gsap.timeline({
        scrollTrigger: {
          trigger: root.current, start: "top top", end: "+=2400", pin: true, scrub: 0.6, anticipatePin: 1,
          onUpdate: (s) => paint(Math.round((MIN + s.progress * (MAX - MIN)) / 500) * 500),
        },
      }).from(".ps-pile", { y: 60, opacity: 0, duration: 0.2 }, 0).to({}, { duration: 1 });
    });
    mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => paint(last.current));
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live prices arrived after first paint: refresh the numbers.
  useEffect(() => { paint(last.current); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [rv]);

  const pick = (id: MethodId) => { methodRef.current = id; setMethod(id); paint(last.current); };

  return (
    <section ref={root} className="relative overflow-hidden lg:flex lg:h-screen lg:items-center">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blurple/10 blur-[130px]" />
      <div className="wrap relative grid items-center gap-14 py-24 lg:grid-cols-12 lg:py-0">
        <div className="lg:col-span-6">
          <div className="eyebrow mb-5">Server-checked pricing</div>
          <Lines className="display text-[clamp(38px,5vw,64px)]" lines={["Scroll to", <em key="p">set the price.</em>]} />
          <p className="mt-6 max-w-md text-lg text-mute">Every rate is per 1,000 Robux, so the maths is never hidden. Pick a method and watch the total move with the amount.</p>
          <div role="radiogroup" aria-label="Method" className="mt-8 inline-flex rounded-full border border-line bg-night/70 p-1 backdrop-blur">
            {METHODS.map((m) => (
              <button key={m.id} role="radio" aria-checked={method === m.id} onClick={() => pick(m.id)}
                className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-300 ${method === m.id ? "bg-snow text-night" : "text-mute hover:text-snow"}`}>{m.code}</button>
            ))}
          </div>
          <div className="mt-10 grid max-w-md grid-cols-3 gap-3">
            {([["Rate / 1,000", "rate"], ["You receive", "recv"], ["Total", "total"]] as const).map(([l, k]) => (
              <div key={k} className="rounded-2xl border border-line bg-panel/80 p-4 backdrop-blur">
                <div className="text-xs text-mute">{l}</div>
                <div ref={(el) => { out.current[k] = el; }} className={`mt-1 font-semibold tabular-nums tracking-tight ${k === "total" ? "text-xl text-ok" : "text-lg"}`} />
              </div>
            ))}
          </div>
          <div ref={(el) => { out.current.tax = el; }} className="mt-3 text-sm text-gold transition-opacity">After Roblox's 30% marketplace tax</div>
        </div>

        <div className="ps-pile lg:col-span-6">
          <div className="spot card p-7 shadow-[0_40px_100px_-30px_rgba(108,121,255,.35)] md:p-9">
            <div className="label">Robux amount</div>
            <div className="mt-2 flex items-baseline gap-3">
              <div ref={big} className="text-[clamp(52px,7.5vw,104px)] font-semibold leading-none tracking-[-0.05em] tabular-nums" />
              <span className="text-xl font-medium text-mute">R$</span>
            </div>
            <div className="mt-8 grid grid-cols-10 gap-2">
              {Array.from({ length: 50 }).map((_, i) => <div key={i} className="ptok aspect-square"><Token className="h-full w-full" /></div>)}
            </div>
            <p className="mt-4 text-sm text-mute">One token per 1,000 R$</p>
            <input type="range" min={MIN} max={MAX} step={500} value={slider} aria-label="Robux amount"
              onChange={(e) => { const v = Number(e.target.value); setSlider(v); paint(v); }}
              className="mt-6 w-full accent-[#6C79FF] lg:hidden" />
          </div>
        </div>
      </div>
    </section>
  );
}
