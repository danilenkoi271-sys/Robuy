import { Reveal } from "@/lib/motion";

const items = [
  ["Cash payments", "are primary"],
  ["Manual crypto", "verification"],
  ["Tracked", "from order to delivery"],
];

export function Ticker() {
  return (
    <section className="relative border-y border-line bg-panel/60">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blurple/70 to-transparent" />
      <Reveal stagger={0.12} y={16} className="wrap grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {items.map(([a, b]) => (
          <div key={a} className="py-7 md:px-8 md:first:pl-0 md:last:pr-0">
            <span className="text-lg font-semibold tracking-tight">{a}</span> <span className="text-lg text-mute">{b}</span>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
