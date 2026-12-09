export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden>
        <g transform="rotate(-8 20 20)">
          <rect x="5" y="9" width="30" height="26" rx="5" fill="#5865F2" />
          <rect x="5" y="30" width="30" height="5" rx="2.5" fill="#4752C4" />
          <circle cx="14" cy="8" r="3.6" fill="#7480ff" /><circle cx="26" cy="8" r="3.6" fill="#7480ff" />
          <path d="M14 29V15h7a4.6 4.6 0 0 1 1 9.1L27 29h-3.7l-4-4.4H17.4V29zM17.4 18v4h3.3a2 2 0 0 0 0-4z" fill="#fff" fillRule="evenodd" />
        </g>
      </svg>
      <span className="font-display text-[24px] font-black leading-none tracking-tight">RoBuy</span>
    </span>
  );
}
