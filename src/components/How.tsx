import { useLayoutEffect, useRef } from "react";
import { Lines, gsap, reduced } from "@/lib/motion";

const steps = [
  { t: "Configure your order", d: "Choose a delivery method, verify the Roblox username, and enter your amount and delivery details." },
  { t: "Pay your way", d: "Use cash, cryptocurrency, your RoBuy balance, or your balance plus another payment method." },
  { t: "Track every update", d: "Your dashboard shows payment verification, processing, and completion in one private timeline." },
];

export function How() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".how-line", { scaleX: 0 }, {
        scaleX: 1, ease: "none", transformOrigin: "left center",
        scrollTrigger: { trigger: ".how-grid", start: "top 70%", end: "bottom 60%", scrub: 0.6 },
      });
      gsap.utils.toArray<HTMLElement>(".how-step").forEach((s, i) => {
        gsap.from(s, {
          y: 60, opacity: 0, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger: s, start: "top 85%", once: true }, delay: i * 0.05,
        });
        gsap.fromTo(s.querySelector(".how-n"), { color: "#CBC4B3" }, {
          color: "#D9431F", ease: "none",
          scrollTrigger: { trigger: s, start: "top 65%", end: "top 40%", scrub: true },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="how" ref={root} className="bg-ink text-paper py-24 md:py-36">
      <div className="wrap">
        <div className="label !text-paper/60 mb-5">From checkout to delivery</div>
        <Lines className="display text-5xl md:text-8xl max-w-4xl" lines={["Three steps.", <em key="o">One clear status.</em>]} />

        <div className="how-grid relative mt-20 md:mt-28">
          <div className="absolute left-0 right-0 top-0 h-px bg-paper/20" />
          <div className="how-line absolute left-0 right-0 top-0 h-px bg-flame" />
          <div className="grid gap-14 md:grid-cols-3 md:gap-10 pt-10">
            {steps.map((s, i) => (
              <div key={s.t} className="how-step">
                <div className="how-n display text-[120px] md:text-[168px] leading-[0.8]">{i + 1}</div>
                <h3 className="mt-8 text-xl font-medium">{s.t}</h3>
                <p className="mt-3 max-w-xs text-paper/65">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
