import { useLayoutEffect, useRef, useState } from "react";
import { Lines, gsap } from "@/lib/motion";
import { Check, Coin } from "./Icons";

const steps = [
  { t: "Configure your order", d: "Choose a delivery method, verify the Roblox username, and enter your amount and delivery details." },
  { t: "Pay your way", d: "Use cash, cryptocurrency, your RoBuy balance, or your balance plus another payment method." },
  { t: "Track every update", d: "Your dashboard shows payment verification, processing, and completion in one private timeline." },
];

const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="flex items-center justify-between border-b border-line py-3.5 text-[15px]"><span className="text-mute">{k}</span><span className="font-medium">{v}</span></div>
);

/** Pinned on desktop: scroll drives a single order card through its three states. */
export function How() {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.set(".state", { autoAlpha: 0, y: 30 });
      gsap.set(".state-0", { autoAlpha: 1, y: 0 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current, start: "top top", end: "+=2200", pin: true, scrub: 0.7, anticipatePin: 1,
          onUpdate: (s) => setStep(s.progress < 0.36 ? 0 : s.progress < 0.68 ? 1 : 2),
        },
      });
      tl.to(".prog", { scaleY: 1, ease: "none", duration: 3.4, transformOrigin: "top" }, 0);
      tl.to(".state-0", { autoAlpha: 0, y: -30, duration: 0.4 }, 0.9).to(".state-1", { autoAlpha: 1, y: 0, duration: 0.4 }, 1.3);
      tl.from(".pay-opt", { x: -20, opacity: 0, stagger: 0.12, duration: 0.4 }, 1.35);
      tl.to(".pay-pick", { opacity: 1, scale: 1, duration: 0.4 }, 1.9);
      tl.to(".state-1", { autoAlpha: 0, y: -30, duration: 0.4 }, 2.2).to(".state-2", { autoAlpha: 1, y: 0, duration: 0.4 }, 2.6);
      tl.fromTo(".tl-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", duration: 0.8, transformOrigin: "top" }, 2.65);
      tl.from(".tl-item", { opacity: 0.25, stagger: 0.25, duration: 0.3 }, 2.7);
      tl.to({}, { duration: 0.2 });
    });
    mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
      gsap.set(".state", { clearProps: "all" });
      setStep(2);
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="how" ref={root} className="relative overflow-hidden border-y border-line bg-panel/50 lg:flex lg:h-screen lg:items-center">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-1/4 h-[480px] w-[480px] rounded-full bg-blurple/15 blur-[120px]" />
      <div className="wrap relative grid items-center gap-14 py-24 lg:grid-cols-12 lg:py-0">
        <div className="lg:col-span-6">
          <div className="eyebrow mb-5">From checkout to delivery</div>
          <Lines className="display text-[clamp(38px,5vw,64px)]" lines={["Three steps.", <span key="o" className="text-blurple">One clear status.</span>]} />
          <div className="relative mt-12 pl-8">
            <div className="absolute bottom-2 left-[7px] top-2 w-px bg-white/10"><div className="prog h-full w-full origin-top scale-y-0 bg-blurple shadow-[0_0_12px_#6C79FF]" /></div>
            {steps.map((s, i) => (
              <div key={s.t} className={`relative pb-9 transition-opacity duration-500 last:pb-0 ${step >= i ? "opacity-100" : "opacity-35"}`}>
                <span className={`absolute -left-8 top-1.5 h-[15px] w-[15px] rounded-full border-2 transition-colors duration-500 ${step >= i ? "border-blurple bg-blurple shadow-[0_0_14px_#6C79FF]" : "border-white/25 bg-night"}`} />
                <h3 className="text-xl font-semibold tracking-tight">{s.t}</h3>
                <p className="mt-1.5 max-w-md text-[15px] text-mute">{s.d}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="spot relative rounded-3xl border border-line bg-panel p-7 shadow-[0_40px_100px_-30px_rgba(108,121,255,.35)] md:p-8 lg:h-[470px]">
            {/* 1 · configure */}
            <div className="state state-0 mb-8 lg:absolute lg:inset-7 lg:mb-0 md:lg:inset-8">
              <div className="label mb-1">Step 1 · Configure</div>
              <h4 className="text-2xl font-semibold tracking-tight">Order summary</h4>
              <div className="mt-5">
                <Row k="Method" v="Before Tax · B/T" />
                <Row k="Roblox username" v={<span className="inline-flex items-center gap-1.5">builder_01 <Check className="text-ok" /></span>} />
                <Row k="Amount" v={<span className="inline-flex items-center gap-1.5"><Coin className="h-4 w-4 text-blurple" />10,000 R$</span>} />
                <Row k="You receive" v="7,000 R$" />
                <div className="flex items-end justify-between pt-5"><span className="text-mute">Total</span><span className="text-4xl font-semibold tracking-tight">€50.00</span></div>
              </div>
            </div>
            {/* 2 · pay */}
            <div className="state state-1 mb-8 lg:absolute lg:inset-7 lg:mb-0 md:lg:inset-8">
              <div className="label mb-1">Step 2 · Pay</div>
              <h4 className="text-2xl font-semibold tracking-tight">Pay your way</h4>
              <div className="mt-5 space-y-2.5">
                {["Cash", "Cryptocurrency", "RoBuy balance", "Balance + another method"].map((p, i) => (
                  <div key={p} className={`pay-opt flex items-center justify-between rounded-2xl border px-5 py-4 font-medium ${i === 0 ? "border-blurple bg-blurple/10" : "border-line"}`}>
                    {p}
                    {i === 0 && <span className="pay-pick grid h-6 w-6 scale-50 place-items-center rounded-full bg-blurple text-white opacity-0 lg:opacity-0"><Check /></span>}
                    {i === 0 && <span className="pay-pick-m grid h-6 w-6 place-items-center rounded-full bg-blurple text-white lg:hidden"><Check /></span>}
                  </div>
                ))}
              </div>
            </div>
            {/* 3 · track */}
            <div className="state state-2 lg:absolute lg:inset-7 md:lg:inset-8">
              <div className="label mb-1">Step 3 · Track</div>
              <h4 className="text-2xl font-semibold tracking-tight">Order status</h4>
              <div className="relative mt-6 pl-9">
                <div className="absolute bottom-3 left-[11px] top-3 w-0.5 bg-line"><div className="tl-fill h-full w-full origin-top bg-ok" /></div>
                {[["Payment verified", "Receipt checked by an administrator"], ["Processing", "Your delivery is being prepared"], ["Completed", "Robux delivered to your account"]].map(([a, b]) => (
                  <div key={a} className="tl-item relative pb-7 last:pb-0">
                    <span className="absolute -left-9 top-0.5 grid h-6 w-6 place-items-center rounded-full bg-ok text-white"><Check className="text-[13px]" /></span>
                    <div className="font-semibold">{a}</div><div className="text-sm text-mute">{b}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
