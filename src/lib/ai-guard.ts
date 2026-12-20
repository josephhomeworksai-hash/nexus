// Checks every AI request on the server, so the browser can't skip them:
// signed in, Premium, under the monthly limit, and OpenAI configured.
// Each request reserves its usage row before calling OpenAI (so parallel requests can't slip past the
// limit) and gives it back if it doesn't succeed. Rows are written with the secret key; users can't edit them.
import "server-only";
import { NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { aiConfigured } from "@/lib/openai";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type AiKind = "voice_contact" | "voice_interaction" | "briefing" | "email_draft";

// Voice notes: 100 a month (MASTERPLAN). Briefings and emails share 200 a month to cap cost.
const LIMITS: { kinds: AiKind[]; max: number; label: string }[] = [
  { kinds: ["voice_contact", "voice_interaction"], max: 100, label: "100 voice notes" },
  { kinds: ["briefing", "email_draft"], max: 200, label: "200 briefings and email drafts" },
];

export type AiContext = { user: User; supabase: SupabaseClient; usageId: string };

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function guardAi(kind: AiKind): Promise<AiContext | NextResponse> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail(401, "Please sign in first.");

  const { data: profile } = await supabase.from("profiles").select("plan").eq("id", user.id).single();
  if (profile?.plan !== "premium") return fail(403, "AI features are part of Premium.");

  if (!aiConfigured()) return fail(503, "AI isn't set up yet. Try again later, or write it yourself.");

  // Reserve first, then count: the row is already there, so two requests at once can't both take the last spot.
  const limit = LIMITS.find((l) => l.kinds.includes(kind))!;
  const admin = createAdminClient();
  const { data: row, error: insertError } = await admin
    .from("ai_usage")
    .insert({ user_id: user.id, kind })
    .select("id")
    .single();
  if (insertError || !row) return fail(500, "Couldn't check your AI usage. Please try again.");
  const { count, error } = await admin
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .in("kind", limit.kinds)
    .gte("created_at", monthStart());
  if (error || (count ?? 0) > limit.max) {
    await releaseAi(row.id);
    return error
      ? fail(500, "Couldn't check your AI usage. Please try again.")
      : fail(429, `You've used your ${limit.label} for this month. It resets on the 1st.`);
  }
  return { user, supabase, usageId: row.id };
}

async function releaseAi(usageId: string) {
  await createAdminClient().from("ai_usage").delete().eq("id", usageId);
}

/** Runs the rest of an AI route; the reserved use only counts if it ends in success. */
export async function settleAi(ctx: AiContext, handle: () => Promise<NextResponse>) {
  try {
    const res = await handle();
    if (!res.ok) await releaseAi(ctx.usageId);
    return res;
  } catch (err) {
    await releaseAi(ctx.usageId);
    throw err;
  }
}

/** First moment of the current month (UTC), the window for the monthly limits. */
export function monthStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

/** Turns an OpenAI or parsing failure into a short message the user can act on. */
export function aiFailed(err: unknown) {
  console.error("AI request failed:", err instanceof Error ? err.message : err);
  return fail(502, "The AI couldn't finish this one. Try again, or type it in yourself.");
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
export const isIsoDate = (v: unknown): v is string => typeof v === "string" && ISO_DATE.test(v) && !Number.isNaN(Date.parse(v));

/** The user's "today" from the browser (their time zone), if it is within a day of the server's. */
export function clientToday(value: unknown) {
  const server = new Date().toISOString().slice(0, 10);
  if (!isIsoDate(value)) return server;
  const diff = Math.abs(Date.parse(value) - Date.parse(server));
  return diff <= 36 * 3600 * 1000 ? value : server;
}

// Voice notes: up to 4 minutes, recorded at 32 kbps (under 1 MB). Vercel refuses request bodies over 4.5 MB.
export const MAX_AUDIO_BYTES = 4 * 1024 * 1024;
export function readAudio(form: FormData): File | NextResponse {
  const audio = form.get("audio");
  if (!(audio instanceof File) || audio.size === 0) return fail(400, "No recording received.");
  if (audio.size > MAX_AUDIO_BYTES) return fail(413, "That recording is too long. Keep it under 4 minutes.");
  if (!/^(audio|video)\//.test(audio.type)) return fail(415, "That file isn't an audio recording.");
  return audio;
}
