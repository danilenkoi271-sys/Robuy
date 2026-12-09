import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Logo } from "./Logo";

const links = [
  { label: "Buy Robux", to: "/#methods" },
  { label: "How it works", to: "/#how" },
  { label: "FAQ", to: "/faq" },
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
      setHidden(y > last && y > 240 && !open);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => setOpen(false), [loc.pathname, loc.hash]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${hidden ? "-translate-y-full" : "translate-y-0"} ${solid || open ? "bg-paper/95 border-b border-rule" : "border-b border-transparent"}`}
    >
      <div className="wrap flex h-[68px] items-center justify-between">
        <Link to="/" aria-label="RoBuy home"><Logo /></Link>
        <nav className="hidden md:flex items-center gap-9 text-[15px]">
          {links.map((l) => (
            <Link key={l.label} to={l.to} className="relative py-1 after:absolute after:left-0 after:bottom-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-ink after:transition-transform after:duration-300 hover:after:scale-x-100">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link to={user ? "/dashboard" : "/auth"} className="btn btn-ink !py-2.5 !px-5">
            {user ? "Dashboard" : "Sign in"}
          </Link>
          <button
            className="md:hidden p-2 -mr-2" aria-label="Menu" aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="block w-6 h-px bg-ink mb-[7px] transition-transform" style={{ transform: open ? "translateY(4px) rotate(45deg)" : "none" }} />
            <span className="block w-6 h-px bg-ink transition-transform" style={{ transform: open ? "translateY(-4px) rotate(-45deg)" : "none" }} />
          </button>
        </div>
      </div>
      {open && (
        <nav className="md:hidden wrap pb-6 flex flex-col gap-4 text-2xl font-display">
          {links.map((l) => <Link key={l.label} to={l.to}>{l.label}</Link>)}
        </nav>
      )}
    </header>
  );
}
