import { Reveal } from "@/lib/motion";

const items = [
  { t: "Verification, not assumptions", d: "Crypto TXIDs and cash receipts are checked by an administrator before an order is marked paid.", c: "#E2231A", n: "TX" },
  { t: "Flexible balance payments", d: "Use your RoBuy wallet for all or part of an order. Every adjustment has a reason and transaction record.", c: "#0D69AC", n: "R$" },
  { t: "Human help when it matters", d: "Questions about an order? Contact support@robuy.gg with your unique RoBuy order ID.", c: "#23A55A", n: "@" },
];

export function Assurances() {
  return (
    <section className="py-24 md:py-32">
      <Reveal stagger={0.14} y={60} className="wrap grid gap-6 md:grid-cols-3">
        {items.map((i) => (
          <div key={i.t} className="group rounded-2xl border border-line bg-panel p-7 shadow-[0_8px_0_#111214] transition-transform duration-300 hover:-translate-y-2 hover:rotate-[-1deg]">
            <div className="studs mb-6 grid h-14 w-14 place-items-center rounded-xl font-display text-lg font-black text-white" style={{ background: i.c, ["--stud" as string]: i.c }}>{i.n}</div>
            <h3 className="font-display text-2xl font-black leading-tight">{i.t}</h3>
            <p className="mt-3 text-mute">{i.d}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
