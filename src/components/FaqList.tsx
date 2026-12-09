import { useState } from "react";
import type { Faq } from "@/lib/faq";

export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="border-t border-ink">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="border-b border-ink">
            <h3>
              <button
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-xl font-medium"
                aria-expanded={isOpen} aria-controls={`faq-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                {f.q}
                <span aria-hidden className="relative block h-4 w-4 shrink-0">
                  <i className="absolute left-0 top-1/2 h-px w-full bg-ink" />
                  <i className="absolute left-1/2 top-0 h-full w-px bg-ink transition-transform duration-300" style={{ transform: isOpen ? "scaleY(0)" : "none" }} />
                </span>
              </button>
            </h3>
            <div id={`faq-${i}`} className="faq-panel" data-open={isOpen} role="region">
              <div><p className="pb-7 pr-10 max-w-2xl text-mute">{f.a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
