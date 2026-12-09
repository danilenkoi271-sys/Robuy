import { Lines, Reveal } from "@/lib/motion";

// PLACEHOLDER: these points restate what the public site already says.
// Replace with your real Terms & Conditions before launch.
const points = [
  ["Independence", "RoBuy is not affiliated with or endorsed by Roblox Corporation."],
  ["Pricing", "Prices are shown per 1,000 Robux for each delivery method. Your exact total is shown before you place an order."],
  ["Roblox tax", "Before Tax (B/T) orders are subject to Roblox's 30% marketplace deduction. After Tax (A/T) rates account for it."],
  ["Payment", "An order is marked paid only after an administrator verifies your cash receipt or crypto TXID."],
  ["Balance", "RoBuy balance adjustments are recorded with a reason and a transaction record."],
  ["Support", "Contact support@robuy.gg with your unique RoBuy order ID."],
];

export default function Terms() {
  return (
    <section className="wrap pt-40 pb-32 max-w-3xl">
      <Reveal className="label mb-5">Legal</Reveal>
      <Lines as="h1" onLoad className="display text-6xl md:text-8xl" lines={["Terms &", <em key="c">Conditions</em>]} />
      <Reveal stagger={0.08} className="mt-16 border-t border-line">
        {points.map(([t, d]) => (
          <div key={t} className="grid gap-2 border-b border-line py-6 md:grid-cols-[10rem_1fr]">
            <h2 className="font-medium">{t}</h2><p className="text-mute">{d}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
