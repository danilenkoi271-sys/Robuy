import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { METHODS, eur, getMethod, num, quote, useRates } from "@/lib/pricing";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import type { RobloxUser } from "@/lib/roblox";
import { COINS, coinAmount, getCoin, useCoinPrices, type CoinId } from "@/lib/crypto";
import { RobloxField } from "@/components/RobloxField";
import { ChatBox, Thread, type Msg } from "@/components/Thread";
import { Check, Coin } from "@/components/Icons";
import { Lines } from "@/lib/motion";

const field = "mt-2 w-full rounded-2xl border border-line bg-night px-4 py-3 text-base outline-none transition-colors focus:border-blurple";

interface Placed {
  id: string; method: string; amount: number; total_eur: number; balance_used: number; amount_due: number;
  crypto: CoinId | null; payment_method: string; status: string;
}

function Tile({ children, tone = "blue" }: { children: ReactNode; tone?: "blue" | "gold" }) {
  return <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tone === "gold" ? "bg-gold/10 text-gold" : "bg-blurple/15 text-blurple"}`}>{children}</span>;
}

/** Address + exact amount for a chosen coin. */
function CryptoPanel({ coinId, due }: { coinId: CoinId; due: number }) {
  const { prices, failed } = useCoinPrices();
  const coin = getCoin(coinId)!;
  const [copied, setCopied] = useState("");
  const amt = coinAmount(coin, due, prices?.[coin.id]);
  const copy = (v: string, k: string) => { navigator.clipboard?.writeText(v); setCopied(k); setTimeout(() => setCopied(""), 1400); };
  return (
    <div className="mt-5 rounded-2xl border border-blurple/40 bg-blurple/[0.06] p-5">
      <div className="label">Send exactly</div>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
        <span className="text-3xl font-semibold tabular-nums">{amt ? `${amt} ${coin.id}` : failed ? "Quote unavailable" : "Getting quote…"}</span>
        <span className="text-mute">≈ {eur(due)}</span>
        {amt && <button type="button" onClick={() => copy(amt, "amt")} className="text-sm text-blurple">{copied === "amt" ? "Copied" : "Copy amount"}</button>}
      </div>
      {failed && <p className="mt-1 text-sm text-mute">Couldn't load the live price. Send the euro value in {coin.id} at the current rate, or message us after ordering.</p>}
      <div className="label mt-5">To this {coin.network} address</div>
      <div className="mt-1 flex items-start gap-3">
        <code className="min-w-0 flex-1 break-all rounded-xl bg-night px-3 py-2.5 font-mono text-sm">{coin.address}</code>
        <button type="button" onClick={() => copy(coin.address, "addr")} className="btn btn-line !px-4 !py-2.5 text-sm">{copied === "addr" ? "Copied" : "Copy"}</button>
      </div>
      <p className="mt-4 text-sm font-medium text-brick">Only send the exact amount. Any less will not be accepted.</p>
      <p className="mt-1 text-sm text-mute">Use the {coin.network} network only{coin.id === "USDC" ? " (USDC on Solana)" : coin.id === "USDT" ? " (USDT on Ethereum)" : ""}. The quote is live, so send soon after ordering.</p>
    </div>
  );
}

export default function Order() {
  useRates();
  const { method } = useParams();
  const [sp] = useSearchParams();
  const { user, loading } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);
  const [id, setId] = useState(getMethod(method).id);
  const [amount, setAmount] = useState(sp.get("amount") || "1000");
  const [username, setUsername] = useState("");
  const [rbx, setRbx] = useState<RobloxUser | null>(null);
  const [gamepass, setGamepass] = useState("");
  const [game, setGame] = useState("");
  const [gpName, setGpName] = useState("");
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState(false);

  const [balance, setBalance] = useState(0);
  const [balInput, setBalInput] = useState("");
  const [applied, setApplied] = useState(0);
  const [pay, setPay] = useState<"cash" | CoinId>("cash");

  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<Placed | null>(null);

  useEffect(() => {
    const saved = user?.user_metadata?.roblox_username as string | undefined;
    if (saved) setUsername((u) => u || saved);
  }, [user]);
  useEffect(() => {
    if (!supabase || !user) return;
    supabase.from("profiles").select("balance_eur").eq("id", user.id).maybeSingle()
      .then(({ data }) => setBalance(Number(data?.balance_eur ?? 0)));
  }, [user]);

  const m = getMethod(id);
  const q = quote(m, Number(amount));
  const total = Math.round(q.total * 100) / 100;
  const used = Math.min(applied, balance, total);
  const due = Math.round((total - used) * 100) / 100;

  const detailsOk = useMemo(() => {
    if (!rbx || q.amount <= 0) return false;
    if (m.id === "bt" || m.id === "at") return gamepass.trim().length > 3;
    if (m.id === "ingame") return game.trim().length > 0 && gpName.trim().length > 0;
    return true;
  }, [rbx, q.amount, m.id, gamepass, game, gpName]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  function applyBalance() {
    const v = Math.max(0, Math.round(Number(balInput.replace(",", ".")) * 100) / 100);
    setApplied(Math.min(v, balance, total));
    setBalInput("");
  }

  async function place(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !rbx) return;
    setBusy(true); setMsg("");
    const details: Record<string, string> = {};
    if (m.id === "bt" || m.id === "at") details.gamepass = gamepass.trim();
    if (m.id === "ingame") { details.game = game.trim(); details.gamepass_name = gpName.trim(); }
    if (notes.trim()) details.notes = notes.trim();
    const { data, error } = await supabase.rpc("place_order", {
      p_method: m.id, p_amount: q.amount, p_username: rbx.name, p_details: details,
      p_payment: due > 0 ? (pay === "cash" ? "cash" : "crypto") : "balance",
      p_crypto: due > 0 && pay !== "cash" ? pay : null, p_use_balance: used, p_terms: terms,
    });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setPlaced(data as Placed);
  }

  /* ---------- 3. Confirmation ---------- */
  if (placed) {
    const coin = getCoin(placed.crypto);
    return (
      <section className="wrap pt-40 pb-32">
        <Lines as="h1" onLoad className="display text-6xl md:text-8xl" lines={["Order", <em key="o">placed.</em>]} />
        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-6">
            <div className="card p-6">
              <div className="label">Order #{placed.id.slice(0, 8)}</div>
              <div className="mt-2 text-2xl font-semibold">{getMethod(placed.method).name} · {num(placed.amount)} R$</div>
              {placed.amount_due > 0 ? (
                <>
                  <p className="mt-3 text-mute">Waiting for your payment of <b className="text-snow">{eur(placed.amount_due)}</b>. We start as soon as it's received and verified.</p>
                  {coin ? <CryptoPanel coinId={coin.id} due={placed.amount_due} /> :
                    <p className="mt-4 rounded-2xl bg-night p-4 text-sm text-mute">Cash: bring the exact remaining amount. The seller confirms receipt before your order is marked paid. Message us below to arrange the handover.</p>}
                </>
              ) : <p className="mt-3 text-mute">Paid in full with your RoBuy balance. Your order is now processing.</p>}
            </div>
            <ChatBox title="Message the team about this order" hint="Click to open the chat. An admin will reply here." defaultOpen>
              <Thread me="user" placeholder="Send a TXID, ask a question…"
                load={async () => ((await supabase!.from("order_messages").select("*").eq("order_id", placed.id).order("created_at")).data ?? []) as Msg[]}
                send={async (body) => { const { error } = await supabase!.from("order_messages").insert({ order_id: placed.id, sender: "user", body }); if (error) throw error; }} />
            </ChatBox>
          </div>
          <aside className="card h-fit p-6 text-sm space-y-3">
            <div className="flex justify-between"><span className="text-mute">Order total</span><span>{eur(placed.total_eur)}</span></div>
            <div className="flex justify-between"><span className="text-mute">Balance used</span><span className="text-ok">{eur(placed.balance_used)}</span></div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold"><span>To pay</span><span>{eur(placed.amount_due)}</span></div>
            <Link to="/dashboard" className="btn btn-line mt-3 w-full">Go to my orders</Link>
          </aside>
        </div>
      </section>
    );
  }

  /* ---------- 1 & 2 ---------- */
  return (
    <section className="wrap pt-40 pb-32">
      <Lines as="h1" onLoad className="display text-6xl md:text-8xl" lines={[step === 1 ? "Your" : "Choose how to", <em key="o">{step === 1 ? "details." : "pay."}</em>]} />
      <div className="mt-8 flex items-center gap-3 text-sm">
        {["Details", "Payment"].map((s, i) => (
          <span key={s} className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 ${step === i + 1 ? "border-blurple bg-blurple/15" : "border-line text-mute"}`}>
            <b className="font-mono text-xs">{i + 1}</b>{s}
          </span>
        ))}
      </div>

      <form onSubmit={step === 1 ? (e) => { e.preventDefault(); if (detailsOk && terms) setStep(2); } : place} className="mt-12 grid gap-8 lg:grid-cols-[1fr_24rem]">
        {step === 1 ? (
          <div className="card space-y-7 p-7">
            <fieldset>
              <legend className="label mb-3">Delivery method</legend>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                {METHODS.map((x) => (
                  <button type="button" key={x.id} onClick={() => setId(x.id)} aria-pressed={id === x.id}
                    className={`rounded-2xl border py-3 text-sm font-semibold ${id === x.id ? "border-blurple bg-blurple text-white" : "border-line hover:bg-panel2"}`}>{x.code}</button>
                ))}
              </div>
              <p className="mt-3 text-sm text-mute">{m.blurb}</p>
            </fieldset>
            <RobloxField value={username} onChange={setUsername} onVerified={setRbx} />
            <label className="block"><span className="label">Robux amount</span>
              <input required inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className={field} /></label>

            {(m.id === "bt" || m.id === "at") && (
              <label className="block"><span className="label">Gamepass link</span>
                <input required value={gamepass} onChange={(e) => setGamepass(e.target.value)} placeholder="https://www.roblox.com/game-pass/…" className={field} /></label>
            )}
            {m.id === "ingame" && (
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block"><span className="label">Game</span>
                  <input required value={game} onChange={(e) => setGame(e.target.value)} placeholder="Which game?" className={field} /></label>
                <label className="block"><span className="label">Gamepass name</span>
                  <input required value={gpName} onChange={(e) => setGpName(e.target.value)} placeholder="Name of the gamepass" className={field} /></label>
              </div>
            )}
            {m.id === "plus" && <p className="rounded-2xl bg-night p-4 text-sm text-mute">Roblox Plus only needs your username. No gamepass link required.</p>}

            <label className="block"><span className="label">Notes (optional)</span>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything we should know about this order" className={field} /></label>

            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-1 h-4 w-4 accent-[#6C79FF]" />
              <span>I have read and agree to the <Link to="/terms" target="_blank" className="underline">Terms &amp; Conditions</Link>.</span>
            </label>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Balance */}
            <div className="card p-6">
              <div className="flex items-center gap-4">
                <Tile><Coin className="h-6 w-6" /></Tile>
                <div className="flex-1"><div className="text-lg font-semibold">Use your RoBuy balance</div><div className="text-sm text-mute">Available: {eur(balance)}</div></div>
                <span className="text-sm text-mute">Optional</span>
              </div>
              <div className="mt-5 flex gap-3">
                <div className="flex flex-1 items-center rounded-2xl border border-line bg-night px-4">
                  <span className="text-mute">€</span>
                  <input inputMode="decimal" value={balInput} onChange={(e) => setBalInput(e.target.value.replace(/[^\d.,]/g, ""))} placeholder="0"
                    className="w-full bg-transparent px-3 py-3.5 text-lg outline-none" />
                </div>
                <button type="button" disabled={balance <= 0 || !balInput} onClick={applyBalance} className="btn btn-line disabled:opacity-40">Apply balance</button>
                {used > 0 && <button type="button" onClick={() => setApplied(0)} className="btn btn-line">Remove</button>}
              </div>
              <p className="mt-3 text-xs text-mute">Use the full amount or only part of it. It's deducted once, when you place the order.</p>
            </div>

            {due === 0 ? (
              <div className="card flex items-center gap-4 p-6"><Tile><Check /></Tile>
                <div><div className="text-lg font-semibold">Covered by your balance</div><div className="text-sm text-mute">Nothing left to pay. Place the order to start it.</div></div></div>
            ) : (
              <>
                {/* Cash */}
                <div className={`card p-6 ${pay === "cash" ? "!border-blurple/60" : ""}`}>
                  <div className="flex items-start gap-4">
                    <Tile tone="gold">
                      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="6" width="18" height="12" rx="2.5" /><circle cx="12" cy="12" r="2.5" /></svg>
                    </Tile>
                    <div>
                      <div className="flex items-center gap-2 text-lg font-semibold">Cash payment <span className="rounded-full bg-blurple/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blurple">Primary</span></div>
                      <p className="mt-1 text-sm text-mute">Bring the exact remaining amount. The seller confirms receipt before your order is marked paid.</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setPay("cash")} className={`mt-5 w-full rounded-full py-3.5 font-semibold ${pay === "cash" ? "bg-blurple text-white" : "border border-line hover:bg-panel2"}`}>
                    {pay === "cash" ? `Cash selected · ${eur(due)}` : `Choose cash · ${eur(due)}`}
                  </button>
                </div>

                {/* Crypto */}
                <div className={`card p-6 ${pay !== "cash" ? "!border-blurple/60" : ""}`}>
                  <div className="flex items-center gap-4">
                    <Tile>
                      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="8.5" /><path d="M9.5 9.5h4a1.8 1.8 0 010 3.6h-4m0-3.6v7.2m0-3.6h4.3a1.8 1.8 0 010 3.6H9.5M11 7.5v2M13 7.5v2M11 15.5v2M13 15.5v2" strokeLinecap="round" /></svg>
                    </Tile>
                    <div><div className="text-lg font-semibold">Cryptocurrency</div><div className="text-sm text-mute">Live EUR quote · Manual administrator verification</div></div>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {COINS.map((c) => (
                      <button type="button" key={c.id} onClick={() => setPay(c.id)} aria-pressed={pay === c.id}
                        className={`rounded-2xl border p-3.5 text-left ${pay === c.id ? "border-blurple bg-blurple/15" : "border-line hover:bg-panel2"}`}>
                        <div className="font-semibold">{c.id}</div><div className="text-xs text-mute">{c.name}{c.id === "USDC" ? " (SOL)" : c.id === "USDT" ? " (ETH)" : ""}</div>
                      </button>
                    ))}
                  </div>
                  {pay !== "cash" && <CryptoPanel coinId={pay} due={due} />}
                </div>
              </>
            )}
          </div>
        )}

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card space-y-3 p-6 text-sm">
            <div className="label !text-blurple">{step === 1 ? "Order summary" : "Payment summary"}</div>
            <div className="flex justify-between"><span className="text-mute">Method</span><span>{m.name}</span></div>
            <div className="flex justify-between"><span className="text-mute">Rate</span><span>{eur(m.rate)} / 1,000 R$</span></div>
            <div className="flex justify-between"><span className="text-mute">You receive</span><span>{num(q.receive)} R$</span></div>
            <div className="flex justify-between border-t border-line pt-3"><span className="text-mute">Order total</span><span className="font-semibold">{eur(total)}</span></div>
            {step === 2 && <>
              <div className="flex justify-between"><span className="text-mute">Wallet used</span><span className="text-ok">{eur(used)}</span></div>
              <div className="flex items-end justify-between border-t border-line pt-3"><span className="text-mute">Remaining</span><span className="text-3xl font-semibold text-blurple">{eur(due)}</span></div>
              <p className="rounded-2xl bg-night p-3 text-xs text-mute">Orders are processed only after payment is received and verified. A screenshot or TXID alone is not confirmation.</p>
            </>}
            {msg && <p className="text-brick">{msg}</p>}
            {step === 1 ? (
              <button disabled={!detailsOk || !terms} className="btn btn-ink w-full disabled:opacity-40">Continue to payment</button>
            ) : (
              <>
                <button disabled={busy} className="btn btn-ink w-full disabled:opacity-40">{busy ? "Placing…" : due > 0 ? `Place order · pay ${eur(due)}` : "Place order"}</button>
                <button type="button" onClick={() => setStep(1)} className="w-full text-center text-mute underline">Back to details</button>
              </>
            )}
            {step === 1 && !terms && detailsOk && <p className="text-xs text-mute">Tick the Terms &amp; Conditions to continue.</p>}
          </div>
        </aside>
      </form>
    </section>
  );
}
