// Supabase client for the browser (Client Components).
// Uses the publishable key, which is safe to expose: Row Level Security
// decides which rows each signed-in user can read or write.
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
