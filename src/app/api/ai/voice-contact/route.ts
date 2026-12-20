// Voice note → draft of a new contact. Nothing is saved here: the form shows the draft for the user to review.
// The audio goes to OpenAI for transcription and is never stored.
import { NextResponse } from "next/server";
import { aiFailed, clientToday, guardAi, settleAi, readAudio, type AiContext } from "@/lib/ai-guard";
import {
  CONTACT_INSTRUCTIONS, clip, cleanDate, cleanType, contactDraftSchema, type ContactDraft,
} from "@/lib/ai-prompts";
import { structured, transcribe } from "@/lib/openai";

export const maxDuration = 60;

export async function POST(request: Request) {
  const ctx = await guardAi("voice_contact");
  if (ctx instanceof NextResponse) return ctx;
  return settleAi(ctx, () => handle(request, ctx));
}

async function handle(request: Request, ctx: AiContext) {

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "No recording received." }, { status: 400 });
  const audio = readAudio(form);
  if (audio instanceof NextResponse) return audio;
  const today = clientToday(form.get("today"));

  // Predefined areas plus the user's own (RLS returns exactly those).
  const { data: areaRows } = await ctx.supabase.from("areas").select("name").order("sort_order");
  const areaNames = [...new Set((areaRows ?? []).map((a: { name: string }) => a.name))];

  try {
    const transcript = await transcribe(audio);
    if (!transcript) return NextResponse.json({ error: "We couldn't hear anything. Try again a little closer to the mic." }, { status: 422 });

    const draft = await structured<ContactDraft>(
      "contact_draft",
      contactDraftSchema(areaNames),
      CONTACT_INSTRUCTIONS,
      `Today is ${today}.\n\nVoice note transcript:\n${transcript}`,
    );

    const c = draft.contact;
    const allowed = new Set(areaNames);
    return NextResponse.json({
      contact: {
        firstName: clip(c.firstName, 80), lastName: clip(c.lastName, 80),
        company: clip(c.company, 120), role: clip(c.role, 120), city: clip(c.city, 80),
        areas: [...new Set(c.areas)].filter((a) => allowed.has(a)).slice(0, 8),
        relationship: clip(c.relationship, 200), howWeMet: clip(c.howWeMet, 600),
        keyPoints: c.keyPoints.map((k) => clip(k, 120)).filter(Boolean).slice(0, 8).join(" · "),
        email: clip(c.email, 120), linkedin: clip(c.linkedin, 200), phone: clip(c.phone, 40),
        nextFollowUp: clip(c.nextFollowUp, 300),
        followUpDate: cleanDate(c.followUpDate, ""),
      },
      first: {
        date: cleanDate(draft.first.date, today),
        type: cleanType(draft.first.type),
        place: clip(draft.first.place, 160),
        notes: clip(draft.first.notes, 1200),
      },
    });
  } catch (err) {
    return aiFailed(err);
  }
}
