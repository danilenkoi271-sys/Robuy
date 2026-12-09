import { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  const [copied, setCopied] = useState(false);
  return (
    <footer className="border-t border-line">
      <div className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-6">
          <Logo />
          <p className="mt-5 max-w-sm text-mute">A straightforward digital marketplace for Robux orders, transparent pricing, and trackable delivery.</p>
          <p className="mt-8 text-sm text-mute">RoBuy is not affiliated with or endorsed by Roblox Corporation.</p>
        </div>
        <div className="md:col-span-3">
          <h4 className="mb-5 text-sm font-semibold">Marketplace</h4>
          <ul className="space-y-3 text-mute">
            <li><Link className="hover:text-snow" to="/#methods">Purchase methods</Link></li>
            <li><Link className="hover:text-snow" to="/#how">How ordering works</Link></li>
            <li><Link className="hover:text-snow" to="/dashboard">Order tracking</Link></li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <h4 className="mb-5 text-sm font-semibold">Support &amp; legal</h4>
          <ul className="space-y-3 text-mute">
            <li><Link className="hover:text-snow" to="/terms">Terms &amp; Conditions</Link></li>
            <li><Link className="hover:text-snow" to="/faq">Frequently asked questions</Link></li>
            <li><a className="hover:text-snow" href="mailto:support@robuy.gg">support@robuy.gg</a></li>
            <li className="flex items-center gap-2">Discord: darthroshi.
              <button className="rounded-full bg-panel px-2.5 py-0.5 text-xs font-medium text-snow hover:bg-panel2"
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
