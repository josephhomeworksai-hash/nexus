// Supabase admin client: uses the SECRET key and bypasses Row Level Security.
// Server only. Use it just for trusted jobs that no user could do themselves:
// the Stripe webhook (setting a user's plan) and the admin panel's totals.
// "server-only" makes the build fail if this file is ever imported in the browser.
import "server-only";
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
