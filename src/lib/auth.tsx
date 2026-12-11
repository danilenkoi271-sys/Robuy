import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

interface Ctx { user: User | null; loading: boolean; banned: string | null; signOut: () => Promise<void> }
const AuthCtx = createContext<Ctx>({ user: null, loading: false, banned: null, signOut: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [banned, setBanned] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user ?? null); setLoading(false); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Banned accounts are signed straight back out (the server also blocks their orders).
  useEffect(() => {
    if (!supabase || !user) return;
    supabase.from("bans").select("reason").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (data) { setBanned(data.reason || "This account has been banned."); supabase!.auth.signOut(); }
    });
  }, [user]);

  return (
    <AuthCtx.Provider value={{ user, loading, banned, signOut: async () => { await supabase?.auth.signOut(); } }}>
      {children}
    </AuthCtx.Provider>
  );
}
export const useAuth = () => useContext(AuthCtx);
