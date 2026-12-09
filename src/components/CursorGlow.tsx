import { useEffect, useRef } from "react";
import { gsap, reduced } from "@/lib/motion";

/** Soft blurple light that trails the cursor (desktop only). */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduced() || !window.matchMedia("(pointer: fine)").matches) return;
    const el = ref.current!;
    let tx = window.innerWidth / 2, ty = window.innerHeight / 3, x = tx, y = ty;
    const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; };
    const tick = () => { x += (tx - x) * 0.08; y += (ty - y) * 0.08; el.style.transform = `translate3d(${x - 260}px,${y - 260}px,0)`; };
    window.addEventListener("pointermove", move, { passive: true });
    gsap.ticker.add(tick);
    return () => { window.removeEventListener("pointermove", move); gsap.ticker.remove(tick); };
  }, []);
  return <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 -z-10 h-[520px] w-[520px] rounded-full bg-blurple/[0.13] blur-[110px]" />;
}
