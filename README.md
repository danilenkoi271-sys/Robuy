# RoBuy

Vite + React + TypeScript + Tailwind. dark fintech look (near-black, one blurple accent). Scroll motion via GSAP ScrollTrigger and Lenis (all motion respects `prefers-reduced-motion`).

```
npm install
npm run dev     # http://localhost:8080
npm run build
```

## Lovable
Import this repo as-is. To enable sign-in, orders and the dashboard, connect Supabase and apply
`supabase/migrations/20260101000000_orders.sql`. Without it the landing page, calculator and FAQ work; auth shows a "not connected" notice.

## Content to confirm
- FAQ answers (`src/lib/faq.ts`) and Terms (`src/pages/Terms.tsx`) are written from the public site's wording; replace with your real policy.
- Pricing lives in `src/lib/pricing.ts`. In-Game and Plus are treated as untaxed (receive = amount); B/T is amount × 0.7.

## Roblox username check
Sign-up requires a Roblox username. The browser can't call Roblox directly (CORS), so `supabase/functions/verify-roblox`
asks Roblox's public users API and returns the account's id, display name and avatar. In Lovable it deploys with the Supabase
integration. The verified id/name are saved in the user's metadata and copied into `profiles` by the migration's trigger.

## Admin panel

`/admin` has five tabs: Overview (revenue, orders needing verification), Orders (search, filter, change status),
Pricing (edit the per-1,000 R$ rate of each method; it goes live on the site immediately), Users (ban / unban with a reason)
and Security (change the access code).

- The access code is checked by the `admin-orders` edge function, never in the browser. The first code is the
  `ADMIN_CODE` secret; once changed from the Security tab, the new code is stored hashed in `admin_settings` and the secret is ignored.
- Five wrong guesses lock the panel for 15 minutes.
- Prices live in `method_rates`, and a database trigger recomputes every new order's total from them.
- Banned users are signed out on login and the database refuses their new orders.
- Run both migrations in `supabase/migrations`.

## Orders, balance, chat and support

- Run all three migrations in `supabase/migrations` in order. Orders are created only through the `place_order` database
  function, which checks bans and terms, recomputes the price, and deducts balance atomically. Cancelling an order refunds
  the balance used, once.
- Order flow: details (per method) + Terms checkbox, then payment (optional balance, cash or BTC/SOL/ETH/USDC/USDT with
  the exact live amount). Crypto addresses are in `src/lib/crypto.ts`.
- Each order has a chat; `/support` has general tickets. Both are answered from the admin panel (Orders chat, Support tab).
