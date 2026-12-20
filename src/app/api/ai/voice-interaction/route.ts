// Voice note → draft of a new interaction for a contact the user owns. Nothing is saved here.
import { NextResponse } from "next/server";
import { aiFailed, clientToday, guardAi, settleAi, isUuid, readAudio, type AiContext } from "@/lib/ai-guard";
import {
  INTERACTION_INSTRUCTIONS, clip, cleanDate, cleanType, describeContact, interactionDraftSchema,
  loadContactForAi, type InteractionDraft,
} from "@/lib/ai-prompts";
import { structured, transcribe } from "@/lib/openai";

export const maxDuration = 60;

export async function POST(request: Request) {
  const ctx = await guardAi("voice_interaction");
  if (ctx instanceof NextResponse) return ctx;
  return settleAi(ctx, () => handle(request, ctx));
}

async function handle(request: Request, ctx: AiContext) {

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "No recording received." }, { status: 400 });
  const contactId = form.get("contactId");
  if (!isUuid(contactId)) return NextResponse.json({ error: "Unknown contact." }, { status: 400 });
  const audio = readAudio(form);
  if (audio instanceof NextResponse) return audio;
  const today = clientToday(form.get("today"));

  const contact = await loadContactForAi(ctx.supabase, contactId);
  if (!contact) return NextResponse.json({ error: "Unknown contact." }, { status: 404 });

  try {
    const transcript = await transcribe(audio);
    if (!transcript) return NextResponse.json({ error: "We couldn't hear anything. Try again a little closer to the mic." }, { status: 422 });

    const d = await structured<InteractionDraft>(
      "interaction_draft",
      interactionDraftSchema,
      INTERACTION_INSTRUCTIONS,
      `Today is ${today}.\n\nThe contact:\n${describeContact(contact)}\n\nVoice note transcript:\n${transcript}`,
    );

    return NextResponse.json({
      date: cleanDate(d.date, today),
      type: cleanType(d.type),
      place: clip(d.place, 160),
      notes: clip(d.notes, 1200),
      keyPointAdded: clip(d.keyPointAdded, 120),
    });
  } catch (err) {
    return aiFailed(err);
  }
}
