import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { METHODS, eur, useRates } from "@/lib/pricing";
import { CountUp, Lines, Reveal, gsap, reduced } from "@/lib/motion";
import { useAuth } from "@/lib/auth";
import { Arrow } from "./Icons";

/** Little bar that shows what actually lands in your account. */
function Split({ keep, note }: { keep: number; note: string }) {
  return (
    <div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-night">
        <div className="bar h-full origin-left rounded-full bg-blurple" style={{ width: `${keep}%` }} />
        {keep < 100 && <div className="h-full flex-1 bg-[repeating-linear-gradient(45deg,#2a2d45_0_4px,transparent_4px_8px)]" />}
      </div>
      <div className="mt-2 flex justify-between text-xs text-mute"><span className="font-medium text-snow">{keep}% received</span><span>{note}</span></div>
    </div>
  );
}

const visual: Record<string, { keep: number; note: string }> = {
  bt: { keep: 70, note: "30% Roblox tax" },
  at: { keep: 100, note: "tax in the rate" },
  ingame: { keep: 100, note: "inside your game" },
  plus: { keep: 100, note: "no gamepass link" },
};

export function Methods() {
  useRates();
  const { user } = useAuth();
  const grid = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = grid.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(".mwrap", { y: 90, opacity: 0, rotateX: -22, transformPerspective: 900, transformOrigin: "50% 100%", duration: 1.1, ease: "power3.out", stagger: 0.13, scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      gsap.from(".bar", { scaleX: 0, duration: 1.4, ease: "power3.out", stagger: 0.15, delay: 0.3, scrollTrigger: { trigger: el, start: "top 80%", once: true } });
      gsap.utils.toArray<HTMLElement>(".mwrap").forEach((w, i) =>
        gsap.fromTo(w, { y: i % 2 ? 36 : -12 }, { y: i % 2 ? -24 : 18, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }));
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="methods" className="relative py-28 md:py-36">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-blurple/10 blur-[130px]" />
      <div className="wrap relative">
        <div className="grid items-end gap-8 md:grid-cols-2">
          <div>
            <Reveal className="eyebrow mb-5">Purchase options</Reveal>
            <Lines className="display text-[clamp(38px,5vw,64px)]" lines={["Choose how you", <>want it <em>delivered.</em></>]} />
          </div>
          <Reveal delay={0.15} className="max-w-md text-lg text-mute md:justify-self-end">
            <p>Four straightforward options. Every price is shown per 1,000 Robux before you order.</p>
          </Reveal>
        </div>

        <div ref={grid} className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METHODS.map((m) => {
            const featured = m.id === "plus";
            return (
              <div key={m.id} className="mwrap">
                <Link to={user ? `/order/${m.id}` : "/auth"} className={`mcard spot group flex h-full flex-col rounded-3xl border p-7 transition-transform duration-500 hover:-translate-y-1 ${featured ? "border-blurple/40 bg-gradient-to-b from-blurple/15 to-panel" : "border-line bg-panel"}`}>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-blurple/30 bg-blurple/10 px-3 py-1 text-xs font-semibold text-[#9aa4ff]">{m.code}</span>
                    <span className="text-sm font-medium tabular-nums text-mute">{m.no}</span>
                  </div>
                  <h3 className="mt-10 text-2xl font-semibold tracking-tight">{m.name}</h3>
                  <p className="mt-3 flex-1 text-[15px] text-mute">{m.blurb}</p>
                  <div className="mt-7"><Split {...visual[m.id]} /></div>
                  <div className="mt-7 border-t border-line pt-6">
                    <CountUp to={m.rate} format={eur} className="text-4xl font-semibold tracking-tight tabular-nums" />
                    <span className="text-sm text-mute"> / 1,000 R$</span>
                  </div>
                  <span className="mt-6 flex items-center justify-between text-[15px] font-semibold">
                    Start order
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.06] transition-all duration-300 group-hover:bg-blurple"><Arrow className="transition-transform duration-300 group-hover:translate-x-0.5" /></span>
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
