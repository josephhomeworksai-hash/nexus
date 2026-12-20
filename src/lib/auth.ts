// Who is signed in, checked on the server against Supabase Auth.
import "server-only";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { SessionUser } from "@/lib/session";

// Team emails allowed into /admin, from the ADMIN_EMAILS env var (comma-separated).
export function isAdminEmail(email: string | undefined) {
  const e = (email ?? "").trim().toLowerCase();
  return e !== "" && adminEmails().includes(e);
}

function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  // Per-request IO (cookies + clock for token expiry): keep it out of the prerendered shell.
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const u = data.user;
  const email = (u.email ?? "").toLowerCase();
  const meta = u.user_metadata ?? {};
  return {
    name: meta.full_name || meta.name || email.split("@")[0] || "You",
    email,
    avatarUrl: meta.avatar_url || meta.picture || null,
    // Email comes from Google via Supabase Auth, not from editable metadata.
    isAdmin: email !== "" && adminEmails().includes(email),
  };
}
