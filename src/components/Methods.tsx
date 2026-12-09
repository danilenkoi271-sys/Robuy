import { Link } from "react-router-dom";
import { METHODS, eur } from "@/lib/pricing";
import { Lines, Reveal } from "@/lib/motion";
import { useAuth } from "@/lib/auth";

export function Methods() {
  const { user } = useAuth();
  return (
    <section id="methods" className="border-t border-ink py-24 md:py-36">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Reveal className="label mb-5">Purchase options</Reveal>
            <Lines className="display text-5xl md:text-7xl" lines={["Choose how", "you want it", <em key="d">delivered.</em>]} />
            <Reveal delay={0.2} className="mt-8 max-w-sm text-mute">
              <p>Four straightforward options. Every price is shown per 1,000 Robux before you order.</p>
            </Reveal>
          </div>
        </div>

        <ul className="lg:col-span-8 border-t border-ink">
          {METHODS.map((m) => (
            <Reveal as="li" key={m.id} y={36} className="border-b border-ink">
              <Link
                to={user ? `/order/${m.id}` : "/auth"}
                className="group grid grid-cols-[auto_1fr] gap-x-6 gap-y-4 py-8 md:grid-cols-[3rem_1fr_auto] md:items-center md:py-10 transition-colors hover:bg-paper2 md:-mx-4 md:px-4"
              >
                <span className="font-mono text-sm text-mute pt-2 md:pt-0">{m.no}</span>
                <div>
                  <div className="flex items-baseline gap-4">
                    <h3 className="display text-4xl md:text-5xl">{m.name}</h3>
                    <span className="font-mono text-xs tracking-wider text-flame">{m.code}</span>
                  </div>
                  <p className="mt-3 max-w-md text-mute">{m.blurb}</p>
                </div>
                <div className="col-start-2 md:col-start-auto flex items-end justify-between gap-8 md:flex-col md:items-end md:gap-3">
                  <div className="text-right">
                    <span className="display text-4xl md:text-5xl">{eur(m.rate)}</span>
                    <span className="font-mono text-xs text-mute"> / 1,000 R$</span>
                  </div>
                  <span className="flex items-center gap-2 text-[15px] font-medium">
                    Start order
                    <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-2">→</span>
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
