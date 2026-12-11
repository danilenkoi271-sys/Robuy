import { useEffect, useState } from "react";

export type CoinId = "BTC" | "SOL" | "ETH" | "USDC" | "USDT";

export interface Coin { id: CoinId; name: string; network: string; address: string; gecko: string; decimals: number }

export const COINS: Coin[] = [
  { id: "SOL", name: "Solana", network: "Solana", address: "2CbnFkBt6HyUwBQg3NxWsffaQUkxvuPmDRBGwBrnCWbF", gecko: "solana", decimals: 4 },
  { id: "BTC", name: "Bitcoin", network: "Bitcoin", address: "bc1qyfydx0h5xv5paha4jgtu92hlf8z8m7km6ewuqc", gecko: "bitcoin", decimals: 8 },
  { id: "ETH", name: "Ethereum", network: "Ethereum", address: "0x7D90E8fb97A771f9a4E449e0cC1d679f85113aE7", gecko: "ethereum", decimals: 6 },
  { id: "USDC", name: "USDC", network: "Solana", address: "2CbnFkBt6HyUwBQg3NxWsffaQUkxvuPmDRBGwBrnCWbF", gecko: "usd-coin", decimals: 2 },
  { id: "USDT", name: "USDT", network: "Ethereum (ERC-20)", address: "0x7D90E8fb97A771f9a4E449e0cC1d679f85113aE7", gecko: "tether", decimals: 2 },
];
export const getCoin = (id: string | null | undefined) => COINS.find((c) => c.id === id);

/** Live EUR price of each coin (CoinGecko public API). null while loading or if unreachable. */
export function useCoinPrices() {
  const [prices, setPrices] = useState<Record<string, number> | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    const ids = COINS.map((c) => c.gecko).join(",");
    fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=eur`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => { if (live) setPrices(Object.fromEntries(COINS.map((c) => [c.id, Number(j[c.gecko]?.eur)]))); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);
  return { prices, failed };
}

/** Amount of `coin` to send for `eur`, rounded UP so the customer never underpays. */
export function coinAmount(coin: Coin, eur: number, price: number | undefined) {
  if (!price || !Number.isFinite(price) || price <= 0) return null;
  const f = 10 ** coin.decimals;
  return (Math.ceil((eur / price) * f - 1e-9) / f).toFixed(coin.decimals);
}
