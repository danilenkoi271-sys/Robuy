import { useState } from "react";
import type { Faq } from "@/lib/faq";

export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="border-t border-line">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="border-b border-line">
            <h3>
              <button className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-semibold tracking-tight" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                {f.q}
                <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-all duration-300 ${isOpen ? "rotate-45 bg-blurple text-white" : "bg-white/[0.06]"}`}>+</span>
              </button>
            </h3>
            <div id={`faq-${i}`} className="faq-panel" data-open={isOpen} role="region">
              <div><p className="max-w-2xl pb-7 pr-12 text-mute">{f.a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
