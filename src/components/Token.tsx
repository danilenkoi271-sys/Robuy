const RING = "M44.00 8.10A12 12 0 0 1 56.00 8.10L83.29 23.85A12 12 0 0 1 89.29 34.25L89.29 65.75A12 12 0 0 1 83.29 76.15L56.00 91.90A12 12 0 0 1 44.00 91.90L16.71 76.15A12 12 0 0 1 10.71 65.75L10.71 34.25A12 12 0 0 1 16.71 23.85ZM47.50 14.33A5 5 0 0 1 52.50 14.33L79.64 30.00A5 5 0 0 1 82.14 34.33L82.14 65.67A5 5 0 0 1 79.64 70.00L52.50 85.67A5 5 0 0 1 47.50 85.67L20.36 70.00A5 5 0 0 1 17.86 65.67L17.86 34.33A5 5 0 0 1 20.36 30.00Z";
const FACE = "M46.50 21.50A7 7 0 0 1 53.50 21.50L72.93 32.72A7 7 0 0 1 76.43 38.78L76.43 61.22A7 7 0 0 1 72.93 67.28L53.50 78.50A7 7 0 0 1 46.50 78.50L27.07 67.28A7 7 0 0 1 23.57 61.22L23.57 38.78A7 7 0 0 1 27.07 32.72ZM40.36 40.36H59.64V59.64H40.36Z";

/** Shared gradients for every <Token/>; render once near the app root. */
export function TokenDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <linearGradient id="tokR" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2DDA3" /><stop offset=".2" stopColor="#CBB577" /><stop offset=".5" stopColor="#BDA96F" />
          <stop offset=".8" stopColor="#C6AE72" /><stop offset="1" stopColor="#F3D09E" />
        </linearGradient>
        <linearGradient id="tokF" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D8C990" /><stop offset=".5" stopColor="#C6B176" />
          <stop offset=".66" stopColor="#B49B5E" /><stop offset=".68" stopColor="#C9B27A" /><stop offset="1" stopColor="#BCA46B" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** The Robux mark: hexagon outline, gap, solid hexagon with a square cut-out. Muted gold, flat. */
export function Token({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="5 5 90 90" className={className} style={style} aria-hidden focusable="false">
      <path d={RING} fill="url(#tokR)" fillRule="evenodd" />
      <path d={FACE} fill="url(#tokF)" fillRule="evenodd" />
    </svg>
  );
}
