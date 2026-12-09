import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Logo } from "./Logo";
import { Hash } from "./Icons";

const links = [
  { label: "buy-robux", to: "/#methods" },
  { label: "how-it-works", to: "/#how" },
  { label: "faq", to: "/faq" },
];

export function Nav() {
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const loc = useLocation();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 24);
      setHidden(y > last && y > 300 && !open);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);
  useEffect(() => setOpen(false), [loc.pathname, loc.hash]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${hidden ? "-translate-y-full" : ""} ${solid || open ? "bg-night/95 border-b border-line" : "border-b border-transparent"}`}>
      <div className="wrap flex h-[68px] items-center justify-between">
        <Link to="/" aria-label="RoBuy home"><Logo /></Link>
        <nav className="hidden md:flex items-center gap-1 rounded-xl bg-panel p-1.5">
          {links.map((l) => (
            <Link key={l.label} to={l.to} className="group flex items-center gap-1 rounded-lg px-4 py-2 font-display text-[14px] font-bold text-mute transition-colors hover:bg-line hover:text-snow">
              <Hash className="text-mute transition-transform group-hover:rotate-12 group-hover:text-snow" />{l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link to={user ? "/dashboard" : "/auth"} className="btn btn-ink !py-2.5 !px-5">{user ? "Dashboard" : "Sign in"}</Link>
          <button className="md:hidden p-2 -mr-2" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span className="block h-0.5 w-6 rounded bg-snow mb-[7px] transition-transform" style={{ transform: open ? "translateY(4px) rotate(45deg)" : "none" }} />
            <span className="block h-0.5 w-6 rounded bg-snow transition-transform" style={{ transform: open ? "translateY(-4px) rotate(-45deg)" : "none" }} />
          </button>
        </div>
      </div>
      {open && (
        <nav className="md:hidden wrap pb-6 flex flex-col gap-2">
          {links.map((l) => <Link key={l.label} to={l.to} className="flex items-center gap-1 rounded-lg bg-panel px-4 py-3 font-display font-bold"><Hash className="text-mute" />{l.label}</Link>)}
        </nav>
      )}
    </header>
  );
}
