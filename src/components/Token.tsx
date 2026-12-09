const OUTER = "M12 1.2l9.4 5.4v10.8L12 22.8l-9.4-5.4V6.6z";
const HOLE = "M12 6.6l-4.7 2.7v5.4l4.7 2.7 4.7-2.7V9.3z";

/** Shared gradients for every <Token/>; render once near the app root. */
export function TokenDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <linearGradient id="tokG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF0A8" /><stop offset=".45" stopColor="#F5B800" /><stop offset="1" stopColor="#B87800" />
        </linearGradient>
        <linearGradient id="tokI" x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFE585" /><stop offset="1" stopColor="#C98A00" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** A beveled gold Robux-style token. */
export function Token({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden focusable="false">
      <path d={OUTER} fill="url(#tokG)" />
      <path d={OUTER} fill="none" stroke="#7a4d00" strokeOpacity=".35" strokeWidth=".5" />
      <path d={HOLE} fill="url(#tokI)" stroke="#7a4d00" strokeOpacity=".5" strokeWidth=".4" />
      <path d="M12 1.2l9.4 5.4L12 12 2.6 6.6z" fill="#fff" fillOpacity=".28" />
      <path d="M7.3 9.3 12 6.6l4.7 2.7L12 12z" fill="#fff" fillOpacity=".25" />
    </svg>
  );
}
