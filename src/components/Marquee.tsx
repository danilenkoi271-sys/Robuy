import { useEffect, useRef } from "react";
import { gsap, reduced } from "@/lib/motion";
import { Token } from "./Token";

const ROW1 = ["Cash payments are primary", "Manual crypto verification", "Tracked from order to delivery"];
const ROW2 = ["Server-checked pricing", "Manual payment verification", "Private order history"];

function Row({ items, big, filled }: { items: string[]; big: boolean; filled?: boolean }) {
  const list = [...items, ...items, ...items];
  return (
    <div className="flex shrink-0 items-center">
      {list.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className={`whitespace-nowrap font-semibold tracking-[-0.04em] ${big ? "px-8 text-[clamp(44px,7.5vw,112px)] leading-[1.15]" : "px-6 text-[clamp(18px,2.2vw,30px)] text-mute"} ${big ? (i % 2 === (filled ? 0 : 1) ? "fill-text" : "outline-text") : ""}`}>{t}</span>
          <Token className={big ? "h-[clamp(34px,5vw,70px)] w-[clamp(34px,5vw,70px)] shrink-0" : "h-6 w-6 shrink-0 opacity-80"} />
        </span>
      ))}
    </div>
  );
}

/** Two bands of type that drift by themselves, speed up with your scroll, and lean into it. */
export function Marquee() {
  const wrap = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const A = a.current!, B = b.current!;
    if (reduced()) return;
    let xa = 0, xb = 0, last = window.scrollY, vel = 0;
    const tick = (_t: number, dt: number) => {
      const sy = window.scrollY;
      vel += (Math.max(-60, Math.min(60, sy - last)) - vel) * 0.1; last = sy;
      const wa = A.scrollWidth / 2, wb = B.scrollWidth / 2;
      xa -= (0.06 + Math.abs(vel) * 0.06) * dt; xb += (0.04 + Math.abs(vel) * 0.04) * dt;
      if (xa <= -wa) xa += wa; if (xb >= 0) xb -= wb;
      const skew = Math.max(-8, Math.min(8, vel * -0.25));
      A.style.transform = `translate3d(${xa}px,0,0) skewX(${skew}deg)`;
      B.style.transform = `translate3d(${xb}px,0,0) skewX(${skew}deg)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <section ref={wrap} aria-label={[...ROW1, ...ROW2].join(". ")} className="relative overflow-hidden border-y border-line bg-night/40 py-10 backdrop-blur-[2px]">
      <div ref={a} className="flex w-max will-change-transform" aria-hidden><Row items={ROW1} big /><Row items={ROW1} big /></div>
      <div ref={b} className="mt-6 flex w-max will-change-transform" aria-hidden><Row items={ROW2} big={false} /><Row items={ROW2} big={false} /></div>
    </section>
  );
}
