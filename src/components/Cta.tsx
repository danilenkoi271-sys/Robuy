import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { COIN_SVG, Magnetic, gsap, reduced } from "@/lib/motion";

export function Cta() {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { scale: 0.86, borderRadius: 120 }, { scale: 1, borderRadius: 40, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 40%", scrub: true } });
      // Robux rain once the block is in view
      gsap.fromTo(".rain", { y: -420, rotation: () => gsap.utils.random(-90, 90), opacity: 0 }, {
        y: 520, opacity: 1, rotation: () => gsap.utils.random(-360, 360), duration: () => gsap.utils.random(2.2, 4), ease: "power1.in",
        stagger: { each: 0.12, repeat: -1 }, repeat: -1, scrollTrigger: { trigger: el, start: "top 60%", toggleActions: "play pause resume pause" },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section className="pb-24 md:pb-32">
      <div className="wrap">
        <div ref={box} className="relative overflow-hidden rounded-[40px] bg-blurple px-6 py-24 text-center text-white shadow-[0_14px_0_#3b44a8] md:py-36">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {Array.from({ length: 22 }).map((_, i) => (
              <span key={i} className="rain absolute top-0 block h-7 w-7 opacity-0" style={{ left: `${(i * 4.7 + 3) % 96}%` }} dangerouslySetInnerHTML={{ __html: COIN_SVG }} />
            ))}
          </div>
          <h2 className="display relative text-6xl md:text-[96px]">Ready when you are.</h2>
          <p className="relative mx-auto mt-7 max-w-xl text-lg text-white/85">Pick a delivery method and see your exact total before creating an account or placing an order.</p>
          <Magnetic className="relative mt-10 inline-block">
            <Link to="/#methods" className="btn bg-white text-blurple hover:bg-snow" style={{ boxShadow: "0 5px 0 #b9bff9" }}>Choose a method <span aria-hidden>→</span></Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
