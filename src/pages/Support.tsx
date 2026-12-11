import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { Thread, type Msg } from "@/components/Thread";
import { Lines, Reveal } from "@/lib/motion";

interface Ticket { id: string; subject: string; category: string; status: "open" | "closed"; created_at: string; updated_at: string }
const CATS = [["payment", "Payment"], ["delivery", "Delivery"], ["account", "Account"], ["other", "Something else"]];
const field = "mt-2 w-full rounded-2xl border border-line bg-night px-4 py-3 outline-none transition-colors focus:border-blurple";

export default function Support() {
  const { user, loading } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [cat, setCat] = useState("other");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const refresh = useCallback(async () => {
    if (!supabase || !user) return;
    const { data } = await supabase.from("tickets").select("*").order("updated_at", { ascending: false });
    setTickets((data as Ticket[]) ?? []);
  }, [user]);
  useEffect(() => { refresh(); }, [refresh]);

  if (loading) return null;

  async function create(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !user) return;
    setBusy(true); setErr("");
    const { data, error } = await supabase.from("tickets").insert({ user_id: user.id, subject: subject.trim(), category: cat }).select().single();
    if (error || !data) { setErr(error?.message ?? "Couldn't open the ticket."); setBusy(false); return; }
    const m = await supabase.from("ticket_messages").insert({ ticket_id: data.id, sender: "user", body: body.trim() });
    setBusy(false);
    if (m.error) { setErr(m.error.message); return; }
    setSubject(""); setBody(""); setOpen(data.id); refresh();
  }

  return (
    <section className="wrap pt-40 pb-32">
      <Reveal className="label mb-5">Support</Reveal>
      <Lines as="h1" onLoad className="display text-6xl md:text-8xl" lines={["How can we", <em key="h">help?</em>]} />
      <p className="mt-6 max-w-xl text-lg text-mute">Open a ticket for anything that isn't about a specific order. For an order, use the chat on that order instead, so we can see it straight away.</p>

      {!user ? (
        <div className="card mt-12 max-w-xl p-8">
          <p className="text-mute">Sign in to open a ticket and see replies.</p>
          <Link to="/auth" className="btn btn-ink mt-5">Sign in</Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-8 lg:grid-cols-[24rem_1fr]">
          <form onSubmit={create} className="card h-fit space-y-5 p-6">
            <h2 className="text-xl font-semibold">New ticket</h2>
            <label className="block"><span className="label">Topic</span>
              <select value={cat} onChange={(e) => setCat(e.target.value)} className={field}>{CATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            <label className="block"><span className="label">Subject</span>
              <input required minLength={3} maxLength={120} value={subject} onChange={(e) => setSubject(e.target.value)} className={field} /></label>
            <label className="block"><span className="label">What's going on?</span>
              <textarea required rows={5} maxLength={4000} value={body} onChange={(e) => setBody(e.target.value)} className={field} /></label>
            {err && <p className="text-sm text-brick">{err}</p>}
            <button disabled={busy || subject.trim().length < 3 || !body.trim()} className="btn btn-ink w-full disabled:opacity-50">{busy ? "Opening…" : "Open ticket"}</button>
          </form>

          <div>
            <h2 className="mb-4 text-xl font-semibold">Your tickets</h2>
            {tickets.length === 0 && <p className="text-mute">No tickets yet.</p>}
            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="card overflow-hidden">
                  <button onClick={() => setOpen(open === t.id ? null : t.id)} className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left">
                    <span><span className="block font-semibold">{t.subject}</span>
                      <span className="text-sm text-mute">#{t.id.slice(0, 8)} · {new Date(t.created_at).toLocaleDateString()}</span></span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${t.status === "open" ? "bg-ok/15 text-ok" : "bg-line text-mute"}`}>{t.status === "open" ? "Open" : "Closed"}</span>
                  </button>
                  {open === t.id && (
                    <div className="border-t border-line p-6">
                      <Thread me="user" disabled={t.status === "closed"} placeholder="Reply…"
                        load={async () => ((await supabase!.from("ticket_messages").select("*").eq("ticket_id", t.id).order("created_at")).data ?? []) as Msg[]}
                        send={async (b) => { const { error } = await supabase!.from("ticket_messages").insert({ ticket_id: t.id, sender: "user", body: b }); if (error) throw error; }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
