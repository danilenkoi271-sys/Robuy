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
