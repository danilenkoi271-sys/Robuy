import { Link } from "react-router-dom";
import { FAQS } from "@/lib/faq";
import { FaqList } from "./FaqList";
import { Lines, Reveal } from "@/lib/motion";
import { Arrow } from "./Icons";

export function FaqSection() {
  return (
    <section id="faq" className="pb-28 md:pb-36">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal className="label mb-4">Good to know</Reveal>
          <Lines className="display text-[clamp(38px,5vw,64px)]" lines={["Questions,", <em key="a">answered.</em>]} />
          <Reveal delay={0.15} className="mt-6 max-w-sm text-lg text-mute">
            <p>The essential details about tax, payments, delivery, and your wallet.</p>
            <Link to="/faq" className="btn btn-line mt-7">View all FAQs <Arrow /></Link>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-7"><FaqList items={FAQS.slice(0, 4)} /></Reveal>
      </div>
    </section>
  );
}
