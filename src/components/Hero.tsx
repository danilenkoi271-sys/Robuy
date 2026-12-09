import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Calculator } from "./Calculator";
import { Check, Coin, Cube } from "./Icons";
import { Chars, Magnetic, Reveal, Tilt, gsap, reduced } from "@/lib/motion";

const checks = ["Server-checked pricing", "Manual payment verification", "Private order history"];
const bricks = [
  { t: "Simple.", bg: "#E2231A", fg: "#fff", stud: "#ff5a4f", r: -3 },
  { t: "Secure.", bg: "#0D69AC", fg: "#fff", stud: "#3f9be0", r: 2 },
  { t: "Fast.", bg: "#F5CD30", fg: "#1A1B1E", stud: "#ffe36e", r: -2 },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      // bricks fall onto the baseplate, squash on landing
      gsap.from(".brick", { y: -700, rotation: () => gsap.utils.random(-30, 30), opacity: 0, duration: 1.2, ease: "bounce.out", stagger: 0.22, delay: 0.9 });
      gsap.from(".float-in", { scale: 0, opacity: 0, duration: 0.9, ease: "back.out(2.4)", stagger: 0.12, delay: 0.5 });
      // idle float
      gsap.utils.toArray<HTMLElement>(".bob").forEach((n, i) =>
        gsap.to(n, { y: "+=14", rotation: "+=6", duration: 2.2 + i * 0.4, yoyo: true, repeat: -1, ease: "sine.inOut" }));
      gsap.to(".cube-spin", { rotateY: 360, rotateX: 360, duration: 22, ease: "none", repeat: -1 });
      // scroll: decorations drift at different depths, headline recedes
      gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((n) =>
        gsap.to(n, { y: () => -Number(n.dataset.depth) * 260, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } }));
      gsap.to(".hero-copy", { opacity: 0.2, scale: 0.94, y: 60, ease: "none", scrollTrigger: { trigger: el, start: "40% top", end: "bottom top", scrub: true } });
      // pointer parallax on bricks
      const move = (e: PointerEvent) => {
        const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
        gsap.to(".mouse-x", { x: x * 30, y: y * 18, duration: 0.8 });
        gsap.to(".cube-wrap", { rotateY: x * 40, rotateX: -y * 40, duration: 0.8 });
      };
      window.addEventListener("pointermove", move);
      return () => window.removeEventListener("pointermove", move);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden">
      {/* floating Robux coins */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {[["8%", "14%", 34, 0.5], ["46%", "8%", 22, 0.9], ["38%", "78%", 40, 0.3], ["92%", "62%", 28, 0.7], ["4%", "70%", 24, 1]].map(([l, t, s, d], i) => (
          <div key={i} data-depth={d} className="absolute" style={{ left: l as string, top: t as string }}>
            <div className="float-in bob"><Coin style={{ width: s as number, height: s as number }} /></div>
          </div>
        ))}
      </div>

      <div className="wrap relative grid items-center gap-14 pb-24 pt-14 md:pt-20 lg:grid-cols-12">
        <div className="hero-copy lg:col-span-7">
          <Reveal className="mb-7 inline-flex items-center gap-2 rounded-full bg-panel px-4 py-1.5 text-sm font-bold">
            <i className="h-2.5 w-2.5 rounded-full bg-ok" /> A clearer way to buy Robux
          </Reveal>

          <h1 className="display text-[clamp(52px,7.6vw,116px)]">
            <span className="whitespace-nowrap"><Chars text="Buy Robux." delay={0.15} /></span>
            <span className="mouse-x mt-4 flex flex-wrap gap-x-3 gap-y-8 pt-5 text-[0.46em]">
              {bricks.map((b) => (
                <span key={b.t} className="brick studs inline-block rounded-xl px-5 py-2 leading-none"
                  style={{ background: b.bg, color: b.fg, ["--stud" as string]: b.stud, transform: `rotate(${b.r}deg)`, boxShadow: `0 7px 0 rgba(0,0,0,.35)` }}>
                  {b.t}
                </span>
              ))}
            </span>
          </h1>

          <Reveal delay={1.6} className="mt-10 max-w-[34rem] text-lg text-mute">
            <p>Choose your delivery method, place your order, and track every step from your RoBuy dashboard. Clear pricing, human verification, no surprises.</p>
          </Reveal>
          <Reveal delay={1.75} className="mt-9 flex flex-wrap gap-4">
            <Magnetic><Link to="/#methods" className="btn btn-ink">Choose a method <span aria-hidden>→</span></Link></Magnetic>
            <Magnetic><Link to="/#how" className="btn btn-line">How it works</Link></Magnetic>
          </Reveal>
          <Reveal stagger={0.1} delay={1.9} y={14} className="mt-10 flex flex-wrap gap-3">
            {checks.map((c) => (
              <span key={c} className="inline-flex items-center gap-2 rounded-full bg-panel px-3.5 py-1.5 text-sm font-semibold">
                <Check className="text-ok" />{c}
              </span>
            ))}
          </Reveal>
        </div>

        <div className="relative lg:col-span-5">
          <div aria-hidden className="cube-wrap pointer-events-none absolute -right-6 -top-24 z-10 hidden md:block" style={{ perspective: 600 }}>
            <div className="float-in"><div className="cube-spin" style={{ transformStyle: "preserve-3d" }}><Cube size={84} /></div></div>
          </div>
          <Reveal delay={0.6} y={60}><Tilt max={5}><Calculator /></Tilt></Reveal>
        </div>
      </div>
    </section>
  );
}
