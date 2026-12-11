import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

export interface Msg { id: string; sender: "user" | "admin"; body: string; created_at: string }

/** A simple polling chat. `me` decides which side is "mine". */
export function Thread({ me, load, send, placeholder = "Write a message…", disabled = false, poll = 6000, className = "" }: {
  me: "user" | "admin"; load: () => Promise<Msg[]>; send: (body: string) => Promise<void>;
  placeholder?: string; disabled?: boolean; poll?: number; className?: string;
}) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const count = useRef(0);

  const refresh = useCallback(() => load().then(setMsgs).catch(() => {}), [load]);
  useEffect(() => { refresh(); const t = setInterval(refresh, poll); return () => clearInterval(t); }, [refresh, poll]);
  useEffect(() => {
    if (msgs.length !== count.current && box.current) box.current.scrollTop = box.current.scrollHeight;
    count.current = msgs.length;
  }, [msgs]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true); setErr("");
    try { await send(body); setText(""); await refresh(); } catch { setErr("Couldn't send. Try again."); }
    setBusy(false);
  }

  return (
    <div className={className}>
      <div ref={box} className="max-h-72 min-h-[7rem] space-y-2 overflow-y-auto rounded-2xl border border-line bg-night p-4">
        {msgs.length === 0 && <p className="text-sm text-mute">No messages yet.</p>}
        {msgs.map((m) => (
          <div key={m.id} className={`flex ${m.sender === me ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${m.sender === me ? "bg-blurple text-white" : "bg-panel2 text-snow"}`}>
              {m.sender !== me && <div className="mb-0.5 text-[11px] font-medium uppercase tracking-wider text-mute">{m.sender === "admin" ? "RoBuy team" : "Customer"}</div>}
              <div className="whitespace-pre-wrap break-words">{m.body}</div>
              <div className="mt-1 text-[10px] opacity-60">{new Date(m.created_at).toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>
      {disabled ? <p className="mt-3 text-sm text-mute">This conversation is closed.</p> : (
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} maxLength={2000}
            className="min-w-0 flex-1 rounded-full border border-line bg-night px-5 py-3 outline-none focus:border-blurple" />
          <button disabled={busy || !text.trim()} className="btn btn-ink disabled:opacity-50">Send</button>
        </form>
      )}
      {err && <p className="mt-2 text-sm text-brick">{err}</p>}
    </div>
  );
}

/** Collapsible wrapper: click the bar to open the chat. */
export function ChatBox({ title, hint, children, defaultOpen = false }: { title: string; hint?: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card overflow-hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left">
        <span>
          <span className="block font-semibold">{title}</span>
          {hint && <span className="block text-sm text-mute">{hint}</span>}
        </span>
        <span className={`text-xl text-mute transition-transform ${open ? "rotate-45" : ""}`}>+</span>
      </button>
      {open && <div className="border-t border-line p-6">{children}</div>}
    </div>
  );
}
