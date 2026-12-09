import { COIN_SVG } from "@/lib/motion";

/** Robux-style hexagon, tinted by currentColor. */
export function Coin({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden className={`inline-block ${className}`} style={style} dangerouslySetInnerHTML={{ __html: COIN_SVG }} />;
}

export const Check = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className} width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const Arrow = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className} width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
