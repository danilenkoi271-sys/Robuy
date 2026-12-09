const items = ["Cash payments are primary", "Manual crypto verification", "Tracked from order to delivery"];

export function Ticker() {
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className="mt-[68px] bg-ink text-paper overflow-hidden border-b border-ink" aria-label={items.join(". ")}>
      <div className="marquee-track flex w-max py-2.5 font-mono text-[12px] uppercase tracking-[0.14em]" aria-hidden>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {row.map((t, i) => (
              <span key={i} className="flex items-center">
                <span className="px-8">{t}</span><i className="block h-1.5 w-1.5 bg-flame" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
