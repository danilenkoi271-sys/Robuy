import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-6">
          <Logo light />
          <p className="mt-6 max-w-sm text-paper/65">A straightforward digital marketplace for Robux orders, transparent pricing, and trackable delivery.</p>
          <p className="mt-8 text-sm text-paper/45">RoBuy is not affiliated with or endorsed by Roblox Corporation.</p>
        </div>
        <div className="md:col-span-3">
          <h4 className="label !text-paper/45 mb-5">Marketplace</h4>
          <ul className="space-y-3">
            <li><Link className="hover:text-flame" to="/#methods">Purchase methods</Link></li>
            <li><Link className="hover:text-flame" to="/#how">How ordering works</Link></li>
            <li><Link className="hover:text-flame" to="/dashboard">Order tracking</Link></li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <h4 className="label !text-paper/45 mb-5">Support &amp; legal</h4>
          <ul className="space-y-3">
            <li><Link className="hover:text-flame" to="/terms">Terms &amp; Conditions</Link></li>
            <li><Link className="hover:text-flame" to="/faq">Frequently asked questions</Link></li>
            <li><a className="hover:text-flame" href="mailto:support@robuy.gg">support@robuy.gg</a></li>
            <li>Discord: darthroshi.</li>
          </ul>
        </div>
      </div>
      <div className="wrap border-t border-paper/15 py-6 font-mono text-[11px] uppercase tracking-wider text-paper/40">
        © {new Date().getFullYear()} RoBuy
      </div>
    </footer>
  );
}
