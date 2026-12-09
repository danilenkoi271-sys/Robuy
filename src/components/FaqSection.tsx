import { Link } from "react-router-dom";
import { FAQS } from "@/lib/faq";
import { FaqList } from "./FaqList";
import { Lines, Reveal } from "@/lib/motion";

export function FaqSection() {
  return (
    <section id="faq" className="border-t border-ink py-24 md:py-36">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal className="label mb-5">Good to know</Reveal>
          <Lines className="display text-5xl md:text-7xl" lines={["Questions,", <em key="a">answered.</em>]} />
          <Reveal delay={0.15} className="mt-8 max-w-sm text-mute">
            <p>The essential details about tax, payments, delivery, and your wallet.</p>
            <Link to="/faq" className="mt-6 inline-flex items-center gap-2 font-medium text-ink underline decoration-flame decoration-2 underline-offset-8">
              View all FAQs <span aria-hidden>→</span>
            </Link>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-7"><FaqList items={FAQS.slice(0, 4)} /></Reveal>
      </div>
    </section>
  );
}
