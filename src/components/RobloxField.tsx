import { useEffect, useRef, useState } from "react";
import { ROBLOX_FORMAT, verifyRoblox, type RobloxResult, type RobloxUser } from "@/lib/roblox";
import { Check } from "./Icons";

/** Username input that checks the account against Roblox as you type. */
export function RobloxField({ value, onChange, onVerified }: {
  value: string; onChange: (v: string) => void; onVerified: (u: RobloxUser | null) => void;
}) {
  const [state, setState] = useState<"idle" | "checking" | RobloxResult>("idle");
  const seq = useRef(0);

  useEffect(() => {
    onVerified(null);
    const name = value.trim();
    if (!name) { setState("idle"); return; }
    if (!ROBLOX_FORMAT.test(name)) { setState({ status: "invalid", reason: "format" }); return; }
    setState("checking");
    const id = ++seq.current;
    const t = setTimeout(async () => {
      const r = await verifyRoblox(name);
      if (id !== seq.current) return;
      setState(r);
      onVerified(r.status === "valid" ? r.user : null);
    }, 550);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const ok = typeof state === "object" && state.status === "valid";
  const bad = typeof state === "object" && state.status === "invalid";
  const err = typeof state === "object" && state.status === "error";

  return (
    <div>
      <label htmlFor="rbx" className="label">Roblox username</label>
      <div className={`mt-2 flex items-center gap-3 rounded-2xl border bg-night px-4 transition-colors ${ok ? "border-ok/60" : bad ? "border-brick/60" : "border-line focus-within:border-blurple"}`}>
        <input id="rbx" required autoComplete="off" spellCheck={false} value={value} placeholder="e.g. builderman"
          onChange={(e) => onChange(e.target.value.replace(/\s/g, ""))}
          className="w-full bg-transparent py-3.5 text-lg outline-none placeholder:text-mute/60" aria-describedby="rbx-msg" />
        <span className="grid h-6 w-6 shrink-0 place-items-center">
          {state === "checking" && <i className="h-4 w-4 animate-spin rounded-full border-2 border-mute/40 border-t-blurple" />}
          {ok && <span className="grid h-6 w-6 place-items-center rounded-full bg-ok text-night"><Check /></span>}
        </span>
      </div>
      <div id="rbx-msg" aria-live="polite" className="mt-2 min-h-[2.5rem] text-sm">
        {ok && (
          <div className="flex items-center gap-3 rounded-xl border border-ok/30 bg-ok/10 p-2 pr-4">
            {state.user.avatarUrl
              ? <img src={state.user.avatarUrl} alt="" className="h-10 w-10 rounded-lg bg-panel2" />
              : <span className="h-10 w-10 rounded-lg bg-panel2" />}
            <div className="leading-tight"><div className="font-semibold">{state.user.displayName}</div>
              <div className="text-mute">@{state.user.name} · verified on Roblox</div></div>
          </div>
        )}
        {bad && <span className="text-brick">{state.reason === "format" ? "Usernames are 3–20 characters: letters, numbers and at most one underscore." : "No Roblox account with that username."}</span>}
        {err && <span className="text-gold">{state.reason === "no_backend" ? "Roblox check unavailable until the backend is connected." : "Couldn't reach Roblox just now. Try again in a moment."}</span>}
        {state === "idle" && <span className="text-mute">We check this against Roblox so your Robux go to the right account.</span>}
      </div>
    </div>
  );
}
