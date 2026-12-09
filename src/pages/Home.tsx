import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { PriceScroll } from "@/components/PriceScroll";
import { Methods } from "@/components/Methods";
import { Statement } from "@/components/Statement";
import { How } from "@/components/How";
import { Assurances } from "@/components/Assurances";
import { FaqSection } from "@/components/FaqSection";
import { Cta } from "@/components/Cta";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Methods />
      <PriceScroll />
      <Statement />
      <How />
      <Assurances />
      <FaqSection />
      <Cta />
    </>
  );
}
