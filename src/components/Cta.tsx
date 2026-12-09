import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap, reduced } from "@/lib/motion";

export function Cta() {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { clipPath: "inset(0 12% 0 12%)" }, {
        clipPath: "inset(0 0% 0 0%)", ease: "none",
        scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section className="pb-24 md:pb-32">
      <div className="wrap">
        <div ref={box} className="bg-flame text-paper px-6 py-20 md:py-32 text-center">
          <h2 className="display text-6xl md:text-[128px]">Ready when you are.</h2>
          <p className="mx-auto mt-8 max-w-xl text-lg text-paper/85">
            Pick a delivery method and see your exact total before creating an account or placing an order.
          </p>
          <Link to="/#methods" className="btn mt-10 bg-ink text-paper hover:bg-paper hover:text-ink">
            Choose a method <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
