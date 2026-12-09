import { useLayoutEffect, useRef, useState } from "react";
import { Lines, gsap } from "@/lib/motion";
import { Avatar, Check, Hash } from "./Icons";

const steps = [
  { t: "Configure your order", d: "Choose a delivery method, verify the Roblox username, and enter your amount and delivery details." },
  { t: "Pay your way", d: "Use cash, cryptocurrency, your RoBuy balance, or your balance plus another payment method." },
  { t: "Track every update", d: "Your dashboard shows payment verification, processing, and completion in one private timeline." },
];

const Bot = () => (<><span className="font-display font-bold">RoBuy</span><span className="rounded bg-blurple px-1.5 py-px text-[10px] font-bold uppercase text-white">Bot</span></>);

/** A chat that plays itself as you scroll: each step posts its messages. */
export function How() {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const msgs = gsap.utils.toArray<HTMLElement>(".msg");
      gsap.set(msgs.slice(1), { autoAlpha: 0, y: 40 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current, start: "top top", end: "+=2600", pin: true, scrub: 0.6, anticipatePin: 1,
          onUpdate: (s) => setStep(s.progress < 0.36 ? 0 : s.progress < 0.7 ? 1 : 2),
        },
      });
      msgs.slice(1).forEach((m, i) => tl.to(m, { autoAlpha: 1, y: 0, duration: 1, ease: "back.out(1.6)" }, (i + 1) * 1.1));
      tl.fromTo(".typing", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 3.6)
        .to(".typing", { autoAlpha: 0, duration: 0.3 }, 4.3);
      tl.fromTo(".fill", { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: "none", transformOrigin: "left" }, 5.0);
      tl.fromTo(".react", { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(3)" }, 6.4);
      tl.to({}, { duration: 0.6 });
    });
    mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
      gsap.utils.toArray<HTMLElement>(".msg").forEach((m) =>
        gsap.from(m, { y: 30, autoAlpha: 0, duration: 0.7, ease: "back.out(1.6)", scrollTrigger: { trigger: m, start: "top 90%", once: true } }));
      setStep(2);
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="how" ref={root} className="relative bg-panel lg:flex lg:h-screen lg:items-center">
      <div className="wrap grid gap-12 py-24 lg:grid-cols-12 lg:py-0">
        <div className="lg:col-span-5">
          <div className="label mb-5">From checkout to delivery</div>
          <Lines className="display text-5xl md:text-7xl" lines={["Three steps.", <em key="o">One clear status.</em>]} />
          <ol className="mt-10 space-y-3">
            {steps.map((s, i) => (
              <li key={s.t} className={`flex gap-4 rounded-2xl p-4 transition-all duration-500 ${step === i ? "bg-night shadow-[0_5px_0_#111214] lg:translate-x-3" : "opacity-50"}`}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg font-display text-lg font-black transition-colors duration-500 ${step >= i ? "bg-blurple text-white" : "bg-line text-mute"}`}>{i + 1}</span>
                <div><h3 className="font-display text-lg font-bold">{s.t}</h3><p className="text-[15px] text-mute">{s.d}</p></div>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-line bg-panel2 shadow-[0_10px_0_#111214]">
            <div className="flex h-12 items-center gap-2 border-b border-night bg-night/40 px-4"><Hash className="text-mute" /><span className="font-display font-bold">your-order</span></div>
            <div className="flex min-h-[500px] flex-col gap-5 p-5 text-[15px]">
              <div className="msg flex gap-3">
                <Avatar color="#23A55A">Y</Avatar>
                <div><div className="font-display font-bold">you</div>
                  <p className="rounded bg-night/60 px-2 py-1 font-display text-sm"><span className="text-blurple">/order</span> robux:10000 method:B/T</p></div>
              </div>
              <div className="msg flex gap-3">
                <Avatar>R</Avatar>
                <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><Bot /></div>
                  <div className="mt-1 rounded-md border-l-4 border-blurple bg-panel p-3"><b>Order created.</b> <span className="text-mute">Username verified. Amount and delivery details saved.</span></div></div>
              </div>
              <div className="msg flex gap-3">
                <Avatar color="#23A55A">Y</Avatar>
                <div><div className="font-display font-bold">you</div><p>Paying with cash + my RoBuy balance.</p></div>
              </div>
              <div className="msg flex gap-3">
                <Avatar color="#ED4245">S</Avatar>
                <div><div className="flex items-center gap-2"><span className="font-display font-bold text-brick">staff</span><span className="rounded bg-line px-1.5 py-px text-[10px] font-bold uppercase text-snow">Admin</span></div>
                  <p>Receipt checked by hand. Marked paid <Check className="inline text-ok" /></p></div>
              </div>
              <div className="typing hidden items-center gap-2 text-sm text-mute lg:flex" aria-hidden>
                <span className="flex gap-1">{[0, 1, 2].map((i) => <i key={i} className="dot h-2 w-2 rounded-full bg-mute" style={{ animationDelay: `${i * 0.15}s` }} />)}</span>RoBuy is typing…
              </div>
              <div className="msg flex gap-3">
                <Avatar>R</Avatar>
                <div className="min-w-0 flex-1"><Bot />
                  <div className="mt-1 rounded-md border-l-4 border-ok bg-panel p-3">
                    <div className="label mb-2">Order status</div>
                    <div className="mb-2 flex justify-between text-xs font-bold"><span>Payment verified</span><span>Processing</span><span>Completed</span></div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-night"><div className="fill h-full origin-left rounded-full bg-ok" /></div>
                  </div>
                  <span className="react mt-2 inline-flex items-center gap-1.5 rounded-lg border border-blurple bg-blurple/20 px-2 py-0.5 text-sm font-bold"><Check className="text-ok" /> 1</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
