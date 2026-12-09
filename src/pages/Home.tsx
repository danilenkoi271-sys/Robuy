import { Hero } from "@/components/Hero";
import { Ticker } from "@/components/Ticker";
import { Methods } from "@/components/Methods";
import { How } from "@/components/How";
import { Assurances } from "@/components/Assurances";
import { FaqSection } from "@/components/FaqSection";
import { Cta } from "@/components/Cta";

export default function Home() {
  return (
    <>
      <div className="h-[68px]" />
      <Hero />
      <Ticker />
      <Methods />
      <How />
      <Assurances />
      <FaqSection />
      <Cta />
    </>
  );
}
