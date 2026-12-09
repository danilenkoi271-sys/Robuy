import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Arrow, Coin } from "./Icons";
import { Token } from "./Token";
import { gsap, reduced } from "@/lib/motion";

export function Cta() {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { scale: 0.92, borderRadius: 80 }, { scale: 1, borderRadius: 36, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 45%", scrub: true } });
      gsap.to(".cta-mark-a", { rotate: 70, y: -60, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".rain", { y: -300, rotate: () => gsap.utils.random(-120, 120), opacity: 0 }, {
        y: 620, opacity: 1, rotate: () => gsap.utils.random(-400, 400), duration: () => gsap.utils.random(2.4, 4.2), ease: "power1.in",
        stagger: { each: 0.16, repeat: -1 }, repeat: -1, scrollTrigger: { trigger: el, start: "top 65%", toggleActions: "play pause resume pause" },
      });
      gsap.to(".cta-mark-b", { rotate: -50, y: 60, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section className="pb-24 md:pb-32">
      <div className="wrap">
        <div ref={box} className="relative overflow-hidden rounded-[36px] bg-blurple bg-[radial-gradient(ellipse_at_top,#8c96ff_0%,#6C79FF_45%,#5461F0_100%)] px-6 py-24 text-center text-white md:py-32">
          <Coin className="cta-mark-a pointer-events-none absolute -left-24 -top-24 h-96 w-96 text-white/10" />
          <Coin className="cta-mark-b pointer-events-none absolute -bottom-32 -right-20 h-[26rem] w-[26rem] text-white/10" />
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {Array.from({ length: 22 }).map((_, i) => (
              <Token key={i} className="rain absolute top-0 h-9 w-9 opacity-0" style={{ left: `${(i * 4.6 + 2) % 96}%` }} />
            ))}
          </div>
          <h2 className="display relative text-[clamp(44px,7vw,96px)]">Ready when you are.</h2>
          <p className="relative mx-auto mt-6 max-w-xl text-lg text-white/80">Pick a delivery method and see your exact total before creating an account or placing an order.</p>
          <Link to="/#methods" className="btn relative mt-10 bg-night text-snow hover:bg-white hover:text-night">Choose a method <Arrow /></Link>
        </div>
      </div>
    </section>
  );
}
