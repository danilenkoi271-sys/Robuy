import { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  const [copied, setCopied] = useState(false);
  return (
    <footer className="border-t border-line bg-panel">
      <div className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-6">
          <Logo />
          <p className="mt-6 max-w-sm text-mute">A straightforward digital marketplace for Robux orders, transparent pricing, and trackable delivery.</p>
          <p className="mt-8 text-sm text-mute/70">RoBuy is not affiliated with or endorsed by Roblox Corporation.</p>
        </div>
        <div className="md:col-span-3">
          <h4 className="label mb-5">Marketplace</h4>
          <ul className="space-y-3 font-semibold">
            <li><Link className="hover:text-blurple" to="/#methods"># Purchase methods</Link></li>
            <li><Link className="hover:text-blurple" to="/#how"># How ordering works</Link></li>
            <li><Link className="hover:text-blurple" to="/dashboard"># Order tracking</Link></li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <h4 className="label mb-5">Support &amp; legal</h4>
          <ul className="space-y-3 font-semibold">
            <li><Link className="hover:text-blurple" to="/terms">Terms &amp; Conditions</Link></li>
            <li><Link className="hover:text-blurple" to="/faq">Frequently asked questions</Link></li>
            <li><a className="hover:text-blurple" href="mailto:support@robuy.gg">support@robuy.gg</a></li>
            <li className="flex items-center gap-2">
              <i className="h-2.5 w-2.5 rounded-full bg-ok" />Discord: darthroshi.
              <button className="rounded bg-line px-2 py-0.5 text-xs hover:bg-blurple"
                onClick={() => { navigator.clipboard?.writeText("darthroshi"); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                {copied ? "Copied" : "Copy"}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
