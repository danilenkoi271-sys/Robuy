import { Lines, Reveal } from "@/lib/motion";

const points: [string, string][] = [
  ["Transaction Availability", "Customers are responsible for being available and responsive when contacted by the seller to complete or verify a transaction. If a customer is unavailable when a transaction requires their confirmation, RoBuy cannot guarantee successful delivery. Customers should promptly report any suspected failed or fraudulent transaction."],
  ["Final Sales", "All completed purchases are final. Refunds, cancellations and exchanges are not guaranteed once an order has entered processing or a transaction has been initiated."],
  ["Fixed Pricing", "All displayed prices are fixed. Customers cannot negotiate prices, request individual discounts or demand alternative pricing after placing an order."],
  ["Delivery Times", "Before Tax and After Tax orders may take up to 14 days to arrive. Delivery times can vary depending on processing requirements, availability and Roblox-related restrictions."],
  ["Right to Refuse Orders", "RoBuy reserves the right to refuse, cancel or suspend any order that violates these terms, contains inaccurate information, appears suspicious or does not comply with our operating rules."],
  ["Correct Information", "Customers are responsible for providing accurate Roblox usernames, gamepass links, game information and any other required details. Delays or losses caused by incorrect or incomplete information are the customer's responsibility."],
  ["Payment Confirmation", "Orders will not be processed until the required payment has been received and verified. Sending a payment screenshot or transaction ID alone does not guarantee payment confirmation."],
  ["Customer Cooperation", "Customers must cooperate with reasonable instructions during the transaction process. Failure to provide necessary information or confirmation may delay delivery."],
  ["Fraud and Abuse", "Fraudulent payment attempts, chargebacks, manipulation of transactions, false claims and attempts to exploit the ordering system may result in an order being cancelled and the account being restricted."],
];

export default function Terms() {
  return (
    <section className="wrap max-w-3xl pt-40 pb-32">
      <Reveal className="label mb-5">Legal</Reveal>
      <Lines as="h1" onLoad className="display text-6xl md:text-8xl" lines={["Terms &", <em key="c">Conditions</em>]} />
      <Reveal stagger={0.08} className="mt-16 border-t border-line">
        {points.map(([t, d], i) => (
          <div key={t} className="grid gap-2 border-b border-line py-7 md:grid-cols-[13rem_1fr]">
            <h2 className="font-medium"><span className="mr-2 font-mono text-sm text-blurple">{i + 1}.</span>{t}</h2>
            <p className="text-mute">{d}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
