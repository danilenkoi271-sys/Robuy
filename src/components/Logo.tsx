import { Coin } from "./Icons";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Coin className="h-7 w-7 text-blurple" />
      <span className={`text-[21px] font-semibold tracking-tight ${light ? "text-white" : "text-snow"}`}>RoBuy</span>
    </span>
  );
}
