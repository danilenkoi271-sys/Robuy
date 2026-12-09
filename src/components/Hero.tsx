import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Calculator } from "./Calculator";
import { Token } from "./Token";
import { Arrow, Check, Coin } from "./Icons";
import { CountUp, Lines, Magnetic, Reveal, Tilt, gsap, reduced } from "@/lib/motion";

const checks = ["Server-checked pricing", "Manual payment verification", "Private order history"];

const Ring = ({ size, o }: { size: number; o: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" fill="none" stroke="#8c96ff" strokeOpacity={o} strokeWidth=".25">
    <path d="M50 2l41.6 24v48L50 98 8.4 74V26z" />
  </svg>
);

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      const st = { trigger: el, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".ring-a", { rotate: 80, ease: "none", scrollTrigger: st });
      gsap.to(".ring-b", { rotate: -60, ease: "none", scrollTrigger: st });
      gsap.to(".ring-c", { rotate: 40, ease: "none", scrollTrigger: st });
      gsap.to(".glow", { y: 160, opacity: 0.4, ease: "none", scrollTrigger: st });
      gsap.to(".chip-1", { y: -60, ease: "none", scrollTrigger: st });
      gsap.to(".chip-2", { y: -110, ease: "none", scrollTrigger: st });
            gsap.to(".hero-copy", { y: 70, opacity: 0.25, ease: "none", scrollTrigger: { ...st, start: "30% top" } });
      gsap.from(".hero-widget-in", { y: 70, opacity: 0, duration: 1.3, ease: "power3.out", delay: 0.4 });
      gsap.from(".chip", { scale: 0.6, opacity: 0, duration: 0.9, ease: "back.out(2)", stagger: 0.2, delay: 1.2 });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden pt-[72px]">
      <div aria-hidden className="gridbg pointer-events-none absolute inset-0" />
      <div aria-hidden className="glow pointer-events-none absolute right-[-10%] top-[8%] h-[640px] w-[640px] rounded-full bg-blurple/30 blur-[140px]" />
      <div aria-hidden className="pointer-events-none absolute right-[4%] top-[6%] hidden h-[700px] w-[700px] lg:block">
        <div className="ring-a absolute inset-0"><Ring size={700} o={0.22} /></div>
        <div className="ring-b absolute inset-0"><Ring size={540} o={0.28} /></div>
        <div className="ring-c absolute inset-0"><Ring size={380} o={0.4} /></div>
      </div>

      <div className="wrap relative grid items-center gap-16 pb-28 pt-16 md:pt-24 lg:grid-cols-12">
        <div className="hero-copy lg:col-span-7">
          <Reveal className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-sm font-medium backdrop-blur">
            <span className="relative flex h-2 w-2"><i className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" /><i className="relative h-2 w-2 rounded-full bg-ok" /></span>
            A clearer way to buy Robux
          </Reveal>
          <Lines as="h1" onLoad delay={0.1} className="display text-[clamp(44px,5.9vw,86px)]"
            lines={["Buy Robux.", "Simple. Secure.", <em key="f" className="sheen">Fast.</em>]} />
          <Reveal delay={0.7} className="mt-8 max-w-[33rem] text-lg text-mute">
            <p>Choose your delivery method, place your order, and track every step from your RoBuy dashboard. Clear pricing, human verification, no surprises.</p>
          </Reveal>
          <Reveal delay={0.85} className="mt-9 flex flex-wrap gap-3">
            <Magnetic><Link to="/#methods" className="btn btn-ink">Choose a method <Arrow /></Link></Magnetic>
            <Magnetic><Link to="/#how" className="btn btn-line">How it works</Link></Magnetic>
          </Reveal>
          <Reveal delay={0.95} className="mt-10 flex items-center gap-4">
            <Token className="h-11 w-11 shrink-0 drop-shadow-[0_0_18px_rgba(245,184,0,0.35)]" />
            <div>
              <div className="text-3xl font-semibold tracking-tight tabular-nums">
                Over <CountUp to={45} format={(n) => Math.round(n) + "k+"} /> <span className="text-snow/90">Robux delivered</span>
              </div>
              <div className="text-sm text-mute">Delivered to real Roblox accounts</div>
            </div>
          </Reveal>
          <Reveal stagger={0.1} delay={1} y={12} className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-[15px] font-medium text-snow/90">
            {checks.map((c) => (
              <span key={c} className="inline-flex items-center gap-2"><Check className="text-ok" />{c}</span>
            ))}
          </Reveal>
        </div>

        <div className="relative lg:col-span-5">
          <div className="hero-widget-in"><Tilt max={5}><Calculator /></Tilt></div>
          {/* floating status chips */}
          <div className="chip-1 absolute -top-7 left-10 hidden xl:block"><div className="chip drift flex items-center gap-2.5 rounded-2xl border border-white/10 bg-panel2/90 px-4 py-2.5 text-sm font-medium shadow-2xl backdrop-blur">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-ok/20 text-ok"><Check /></span>Payment verified</div></div>
          <div className="chip-2 absolute -bottom-8 right-8 hidden xl:block"><div className="chip drift flex items-center gap-2.5 rounded-2xl border border-white/10 bg-panel2/90 px-4 py-2.5 text-sm font-medium shadow-2xl backdrop-blur" style={{ animationDelay: "-2s" }}>
            <Coin className="h-5 w-5 text-blurple" />7,000 R$ delivered</div></div>
        </div>
      </div>
    </section>
  );
}
