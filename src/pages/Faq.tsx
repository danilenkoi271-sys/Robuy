import { FAQS } from "@/lib/faq";
import { FaqList } from "@/components/FaqList";
import { Lines, Reveal } from "@/lib/motion";

export default function Faq() {
  return (
    <section className="wrap pt-40 pb-32">
      <Reveal className="label mb-5">Good to know</Reveal>
      <Lines as="h1" onLoad className="display text-6xl md:text-9xl" lines={["Frequently", <em key="a">asked.</em>]} />
      <Reveal delay={0.3} className="mt-16 max-w-4xl"><FaqList items={FAQS} /></Reveal>
    </section>
  );
}
