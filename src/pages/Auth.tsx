import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase, supabaseReady } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { Lines } from "@/lib/motion";

export default function Auth() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();
  const nav = useNavigate();

  if (user) return <Navigate to="/dashboard" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true); setMsg("");
    const { error } = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (error) setMsg(error.message);
    else if (mode === "up") setMsg("Check your email to confirm your account.");
    else nav("/dashboard");
  }

  return (
    <section className="wrap pt-40 pb-32 grid gap-16 md:grid-cols-2">
      <Lines as="h1" onLoad className="display text-6xl md:text-8xl"
        lines={mode === "in" ? ["Welcome", <em key="b">back.</em>] : ["Create", <em key="a">account.</em>]} />
      <form onSubmit={submit} className="max-w-md space-y-6 md:pt-6">
        {!supabaseReady && (
          <p className="border border-brick p-4 text-sm text-brick">
            Sign-in isn't connected yet. Connect Supabase in Lovable (or set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY).
          </p>
        )}
        <label className="block">
          <span className="label">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full border-b border-line bg-transparent py-2 text-xl outline-none focus:border-blurple" />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full border-b border-line bg-transparent py-2 text-xl outline-none focus:border-blurple" />
        </label>
        {msg && <p role="status" className="text-sm">{msg}</p>}
        <button disabled={busy || !supabaseReady} className="btn btn-ink w-full disabled:opacity-40">
          {mode === "in" ? "Sign in" : "Create account"}
        </button>
        <button type="button" className="text-sm underline underline-offset-4" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
          {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
        </button>
      </form>
    </section>
  );
}
