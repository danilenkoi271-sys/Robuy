import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase, supabaseReady } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import type { RobloxUser } from "@/lib/roblox";
import { Lines, Reveal } from "@/lib/motion";
import { RobloxField } from "@/components/RobloxField";

export default function Auth() {
  const [mode, setMode] = useState<"in" | "up">("up");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rbxName, setRbxName] = useState("");
  const [rbx, setRbx] = useState<RobloxUser | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const { user, banned } = useAuth();
  const nav = useNavigate();

  if (user) return <Navigate to="/dashboard" replace />;
  const canSubmit = supabaseReady && !busy && (mode === "in" || rbx !== null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !canSubmit) return;
    setBusy(true); setMsg("");
    const { error } = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { roblox_username: rbx!.name, roblox_id: rbx!.id, roblox_display_name: rbx!.displayName },
          },
        });
    setBusy(false);
    if (error) setMsg(error.message);
    else if (mode === "up") setMsg("Check your email to confirm your account.");
    else nav("/dashboard");
  }

  const input = "mt-2 w-full rounded-2xl border border-line bg-night px-4 py-3.5 text-lg outline-none transition-colors focus:border-blurple";
  return (
    <section className="wrap relative grid gap-16 pb-32 pt-40 md:grid-cols-2">
      <div>
        <Reveal className="eyebrow mb-5">{mode === "up" ? "Create account" : "Sign in"}</Reveal>
        <Lines as="h1" onLoad className="display text-[clamp(44px,6vw,84px)]"
          lines={mode === "in" ? ["Welcome", <em key="b">back.</em>] : ["Join", <em key="a">RoBuy.</em>]} />
        <Reveal delay={0.4} className="mt-6 max-w-sm text-lg text-mute">
          <p>{mode === "up" ? "Your Roblox username is checked against Roblox when you sign up, so every order is delivered to a real account." : "Sign in to place orders and follow your private order timeline."}</p>
        </Reveal>
      </div>
      <form onSubmit={submit} className="spot card max-w-md space-y-5 p-7 md:justify-self-end">
        {!supabaseReady && (
          <p className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm text-gold">
            Sign-in isn't connected yet. Connect Supabase in Lovable (or set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY).
          </p>
        )}
        {mode === "up" && <RobloxField value={rbxName} onChange={setRbxName} onVerified={setRbx} />}
        <label className="block"><span className="label">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} /></label>
        <label className="block"><span className="label">Password</span>
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={input} /></label>
        {banned && <p role="alert" className="text-sm text-brick">Account banned: {banned}</p>}
        {msg && <p role="status" className="text-sm">{msg}</p>}
        <button disabled={!canSubmit} className="btn btn-ink w-full !py-4 disabled:cursor-not-allowed disabled:opacity-40">
          {mode === "in" ? "Sign in" : "Create account"}
        </button>
        <button type="button" className="text-sm text-mute underline underline-offset-4 hover:text-snow" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
          {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
        </button>
      </form>
    </section>
  );
}
