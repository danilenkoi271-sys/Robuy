import { useState } from "react";
import type { Faq } from "@/lib/faq";
import { Avatar, Hash } from "./Icons";

export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className={`rounded-2xl border bg-panel transition-colors ${isOpen ? "border-blurple" : "border-line"}`}>
            <h3>
              <button className="flex w-full items-center gap-3 px-5 py-4 text-left font-display text-lg font-bold" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                <Hash className={`shrink-0 transition-all duration-300 ${isOpen ? "rotate-12 text-blurple" : "text-mute"}`} />
                <span className="flex-1">{f.q}</span>
                <span aria-hidden className={`text-2xl leading-none text-mute transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}>+</span>
              </button>
            </h3>
            <div id={`faq-${i}`} className="faq-panel" data-open={isOpen} role="region">
              <div>
                <div className="flex gap-3 px-5 pb-5">
                  <Avatar size={36}>R</Avatar>
                  <div><div className="flex items-center gap-2"><span className="font-display font-bold">RoBuy</span><span className="rounded bg-blurple px-1.5 py-px text-[10px] font-bold uppercase text-white">Bot</span></div>
                    <p className="max-w-2xl text-mute">{f.a}</p></div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
