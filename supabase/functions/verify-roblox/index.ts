// Supabase Edge Function: checks a Roblox username against Roblox itself.
// The browser can't call Roblox directly (CORS), so the site calls this instead.
// Deploys automatically in Lovable (Supabase connected) or with `supabase functions deploy verify-roblox`.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Roblox usernames: 3-20 chars, letters/digits/underscore, at most one underscore, not at the start or end.
const FORMAT = /^(?!_)(?!.*_$)(?!(?:.*_){2})[A-Za-z0-9_]{3,20}$/;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let username: unknown;
  try {
    ({ username } = await req.json());
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (typeof username !== "string" || !FORMAT.test(username)) return json({ valid: false, reason: "format" });

  let res: Response;
  try {
    res = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernames: [username], excludeBannedUsers: true }),
    });
  } catch {
    return json({ error: "roblox_unreachable" }, 502);
  }
  if (!res.ok) return json({ error: "roblox_unavailable" }, 502);

  const data = await res.json().catch(() => null);
  const user = data?.data?.[0];
  if (!user) return json({ valid: false, reason: "not_found" });

  let avatarUrl: string | null = null;
  try {
    const t = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${user.id}&size=150x150&format=Png&isCircular=false`,
    );
    avatarUrl = (await t.json())?.data?.[0]?.imageUrl ?? null;
  } catch { /* avatar is a nicety, not required */ }

  return json({ valid: true, id: user.id, name: user.name, displayName: user.displayName, avatarUrl });
}

// deno-lint-ignore no-explicit-any
if (typeof (globalThis as any).Deno !== "undefined") (globalThis as any).Deno.serve(handle);
