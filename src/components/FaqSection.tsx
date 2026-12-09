import { Link } from "react-router-dom";
import { FAQS } from "@/lib/faq";
import { FaqList } from "./FaqList";
import { Lines, Reveal } from "@/lib/motion";

export function FaqSection() {
  return (
    <section id="faq" className="pb-24 md:pb-32">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal className="label mb-5">Good to know</Reveal>
          <Lines className="display text-5xl md:text-7xl" lines={["Questions,", <em key="a">answered.</em>]} />
          <Reveal delay={0.15} className="mt-7 max-w-sm text-mute">
            <p>The essential details about tax, payments, delivery, and your wallet.</p>
            <Link to="/faq" className="btn btn-line mt-6">View all FAQs <span aria-hidden>→</span></Link>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-7" stagger={0.1}><FaqList items={FAQS.slice(0, 4)} /></Reveal>
      </div>
    </section>
  );
}
