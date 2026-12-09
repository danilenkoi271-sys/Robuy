export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden>
        <rect width="64" height="64" fill={light ? "#EFEAE0" : "#161512"} />
        <path d="M18 46V18h15a9 9 0 0 1 2 17.8L46 46h-8l-8-9h-4v9z M26 24v8h7a4 4 0 0 0 0-8z" fill={light ? "#161512" : "#EFEAE0"} fillRule="evenodd" />
        <rect x="44" y="14" width="6" height="6" fill="#D9431F" />
      </svg>
      <span className="font-display text-[26px] leading-none tracking-tight">RoBuy</span>
    </span>
  );
}
