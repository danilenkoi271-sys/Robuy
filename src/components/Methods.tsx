import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { METHODS, eur } from "@/lib/pricing";
import { Lines, Reveal, Tilt, gsap } from "@/lib/motion";
import { useAuth } from "@/lib/auth";
import { Coin } from "./Icons";

const skin: Record<string, { bg: string; fg: string; stud: string }> = {
  bt: { bg: "#E2231A", fg: "#fff", stud: "#ff5a4f" },
  at: { bg: "#0D69AC", fg: "#fff", stud: "#3f9be0" },
  ingame: { bg: "#23A55A", fg: "#fff", stud: "#4fd388" },
  plus: { bg: "#F5CD30", fg: "#1A1B1E", stud: "#ffe36e" },
};

/** Desktop: the section pins and the cards slide sideways as you scroll. Mobile: plain stack. */
export function Methods() {
  const { user } = useAuth();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - window.innerWidth;
      const slide = gsap.to(t, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: section.current, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: "none", transformOrigin: "left", scrollTrigger: { trigger: section.current, start: "top top", end: () => "+=" + dist(), scrub: 0.7 } });
      gsap.utils.toArray<HTMLElement>(".mcard").forEach((c, i) => {
        gsap.fromTo(c, { y: 120, rotate: i % 2 ? -7 : 7, scale: 0.88 }, {
          y: 0, rotate: 0, scale: 1, ease: "power2.out",
          scrollTrigger: { trigger: c, containerAnimation: slide, start: "left 98%", end: "left 55%", scrub: true },
        });
        gsap.to(c.querySelector(".mcoin"), { rotate: 360, ease: "none", scrollTrigger: { trigger: c, containerAnimation: slide, start: "left 100%", end: "right 0%", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="methods" ref={section} className="relative lg:h-screen lg:overflow-hidden">
      <div ref={track} className="flex flex-col gap-10 px-5 py-24 md:px-10 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-10 lg:py-0 lg:pl-[max(2.5rem,calc((100vw-1280px)/2+2.5rem))] lg:pr-[10vw]">
        <div className="lg:w-[min(30vw,440px)] lg:shrink-0">
          <Reveal className="label mb-5 flex items-center gap-2"><Coin className="h-5 w-5" /> Purchase options</Reveal>
          <Lines className="display text-5xl md:text-7xl" lines={["Choose how", "you want it", <em key="d">delivered.</em>]} />
          <Reveal delay={0.2} className="mt-7 max-w-sm text-mute">
            <p>Four straightforward options. Every price is shown per 1,000 Robux before you order.</p>
          </Reveal>
          <p className="label mt-10 hidden items-center gap-3 lg:flex">Scroll <span aria-hidden>→</span></p>
        </div>

        {METHODS.map((m) => {
          const s = skin[m.id];
          return (
            <div key={m.id} className="mcard lg:w-[400px] lg:shrink-0">
              <Tilt max={7}>
                <Link to={user ? `/order/${m.id}` : "/auth"} className="group block overflow-hidden rounded-3xl border border-line bg-panel shadow-[0_10px_0_#111214] transition-shadow">
                  <div className="studs relative h-48 overflow-hidden" style={{ background: s.bg, color: s.fg, ["--stud" as string]: s.stud }}>
                    <span className="absolute left-6 top-5 font-display text-6xl font-black opacity-90">{m.no}</span>
                    <span className="absolute right-5 top-5 rounded-full bg-night/85 px-3 py-1 font-display text-xs font-bold tracking-wider text-white">{m.code}</span>
                    <span className="mcoin absolute -bottom-10 -right-6 block h-44 w-44 opacity-90"><Coin className="h-full w-full" /></span>
                  </div>
                  <div className="p-7">
                    <h3 className="display text-4xl">{m.name}</h3>
                    <p className="mt-3 min-h-[5.5rem] text-mute">{m.blurb}</p>
                    <div className="mt-6 flex items-end justify-between border-t border-line pt-5">
                      <div><span className="font-display text-4xl font-black">{eur(m.rate)}</span><span className="text-sm text-mute"> / 1,000 R$</span></div>
                    </div>
                    <span className="btn btn-ink mt-5 w-full">Start order <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1.5">→</span></span>
                  </div>
                </Link>
              </Tilt>
            </div>
          );
        })}
        <div className="hidden w-[4vw] shrink-0 lg:block" />
      </div>
      <div className="absolute inset-x-0 bottom-8 hidden px-10 lg:block"><div className="mx-auto h-1.5 max-w-[1200px] overflow-hidden rounded-full bg-panel"><div ref={bar} className="h-full origin-left bg-gold" /></div></div>
    </section>
  );
}
