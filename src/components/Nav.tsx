import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Logo } from "./Logo";

const links = [
  { label: "Buy Robux", to: "/#methods" },
  { label: "How it works", to: "/#how" },
  { label: "FAQ", to: "/faq" },
  { label: "Support", to: "/support" },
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
      setSolid(y > 12);
      setHidden(y > last && y > 300 && !open);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);
  useEffect(() => setOpen(false), [loc.pathname, loc.hash]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${hidden ? "-translate-y-full" : ""} ${solid || open ? "border-b border-line bg-night/70 backdrop-blur-xl" : "border-b border-transparent"}`}>
      <div className="wrap flex h-[72px] items-center justify-between">
        <Link to="/" aria-label="RoBuy home"><Logo /></Link>
        <nav className="hidden items-center gap-9 text-[15px] font-medium md:flex">
          {links.map((l) => (
            <Link key={l.label} to={l.to} className="text-mute transition-colors hover:text-snow">{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link to={user ? "/dashboard" : "/auth"} className="btn btn-ink !px-5 !py-2.5">{user ? "Dashboard" : "Sign in"}</Link>
          <button className="-mr-2 p-2 md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span className="mb-[7px] block h-0.5 w-6 rounded bg-snow transition-transform" style={{ transform: open ? "translateY(4px) rotate(45deg)" : "none" }} />
            <span className="block h-0.5 w-6 rounded bg-snow transition-transform" style={{ transform: open ? "translateY(-4px) rotate(-45deg)" : "none" }} />
          </button>
        </div>
      </div>
      {open && (
        <nav className="wrap flex flex-col pb-6 md:hidden">
          {links.map((l) => <Link key={l.label} to={l.to} className="border-t border-line py-4 text-lg font-medium">{l.label}</Link>)}
        </nav>
      )}
    </header>
  );
}
