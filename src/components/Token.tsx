// Pointy-top hexagons around (16,16): rim r=15, dark field r=11.7, square frame in the middle.
const RIM = "M16 1 29 8.5v15L16 31 3 23.5v-15z";
const FIELD = "M16 4.9 26.1 10.7v10.6L16 27.1 5.9 21.3V10.7z";

/** Shared gradients for every <Token/>; render once near the app root. */
export function TokenDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <linearGradient id="tokG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE9A0" /><stop offset=".45" stopColor="#F4B71A" /><stop offset="1" stopColor="#B87500" />
        </linearGradient>
        <linearGradient id="tokD" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2e2000" /><stop offset="1" stopColor="#120c00" />
        </linearGradient>
        <linearGradient id="tokS" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE08A" /><stop offset="1" stopColor="#C98A00" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** The Robux mark in gold: hexagon rim, dark hexagonal field, rounded square frame. */
export function Token({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 32 32" className={className} style={style} aria-hidden focusable="false">
      <path d={RIM} fill="url(#tokG)" stroke="#7a4b00" strokeWidth=".7" strokeLinejoin="round" />
      <path d="M16 2.6 27.6 9.3" stroke="#fff" strokeOpacity=".55" strokeWidth=".8" strokeLinecap="round" fill="none" />
      <path d={FIELD} fill="url(#tokD)" stroke="#fff3c0" strokeOpacity=".28" strokeWidth=".6" strokeLinejoin="round" />
      <rect x="10.6" y="10.6" width="10.8" height="10.8" rx="2.4" fill="url(#tokD)" stroke="url(#tokS)" strokeWidth="1.7" />
    </svg>
  );
}
