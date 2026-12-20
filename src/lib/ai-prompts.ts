// What the AI is asked and the exact JSON shapes it must return.
// Content stays in the language the user wrote or spoke in; the app's interface stays in English.
import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { INTERACTION_TYPES, type InteractionType } from "@/lib/data";
import { CONTACT_COLUMNS, INTERACTION_COLUMNS, type ContactRow, type InteractionRow } from "@/lib/db";
import { isIsoDate } from "@/lib/ai-guard";
import { object } from "@/lib/openai";

const str = { type: "string" };
const interactionType = { type: "string", enum: [...INTERACTION_TYPES] };

export const SHARED_RULES = [
  "Only use facts that appear in the user's words or notes. Never invent names, companies, emails, phones or dates.",
  "When something is unknown, return an empty string (or an empty list).",
  "Write the content in the same language the user used (English, Spanish, or the mix they used).",
  "Resolve relative dates such as 'yesterday' or 'last Tuesday' against today's date, and output dates as YYYY-MM-DD.",
].join("\n");

/* ---------- Voice note → new contact ---------- */

export function contactDraftSchema(areaNames: string[]) {
  return object({
    contact: object({
      firstName: str, lastName: str, company: str, role: str, city: str,
      areas: { type: "array", items: areaNames.length ? { type: "string", enum: areaNames } : str },
      relationship: str, howWeMet: str,
      keyPoints: { type: "array", items: str },
      email: str, linkedin: str, phone: str,
      nextFollowUp: str, followUpDate: str,
    }),
    first: object({ date: str, type: interactionType, place: str, notes: str }),
  });
}

export type ContactDraft = {
  contact: {
    firstName: string; lastName: string; company: string; role: string; city: string; areas: string[];
    relationship: string; howWeMet: string; keyPoints: string[]; email: string; linkedin: string; phone: string;
    nextFollowUp: string; followUpDate: string;
  };
  first: { date: string; type: string; place: string; notes: string };
};

export const CONTACT_INSTRUCTIONS = `You turn a voice note into a draft contact for a personal CRM used by business students.
The user describes someone they met: who they are, how, when and where they met, and what they talked about.
- areas: pick only from the allowed list, the fields this person works in or wants to work in.
- relationship: how this person is connected to the user, in a few words (e.g. "friend of Joel's cousin").
- keyPoints: short facts worth remembering (interests, family, goals), each a few words.
- first: the conversation the user describes (date, type, place, what they talked about in 1–3 sentences).
- nextFollowUp / followUpDate: only if the user says what to do next or when.
- email and phone: copy exactly what was said; the user will verify them.
${SHARED_RULES}`;

/* ---------- Voice note → new interaction on an existing contact ---------- */

export const interactionDraftSchema = object({ date: str, type: interactionType, place: str, notes: str, keyPointAdded: str });
export type InteractionDraft = { date: string; type: string; place: string; notes: string; keyPointAdded: string };

export const INTERACTION_INSTRUCTIONS = `You turn a voice note into one new interaction for a contact the user already knows.
- notes: what they talked about, in 1–3 sentences.
- keyPointAdded: one new fact worth remembering about the person, or "" if there is none.
${SHARED_RULES}`;

/* ---------- Briefing and email ---------- */

export const briefingSchema = object({
  whoTheyAre: str, whereYouLeftOff: str,
  goodToRemember: { type: "array", items: str },
  suggestedNextStep: str,
});
export type Briefing = { whoTheyAre: string; whereYouLeftOff: string; goodToRemember: string[]; suggestedNextStep: string };

export const BRIEFING_INSTRUCTIONS = `You prepare a short briefing before the user meets one of their contacts.
- whoTheyAre: one or two sentences.
- whereYouLeftOff: the last conversation and anything pending, in one to three sentences.
- goodToRemember: up to 4 short personal or professional facts.
- suggestedNextStep: one concrete, friendly thing to bring up or offer.
Speak to the user as "you". Keep it brief and warm.
${SHARED_RULES}`;

export const emailSchema = object({ subject: str, body: str });
export type EmailDraft = { subject: string; body: string };

export const EMAIL_INSTRUCTIONS = `You draft a short, personal follow-up email from the user to one of their contacts.
- Thank them or reference the last conversation specifically, mention the follow-up if there is one, and suggest a light next step.
- 60 to 140 words, plain text, no placeholders in brackets. Open with a greeting and their first name in the same language as the rest of the email ("Hi Michael," or "Hola Michael,"), and sign with the sender's first name.
- Write the whole email, greeting included, in one language: the main language of the notes.
- Natural and professional, the way a business student writes, not salesy.
${SHARED_RULES}`;

/* ---------- Voice note → changes to an existing contact's details ---------- */

export function contactUpdateSchema(areaNames: string[]) {
  return object({
    firstName: str, lastName: str, company: str, role: str, city: str,
    relationship: str, howWeMet: str,
    email: str, linkedin: str, phone: str,
    nextFollowUp: str, followUpDate: str,
    keyPointsToAdd: { type: "array", items: str },
    areasToAdd: { type: "array", items: areaNames.length ? { type: "string", enum: areaNames } : str },
  });
}

export type ContactUpdate = {
  firstName: string; lastName: string; company: string; role: string; city: string;
  relationship: string; howWeMet: string; email: string; linkedin: string; phone: string;
  nextFollowUp: string; followUpDate: string; keyPointsToAdd: string[]; areasToAdd: string[];
};

export const CONTACT_UPDATE_INSTRUCTIONS = `You update a contact the user already saved in a personal CRM, from a voice note.
You get the contact as it is now and what the user just said about them.
- For each field, return the NEW value only if the user says something new or different about it. Otherwise return an empty string. Never repeat a value that is already saved.
- keyPointsToAdd: new short facts worth remembering (interests, family, goals), each a few words. Do not repeat key points already saved.
- areasToAdd: only new fields this person works in, from the allowed list.
- nextFollowUp / followUpDate: only if the user says what to do next or when.
- email and phone: copy exactly what was said; the user will verify them. Spelled-out emails ("joel aserraf at gmail dot com") become a normal address.
${SHARED_RULES}`;

/* ---------- Reading a contact the user owns (RLS keeps it to their own rows) ---------- */

export async function loadContactForAi(supabase: SupabaseClient, contactId: string) {
  const [{ data: contact }, { data: interactions }, { data: links }] = await Promise.all([
    supabase.from("contacts").select(CONTACT_COLUMNS).eq("id", contactId).maybeSingle<ContactRow>(),
    supabase.from("interactions").select(INTERACTION_COLUMNS).eq("contact_id", contactId).order("date", { ascending: false }).limit(15),
    supabase.from("contact_areas").select("areas(name)").eq("contact_id", contactId),
  ]);
  if (!contact) return null;
  const areas = ((links ?? []) as { areas: { name: string } | { name: string }[] | null }[])
    .flatMap((l) => (Array.isArray(l.areas) ? l.areas : l.areas ? [l.areas] : []))
    .map((a) => a.name);
  return { contact, interactions: (interactions ?? []) as InteractionRow[], areas };
}

/** The contact as plain text for the model (only what the user saved). */
export function describeContact(c: NonNullable<Awaited<ReturnType<typeof loadContactForAi>>>) {
  const r = c.contact;
  // Clipped so one huge field can't make a request expensive.
  const line = (label: string, v: string) => (v?.trim() ? `${label}: ${v.trim().slice(0, 2000)}` : "");
  return [
    line("Name", `${r.first_name} ${r.last_name}`),
    line("Role", r.role), line("Company", r.company), line("City", r.city),
    line("Areas", c.areas.join(", ")),
    line("Relationship to the user", r.relationship), line("How they met", r.how_we_met),
    line("Key points", r.key_points), line("Planned follow-up", r.next_follow_up),
    line("Follow-up date", r.follow_up_date ?? ""),
    c.interactions.length
      ? "Conversations (newest first):\n" +
        c.interactions.map((i) => `- ${i.date} · ${i.type}${i.place ? ` · ${i.place.slice(0, 200)}` : ""}: ${i.notes.slice(0, 1500)}`).join("\n")
      : "No conversations logged yet.",
  ].filter(Boolean).join("\n");
}

/* ---------- Cleaning what the model returns ---------- */

export const cleanType = (t: string): InteractionType =>
  (INTERACTION_TYPES as readonly string[]).includes(t) ? (t as InteractionType) : "Other";

export const cleanDate = (d: string, fallback: string) => (isIsoDate(d) ? d : fallback);

export const clip = (s: unknown, max = 600) => (typeof s === "string" ? s.trim().slice(0, max) : "");
