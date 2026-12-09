import { useEffect, useRef } from "react";
import { gsap, reduced } from "@/lib/motion";
import { Token, TokenDefs } from "./Token";

interface Spec { x: number; depth: number; y0: number; f: number; p: number; spin: number; dir: number }

const mk = (n: number, xs: number[], depths: number[]): Spec[] =>
  Array.from({ length: n }, (_, i) => ({
    x: xs[i % xs.length], depth: depths[i % depths.length], y0: (i * 211) % 1000,
    f: 0.35 + ((i * 37) % 10) / 20, p: i * 1.7, spin: 0.4 + ((i * 13) % 7) / 6, dir: i % 2 ? 1 : -1,
  }));

const BACK = mk(14, [6, 15, 25, 34, 46, 53, 62, 71, 80, 89, 95, 39, 67, 21], [0.5, 0.9, 0.4, 0.7, 0.35, 0.6, 0.95, 0.45, 0.8, 0.55, 0.7, 0.3, 0.5, 0.4]);
const FRONT = mk(4, [1.5, 95.5, 4, 93], [1.4, 1.6, 1.2, 1.5]);

/**
 * Robux tokens that live behind (and a few in front of) the page.
 * Scroll pushes them past at different depths, scroll speed spins and flips them,
 * and they slide away from the cursor.
 */
export function FloatingTokens() {
  const back = useRef<(HTMLDivElement | null)[]>([]);
  const front = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const small = window.innerWidth < 768;
    const items = [
      ...BACK.slice(0, small ? 6 : BACK.length).map((s, i) => ({ s, el: back.current[i]!, size: 22 + s.depth * 46, speed: 0.1 + s.depth * 0.45 })),
      ...(small ? [] : FRONT.map((s, i) => ({ s, el: front.current[i]!, size: 70 + (s.depth - 1) * 120, speed: 0.9 + (s.depth - 1) * 1.2 }))),
    ].filter((it) => it.el).map((it) => ({ ...it, ox: 0, oy: 0 }));

    let W = window.innerWidth, H = window.innerHeight, mx = -999, my = -999;
    const onResize = () => { W = window.innerWidth; H = window.innerHeight; };
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });

    const place = (t: number, sy: number, vel: number) => {
      const span = H + 260;
      for (const it of items) {
        const { s } = it;
        const amp = 14 + s.depth * 10;
        let y = it.s.y0 / 1000 * span - sy * it.speed + Math.sin(t * s.f + s.p) * amp;
        y = ((y % span) + span) % span - 130;
        const x = (s.x / 100) * W + Math.cos(t * s.f * 0.8 + s.p) * amp * 0.9 - it.size / 2;
        const dx = x + it.size / 2 - mx, dy = y + it.size / 2 - my, d = Math.hypot(dx, dy) || 1, R = 190;
        const k = d < R ? (R - d) / R : 0;
        it.ox += (dx / d * k * 90 - it.ox) * 0.1;
        it.oy += (dy / d * k * 90 - it.oy) * 0.1;
        const rot = Math.sin(t * s.f * 0.7 + s.p) * 24 * s.dir + sy * 0.015 * s.dir + vel * 0.8;
        const flip = Math.sin(t * s.f * 1.4 + s.p) * 30 + vel * 1.1;
        it.el.style.transform = `translate3d(${x + it.ox}px,${y + it.oy}px,0) rotate(${rot}deg) perspective(520px) rotateY(${flip}deg)`;
      }
    };

    if (reduced()) { place(0, 0, 0); return () => { window.removeEventListener("resize", onResize); window.removeEventListener("pointermove", onMove); }; }

    let last = window.scrollY, vel = 0;
    const tick = (time: number) => {
      const sy = window.scrollY;
      vel += (Math.max(-40, Math.min(40, sy - last)) - vel) * 0.14;
      last = sy;
      place(time, sy, vel);
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); window.removeEventListener("resize", onResize); window.removeEventListener("pointermove", onMove); };
  }, []);

  return (
    <>
      <TokenDefs />
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        {BACK.map((s, i) => (
          <div key={i} ref={(el) => { back.current[i] = el; }} className="absolute left-0 top-0 will-change-transform"
            style={{ width: 22 + s.depth * 46, height: 22 + s.depth * 46, opacity: 0.28 + s.depth * 0.5, filter: `blur(${Math.max(0, (0.6 - s.depth) * 3)}px) drop-shadow(0 0 14px rgba(245,184,0,.25))` }}>
            <Token className="h-full w-full" />
          </div>
        ))}
      </div>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-40 hidden overflow-hidden md:block">
        {FRONT.map((s, i) => (
          <div key={i} ref={(el) => { front.current[i] = el; }} className="absolute left-0 top-0 will-change-transform"
            style={{ width: 70 + (s.depth - 1) * 120, height: 70 + (s.depth - 1) * 120, opacity: 0.85, filter: "blur(1.2px) drop-shadow(0 10px 30px rgba(245,184,0,.3))" }}>
            <Token className="h-full w-full" />
          </div>
        ))}
      </div>
    </>
  );
}
