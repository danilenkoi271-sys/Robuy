import { supabase } from "./supabase";

export interface RobloxUser { id: number; name: string; displayName: string; avatarUrl: string | null }
export type RobloxResult =
  | { status: "valid"; user: RobloxUser }
  | { status: "invalid"; reason: "format" | "not_found" }
  | { status: "error"; reason: "no_backend" | "unavailable" };

export const ROBLOX_FORMAT = /^(?!_)(?!.*_$)(?!(?:.*_){2})[A-Za-z0-9_]{3,20}$/;

/** Asks the verify-roblox edge function whether this username exists on Roblox. */
export async function verifyRoblox(username: string): Promise<RobloxResult> {
  if (!ROBLOX_FORMAT.test(username)) return { status: "invalid", reason: "format" };
  if (!supabase) return { status: "error", reason: "no_backend" };
  const { data, error } = await supabase.functions.invoke("verify-roblox", { body: { username } });
  if (error || !data) return { status: "error", reason: "unavailable" };
  if (data.valid) {
    return { status: "valid", user: { id: data.id, name: data.name, displayName: data.displayName, avatarUrl: data.avatarUrl ?? null } };
  }
  if (data.valid === false) return { status: "invalid", reason: data.reason === "format" ? "format" : "not_found" };
  return { status: "error", reason: "unavailable" };
}
