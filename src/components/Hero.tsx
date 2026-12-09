import { Link } from "react-router-dom";
import { Calculator } from "./Calculator";
import { Lines, Parallax, Reveal } from "@/lib/motion";

const checks = ["Server-checked pricing", "Manual payment verification", "Private order history"];

export function Hero() {
  return (
    <section>
      <div className="wrap grid gap-14 lg:grid-cols-12 pt-14 md:pt-24 pb-20 md:pb-28 items-start">
        <div className="lg:col-span-7">
          <Reveal className="label flex items-center gap-3 mb-8">
            <span className="h-px w-8 bg-ink" /> A clearer way to buy Robux
          </Reveal>
          <Lines
            as="h1" onLoad delay={0.15}
            className="display text-[clamp(64px,11vw,168px)]"
            lines={["Buy Robux.", "Simple. Secure.", <em key="f" className="text-flame">Fast.</em>]}
          />
          <Reveal delay={0.7} className="mt-10 max-w-[34rem] text-lg text-mute">
            <p>Choose your delivery method, place your order, and track every step from your RoBuy dashboard. Clear pricing, human verification, no surprises.</p>
          </Reveal>
          <Reveal delay={0.85} className="mt-9 flex flex-wrap gap-3">
            <Link to="/#methods" className="btn btn-ink">Choose a method <span aria-hidden>→</span></Link>
            <Link to="/#how" className="btn btn-line">How it works</Link>
          </Reveal>
          <Reveal stagger={0.1} delay={1} y={14} className="mt-12 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[12px] uppercase tracking-wider">
            {checks.map((c) => (
              <span key={c} className="inline-flex items-center gap-2"><i className="block h-1.5 w-1.5 bg-flame" />{c}</span>
            ))}
          </Reveal>
        </div>

        <Parallax speed={-0.06} className="lg:col-span-5 lg:mt-10">
          <Reveal delay={0.5} y={50}>
            <Calculator />
            <p className="label mt-3 text-right">Order tracking included</p>
          </Reveal>
        </Parallax>
      </div>
    </section>
  );
}
