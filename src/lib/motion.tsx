import { useEffect, useLayoutEffect, useRef, type ReactNode, type ElementType } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/** Smooth scrolling wired into GSAP's ticker so ScrollTrigger stays in sync. */
export function SmoothScroll() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (reduced()) return;
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener("load", () => ScrollTrigger.refresh());
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        setTimeout(() => (lenis ? lenis.scrollTo(el as HTMLElement, { offset: -70 }) : el.scrollIntoView()), 60);
        return;
      }
    }
    lenis ? lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
    setTimeout(() => ScrollTrigger.refresh(), 100);
  }, [pathname, hash]);

  return null;
}

/** Fade + rise on enter. `stagger` animates direct children instead. */
export function Reveal({
  children, as: Tag = "div", className = "", delay = 0, stagger = 0, y = 28,
}: { children: ReactNode; as?: ElementType; className?: string; delay?: number; stagger?: number; y?: number }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const targets = stagger ? Array.from(el.children) : el;
    const ctx = gsap.context(() => {
      gsap.from(targets, {
        y, opacity: 0, duration: 1, ease: "power3.out", delay, stagger,
        scrollTrigger: { trigger: el, start: "top 86%", once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [delay, stagger, y]);
  return <Tag ref={ref} className={className}>{children}</Tag>;
}

/** Headline where each line slides up from behind a mask. Pass lines as an array. */
export function Lines({
  lines, className = "", as: Tag = "h2", onLoad = false, delay = 0,
}: { lines: ReactNode[]; className?: string; as?: ElementType; onLoad?: boolean; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll(".mask > span"), {
        yPercent: 110, duration: 1.15, ease: "power4.out", stagger: 0.11, delay,
        ...(onLoad ? {} : { scrollTrigger: { trigger: el, start: "top 85%", once: true } }),
      });
    }, el);
    return () => ctx.revert();
  }, [onLoad, delay]);
  return (
    <Tag ref={ref} className={className}>
      {lines.map((l, i) => (
        <span className="mask" key={i}><span>{l}</span></span>
      ))}
    </Tag>
  );
}

/** Scroll-scrubbed parallax: element drifts by `speed` * scroll distance. */
export function Parallax({
  children, speed = 0.15, className = "",
}: { children: ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.to(el, {
        yPercent: speed * 100, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, [speed]);
  return <div ref={ref} className={className}>{children}</div>;
}

export { gsap, ScrollTrigger };


export const COIN_SVG =
  '<svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="currentColor" fill-rule="evenodd" d="M12 1.2l9.4 5.4v10.8L12 22.8l-9.4-5.4V6.6zM12 4L5.1 8v8l6.9 4 6.9-4V8z"/><rect x="9" y="9" width="6" height="6" rx="1.3" fill="currentColor"/></svg>';

/** Counts a euro/number value up from zero when it enters view. */
export function CountUp({ to, format, className = "" }: { to: number; format: (n: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced()) { if (el) el.textContent = format(to); return; }
    const o = { n: 0 };
    el.textContent = format(0);
    const t = gsap.to(o, {
      n: to, duration: 1.4, ease: "power3.out", onUpdate: () => { el.textContent = format(o.n); },
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
    return () => { t.scrollTrigger?.kill(); t.kill(); };
  }, [to]);
  return <span ref={ref} className={className}>{format(to)}</span>;
}

/** Feeds pointer position into every .spot card (for the spotlight border). */
export function SpotlightEvents() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest?.(".spot") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", e.clientX - r.left + "px");
      el.style.setProperty("--y", e.clientY - r.top + "px");
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return null;
}

/** Statement whose words light up one by one as you scroll through it. */
export function ScrubWords({ text, className = "", accent = [] as string[] }: { text: string; className?: string; accent?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el.querySelectorAll(".w"), { opacity: 0.14 }, {
        opacity: 1, ease: "none", stagger: 0.12,
        scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.5 },
      });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className={`w inline-block ${accent.includes(w.replace(/[.,]/g, "")) ? "text-blurple" : ""}`}>{w}&nbsp;</span>
      ))}
    </p>
  );
}

/** 3D tilt that follows the pointer. */
export function Tilt({ children, max = 6, className = "" }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, { rotateY: x * max * 2, rotateX: -y * max * 2, transformPerspective: 1100, duration: 0.5, ease: "power2.out" });
    };
    const leave = () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 1, ease: "elastic.out(1,0.6)" });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [max]);
  return <div ref={ref} className={className}>{children}</div>;
}

/** Element that leans toward the cursor. */
export function Magnetic({ children, strength = 0.3, className = "inline-block" }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength, duration: 0.3 });
    };
    const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1,0.4)" });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [strength]);
  return <div ref={ref} className={className}>{children}</div>;
}
