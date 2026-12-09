import { Reveal } from "@/lib/motion";

const items = [
  { t: "Verification, not assumptions", d: "Crypto TXIDs and cash receipts are checked by an administrator before an order is marked paid." },
  { t: "Flexible balance payments", d: "Use your RoBuy wallet for all or part of an order. Every adjustment has a reason and transaction record." },
  { t: "Human help when it matters", d: "Questions about an order? Contact support@robuy.gg with your unique RoBuy order ID." },
];

export function Assurances() {
  return (
    <section className="py-24 md:py-32">
      <Reveal stagger={0.12} className="wrap grid gap-12 md:grid-cols-3 md:gap-10">
        {items.map((i, n) => (
          <div key={i.t} className="border-t border-ink pt-5">
            <div className="font-mono text-xs text-flame mb-6">{String(n + 1).padStart(2, "0")}</div>
            <h3 className="display text-3xl">{i.t}</h3>
            <p className="mt-4 text-mute">{i.d}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
