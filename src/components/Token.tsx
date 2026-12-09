const HEX = "M16 1 29 8.5v15L16 31 3 23.5v-15z";
const HEX_IN = "M16 4.6 25.9 10.3v11.4L16 27.4 6.1 21.7V10.3z";

/** Shared gradients for every <Token/>; render once near the app root. */
export function TokenDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <linearGradient id="tokG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE680" /><stop offset=".5" stopColor="#F2B000" /><stop offset="1" stopColor="#B77700" />
        </linearGradient>
        <linearGradient id="tokF" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFD94D" /><stop offset="1" stopColor="#E09A00" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** A gold Robux coin: hexagonal, rimmed, with R$ on the face. */
export function Token({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 32 32" className={className} style={style} aria-hidden focusable="false">
      <path d={HEX} fill="url(#tokG)" stroke="#8a5600" strokeWidth=".8" strokeLinejoin="round" />
      <path d={HEX_IN} fill="url(#tokF)" stroke="#9a6200" strokeOpacity=".7" strokeWidth=".9" strokeLinejoin="round" />
      <path d="M16 1 29 8.5 16 16 3 8.5z" fill="#fff" fillOpacity=".22" />
      <text x="16" y="20.6" textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontWeight="800" fontSize="12.5" letterSpacing="-.6"
        fill="#7a4a00" stroke="#fff" strokeOpacity=".35" strokeWidth=".35" paintOrder="stroke">R$</text>
    </svg>
  );
}
