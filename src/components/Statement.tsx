import { ScrubWords } from "@/lib/motion";

export function Statement() {
  return (
    <section className="py-24 md:py-40">
      <div className="wrap">
        <ScrubWords
          text="Clear pricing. Human verification. No surprises. Every order tracked from payment to delivery."
          accent={["Clear", "pricing", "Human", "verification", "surprises"]}
          className="display max-w-5xl text-[clamp(34px,5.2vw,72px)]"
        />
      </div>
    </section>
  );
}
