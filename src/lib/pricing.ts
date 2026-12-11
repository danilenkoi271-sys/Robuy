import { useSyncExternalStore } from "react";
import { supabase } from "./supabase";

export type MethodId = "bt" | "at" | "ingame" | "plus";

export interface Method {
  id: MethodId;
  no: string;
  name: string;
  code: string;
  blurb: string;
  /** EUR per 1,000 R$ */
  rate: number;
  /** Does Roblox's 30% marketplace tax reduce what the buyer receives? */
  taxed: boolean;
}

export const TAX = 0.3;

export const METHODS: Method[] = [
  { id: "bt", no: "01", name: "Before Tax", code: "B/T", rate: 5, taxed: true,
    blurb: "List a gamepass for your chosen amount. Roblox deducts its 30% marketplace tax." },
  { id: "at", no: "02", name: "After Tax", code: "A/T", rate: 6.5, taxed: false,
    blurb: "Choose the exact amount you want to receive; tax is accounted for in the rate." },
  { id: "ingame", no: "03", name: "In-Game", code: "IN-GAME", rate: 5, taxed: false,
    blurb: "A flexible delivery method coordinated directly inside your chosen Roblox game." },
  { id: "plus", no: "04", name: "Roblox Plus", code: "PLUS", rate: 8, taxed: false,
    blurb: "A premium delivery option with the full amount requested, 0 pending time, and no gamepass link required." },
];

export const getMethod = (id: string | undefined) => METHODS.find((m) => m.id === id) ?? METHODS[0];

export function quote(method: Method, amount: number) {
  const safe = Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0;
  const receive = method.taxed ? Math.floor(safe * (1 - TAX)) : safe;
  const total = (safe / 1000) * method.rate;
  return { amount: safe, receive, total };
}

export const eur = (n: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(n);
export const num = (n: number) => new Intl.NumberFormat("en-US").format(n);

/* ---- Live rates -----------------------------------------------------------
 * The defaults above are used until public.method_rates loads (and when Supabase isn't connected).
 * The admin panel edits that table; the server also recomputes every order total from it. */
let version = 0;
const subs = new Set<() => void>();
const bump = () => { version++; subs.forEach((f) => f()); };

export async function loadRates() {
  if (!supabase) return;
  const { data } = await supabase.from("method_rates").select("method, rate_eur");
  if (!data?.length) return;
  for (const r of data as { method: string; rate_eur: number }[]) {
    const m = METHODS.find((x) => x.id === r.method);
    if (m) m.rate = Number(r.rate_eur);
  }
  bump();
}

/** Re-renders the caller when live rates arrive. Returns a version number (usable as an effect dependency). */
export function useRates() {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => version);
}
