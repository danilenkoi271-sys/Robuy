import { COIN_SVG } from "@/lib/motion";

export function Coin({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden className={`inline-block ${className}`} style={style} dangerouslySetInnerHTML={{ __html: COIN_SVG }} />;
}

export const Hash = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className} width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <path d="M9 4 7 20M17 4l-2 16M4 9h16M3.5 15h16" />
  </svg>
);

export const Check = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className} width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);

/** Avatar: a tilted brick with a stud. Our own mark, not Roblox's. */
export function Avatar({ color = "#5865F2", children, size = 40 }: { color?: string; children?: React.ReactNode; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-display font-bold text-white" style={{ background: color, width: size, height: size, fontSize: size * 0.4 }}>
      {children}
    </span>
  );
}

export function Cube({ size = 120 }: { size?: number }) {
  const h = size / 2;
  const faces = [
    { c: "#E2231A", t: `rotateY(0deg) translateZ(${h}px)`, coin: true },
    { c: "#0D69AC", t: `rotateY(90deg) translateZ(${h}px)` },
    { c: "#23A55A", t: `rotateY(180deg) translateZ(${h}px)`, coin: true },
    { c: "#F5CD30", t: `rotateY(-90deg) translateZ(${h}px)` },
    { c: "#5865F2", t: `rotateX(90deg) translateZ(${h}px)` },
    { c: "#3F4147", t: `rotateX(-90deg) translateZ(${h}px)` },
  ];
  return (
    <div className="cube relative" style={{ width: size, height: size }}>
      {faces.map((f, i) => (
        <i key={i} style={{ background: f.c, transform: f.t }}>
          {f.coin && <Coin style={{ width: size * 0.5, height: size * 0.5 }} />}
        </i>
      ))}
    </div>
  );
}
