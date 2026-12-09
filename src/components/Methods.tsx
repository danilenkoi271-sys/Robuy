import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { METHODS, eur } from "@/lib/pricing";
import { CountUp, Lines, Reveal, gsap, reduced } from "@/lib/motion";
import { useAuth } from "@/lib/auth";
import { Arrow } from "./Icons";

export function Methods() {
  const { user } = useAuth();
  const grid = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = grid.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(".mwrap", { y: 80, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.12, scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      // the two middle columns drift slightly against the scroll for depth
      gsap.utils.toArray<HTMLElement>(".mwrap").forEach((w, i) =>
        gsap.fromTo(w, { y: i % 2 ? 36 : -12 }, { y: i % 2 ? -24 : 18, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }));
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="methods" className="py-28 md:py-36">
      <div className="wrap">
        <div className="grid items-end gap-8 md:grid-cols-2">
          <div>
            <Reveal className="label mb-4">Purchase options</Reveal>
            <Lines className="display text-[clamp(38px,5vw,64px)]" lines={["Choose how you", <>want it <em>delivered.</em></>]} />
          </div>
          <Reveal delay={0.15} className="max-w-md text-lg text-mute md:justify-self-end">
            <p>Four straightforward options. Every price is shown per 1,000 Robux before you order.</p>
          </Reveal>
        </div>

        <div ref={grid} className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METHODS.map((m) => (
            <div key={m.id} className="mwrap"><Link to={user ? `/order/${m.id}` : "/auth"} className="mcard group card flex h-full flex-col p-7 transition-all duration-500 hover:-translate-y-1 hover:border-blurple hover:shadow-[0_24px_50px_-24px_rgba(88,101,242,.45)]">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-panel px-3 py-1 text-xs font-semibold text-blurple transition-colors group-hover:bg-blurple group-hover:text-white">{m.code}</span>
                <span className="text-sm font-medium tabular-nums text-mute">{m.no}</span>
              </div>
              <h3 className="mt-10 text-2xl font-semibold tracking-tight">{m.name}</h3>
              <p className="mt-3 flex-1 text-[15px] text-mute">{m.blurb}</p>
              <div className="mt-8 border-t border-line pt-6">
                <CountUp to={m.rate} format={eur} className="text-4xl font-semibold tracking-tight tabular-nums" />
                <span className="text-sm text-mute"> / 1,000 R$</span>
              </div>
              <span className="mt-6 flex items-center justify-between text-[15px] font-semibold">
                Start order
                <span className="grid h-9 w-9 place-items-center rounded-full bg-panel transition-all duration-300 group-hover:bg-blurple group-hover:text-white"><Arrow className="transition-transform duration-300 group-hover:translate-x-0.5" /></span>
              </span>
            </Link></div>
          ))}
        </div>
      </div>
    </section>
  );
}
