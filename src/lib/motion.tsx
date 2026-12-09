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

/* ---------- Roblox / Discord flavoured helpers ---------- */

export const COIN_SVG =
  '<svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="#F5CD30" fill-rule="evenodd" d="M12 1.2l9.4 5.4v10.8L12 22.8l-9.4-5.4V6.6zM12 6.6l-4.7 2.7v5.4l4.7 2.7 4.7-2.7V9.3z"/></svg>';

/** Click anywhere on a button: a spray of Robux coins. */
export function CoinBurst() {
  useEffect(() => {
    if (reduced()) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".btn")) return;
      for (let i = 0; i < 12; i++) {
        const c = document.createElement("div");
        c.innerHTML = COIN_SVG;
        Object.assign(c.style, { position: "fixed", left: e.clientX + "px", top: e.clientY + "px", width: "18px", height: "18px", zIndex: "9999", pointerEvents: "none" });
        document.body.appendChild(c);
        const a = Math.random() * Math.PI * 2, v = 70 + Math.random() * 110;
        gsap.timeline({ onComplete: () => c.remove() })
          .to(c, { x: Math.cos(a) * v, y: Math.sin(a) * v - 60, rotation: Math.random() * 540 - 270, duration: 0.45, ease: "power2.out" })
          .to(c, { y: "+=" + (160 + Math.random() * 80), opacity: 0, duration: 0.6, ease: "power2.in" });
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (reduced() || !ref.current) return;
    const t = gsap.fromTo(ref.current, { scaleX: 0 }, {
      scaleX: 1, ease: "none", transformOrigin: "left center",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
    });
    return () => { t.scrollTrigger?.kill(); t.kill(); };
  }, []);
  return <div ref={ref} className="fixed left-0 top-0 z-[60] h-1 w-full origin-left bg-gold" />;
}

/** Letters drop in like bricks and bounce. */
export function Chars({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll(".char"), {
        yPercent: -180, rotation: () => gsap.utils.random(-25, 25), opacity: 0,
        duration: 1.1, ease: "bounce.out", stagger: 0.045, delay,
      });
    }, el);
    return () => ctx.revert();
  }, [delay]);
  return (
    <span ref={ref} className={className} aria-label={text}>
      {text.split("").map((ch, i) => (
        <span key={i} className="char" aria-hidden>{ch === " " ? " " : ch}</span>
      ))}
    </span>
  );
}

/** 3D tilt that follows the pointer. */
export function Tilt({ children, max = 10, className = "" }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, { rotateY: x * max * 2, rotateX: -y * max * 2, transformPerspective: 900, duration: 0.4, ease: "power2.out" });
    };
    const leave = () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "elastic.out(1,0.5)" });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [max]);
  return <div ref={ref} className={className}>{children}</div>;
}

/** Button that leans toward the cursor. */
export function Magnetic({ children, strength = 0.35, className = "inline-block" }: { children: ReactNode; strength?: number; className?: string }) {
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
