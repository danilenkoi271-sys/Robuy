import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Calculator } from "./Calculator";
import { Arrow, Check, Coin } from "./Icons";
import { Lines, Reveal, gsap, reduced } from "@/lib/motion";

const checks = ["Server-checked pricing", "Manual payment verification", "Private order history"];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      // oversized outline mark behind the widget turns slowly with scroll
      gsap.to(".hero-mark", { rotate: 60, y: -120, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-widget", { y: -50, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-copy", { y: 70, opacity: 0.35, ease: "none", scrollTrigger: { trigger: el, start: "30% top", end: "bottom top", scrub: true } });
      gsap.from(".hero-widget-in", { y: 60, opacity: 0, duration: 1.2, ease: "power3.out", delay: 0.5 });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden pt-[72px]">
      <div aria-hidden className="pointer-events-none absolute -right-40 top-10 hidden text-blurple/[0.07] lg:block">
        <Coin className="hero-mark h-[760px] w-[760px]" />
      </div>
      <div className="wrap relative grid items-center gap-16 pb-28 pt-16 md:pt-24 lg:grid-cols-12">
        <div className="hero-copy lg:col-span-7">
          <Reveal className="mb-8 inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-sm font-medium">
            <i className="h-2 w-2 rounded-full bg-ok" /> A clearer way to buy Robux
          </Reveal>
          <Lines as="h1" onLoad delay={0.1} className="display text-[clamp(44px,5.9vw,86px)]"
            lines={["Buy Robux.", "Simple. Secure.", <em key="f">Fast.</em>]} />
          <Reveal delay={0.7} className="mt-8 max-w-[33rem] text-lg text-mute">
            <p>Choose your delivery method, place your order, and track every step from your RoBuy dashboard. Clear pricing, human verification, no surprises.</p>
          </Reveal>
          <Reveal delay={0.85} className="mt-9 flex flex-wrap gap-3">
            <Link to="/#methods" className="btn btn-ink">Choose a method <Arrow /></Link>
            <Link to="/#how" className="btn btn-line">How it works</Link>
          </Reveal>
          <Reveal stagger={0.1} delay={1} y={12} className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-[15px] font-medium">
            {checks.map((c) => (
              <span key={c} className="inline-flex items-center gap-2"><Check className="text-blurple" />{c}</span>
            ))}
          </Reveal>
        </div>
        <div className="hero-widget relative lg:col-span-5"><div className="hero-widget-in"><Calculator /></div></div>
      </div>
    </section>
  );
}
