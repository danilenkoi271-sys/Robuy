export interface Faq { q: string; a: string }

// Answers are written from what the site already states publicly.
// Replace any wording that doesn't match your real policy.
export const FAQS: Faq[] = [
  { q: "How long does delivery take?",
    a: "Delivery starts once your payment has been verified by a person. Cash receipts and crypto TXIDs are checked manually, so timing depends on how quickly payment is confirmed. Your dashboard shows each stage: payment verification, processing, completion." },
  { q: "What is the difference between B/T and A/T?",
    a: "B/T (Before Tax) means you list a gamepass at the amount you choose and Roblox deducts its 30% marketplace tax, so you receive 70%. A/T (After Tax) means you pick the exact amount you want to receive and the tax is already built into the rate." },
  { q: "When is my payment confirmed?",
    a: "An order is only marked paid after an administrator checks your payment. Crypto TXIDs and cash receipts are verified by hand, not assumed from a submission." },
  { q: "Can I use my RoBuy balance?",
    a: "Yes. You can pay all of an order from your RoBuy balance, or use the balance for part of it and cover the rest with another payment method. Every balance adjustment has a reason and a transaction record." },
  { q: "Which payment methods do you accept?",
    a: "Cash payments are the primary method. Cryptocurrency is accepted with manual verification, and you can pay from your RoBuy balance or combine it with another method." },
  { q: "Where can I see my orders?",
    a: "Every order lives in your private dashboard with its full status timeline and order history. Only you can see it." },
  { q: "Who do I contact if something is wrong?",
    a: "Open a support ticket from the Support page, or use the chat on your order for order questions, and include your unique RoBuy order ID. You can also reach us on Discord: darthroshi." },
  { q: "Is RoBuy affiliated with Roblox?",
    a: "No. RoBuy is not affiliated with or endorsed by Roblox Corporation." },
];
