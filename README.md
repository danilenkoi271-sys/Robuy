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

`/admin` lists every order and lets you change its status. It asks for an access code, which is checked
by the `admin-orders` edge function against the `ADMIN_CODE` secret (Supabase > Edge Functions > Secrets).
The code is never stored in the repo or the browser bundle.
