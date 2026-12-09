import { Coin } from "./Icons";

const items = ["Cash payments are primary", "Manual crypto verification", "Tracked from order to delivery"];
const colors = ["bg-brick text-white", "bg-sky text-white", "bg-gold text-night"];

export function Ticker() {
  const row = [...items, ...items, ...items];
  return (
    <div className="relative z-10 -my-2 -rotate-1 overflow-hidden" aria-label={items.join(". ")}>
      <div className="marquee-track flex w-max font-display text-sm font-bold uppercase tracking-wider" aria-hidden>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {row.map((t, i) => (
              <span key={i} className={`flex items-center gap-3 px-8 py-3 ${colors[i % 3]}`}>
                <Coin className="h-4 w-4" />{t}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
