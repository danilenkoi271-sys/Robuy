import { Hero } from "@/components/Hero";
import { Ticker } from "@/components/Ticker";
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
      <Ticker />
      <Methods />
      <Statement />
      <How />
      <Assurances />
      <FaqSection />
      <Cta />
    </>
  );
}
