import { useLayoutEffect, useRef } from "react";
import { gsap, reduced } from "@/lib/motion";

const items = [
  { t: "Verification, not assumptions", d: "Crypto TXIDs and cash receipts are checked by an administrator before an order is marked paid." },
  { t: "Flexible balance payments", d: "Use your RoBuy wallet for all or part of an order. Every adjustment has a reason and transaction record." },
  { t: "Human help when it matters", d: "Questions about an order? Message us in the chat on your order, or open a ticket from the Support page." },
];

export function Assurances() {
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!el.current || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".as").forEach((c, i) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: c, start: "top 88%", once: true }, delay: i * 0.1 });
        tl.fromTo(c.querySelector(".as-rule"), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power3.inOut", transformOrigin: "left" })
          .from(c.querySelectorAll(".as-in"), { y: 24, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 }, 0.25);
      });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section className="py-28 md:py-36">
      <div ref={el} className="wrap grid gap-12 md:grid-cols-3 md:gap-5">
        {items.map((i, n) => (
          <div key={i.t} className="as spot rounded-3xl border border-line bg-panel p-7">
            <div className="as-rule h-px w-full bg-gradient-to-r from-blurple to-transparent" />
            <div className="as-in mt-5 text-sm font-medium tabular-nums text-blurple">0{n + 1}</div>
            <h3 className="as-in mt-8 text-2xl font-semibold leading-snug tracking-tight">{i.t}</h3>
            <p className="as-in mt-3 text-mute">{i.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
