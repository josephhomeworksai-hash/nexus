// Voice note → changes to an existing contact's details (contact info, key points, areas…).
// Nothing is saved here: the edit form shows the changes for the user to review. The audio is never stored.
import { NextResponse } from "next/server";
import { aiFailed, clientToday, guardAi, settleAi, isUuid, readAudio, type AiContext } from "@/lib/ai-guard";
import {
  CONTACT_UPDATE_INSTRUCTIONS, clip, cleanDate, contactUpdateSchema, describeContact,
  loadContactForAi, type ContactUpdate,
} from "@/lib/ai-prompts";
import { structured, transcribe } from "@/lib/openai";

export const maxDuration = 60;

export async function POST(request: Request) {
  // Counts as a voice note against the same monthly limit.
  const ctx = await guardAi("voice_contact");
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

  const [contact, { data: areaRows }] = await Promise.all([
    loadContactForAi(ctx.supabase, contactId),
    ctx.supabase.from("areas").select("name").order("sort_order"),
  ]);
  if (!contact) return NextResponse.json({ error: "Unknown contact." }, { status: 404 });
  const areaNames = [...new Set((areaRows ?? []).map((a: { name: string }) => a.name))];

  const r = contact.contact;
  const contactInfo = [
    r.email && `Email: ${r.email}`, r.phone && `Phone: ${r.phone}`, r.linkedin && `LinkedIn: ${r.linkedin}`,
  ].filter(Boolean).join("\n") || "No contact info saved yet.";

  try {
    const transcript = await transcribe(audio);
    if (!transcript) return NextResponse.json({ error: "We couldn't hear anything. Try again a little closer to the mic." }, { status: 422 });

    const u = await structured<ContactUpdate>(
      "contact_update",
      contactUpdateSchema(areaNames),
      CONTACT_UPDATE_INSTRUCTIONS,
      `Today is ${today}.\n\nThe contact as saved now:\n${describeContact(contact)}\n${contactInfo}\n\nVoice note transcript:\n${transcript}`,
    );

    const allowed = new Set(areaNames);
    return NextResponse.json({
      changes: {
        firstName: clip(u.firstName, 80), lastName: clip(u.lastName, 80),
        company: clip(u.company, 120), role: clip(u.role, 120), city: clip(u.city, 80),
        relationship: clip(u.relationship, 200), howWeMet: clip(u.howWeMet, 600),
        email: clip(u.email, 120), linkedin: clip(u.linkedin, 200), phone: clip(u.phone, 40),
        nextFollowUp: clip(u.nextFollowUp, 300),
        followUpDate: cleanDate(u.followUpDate, ""),
      },
      keyPointsToAdd: u.keyPointsToAdd.map((k) => clip(k, 120)).filter(Boolean).slice(0, 8),
      areasToAdd: [...new Set(u.areasToAdd)].filter((a) => allowed.has(a)).slice(0, 8),
    });
  } catch (err) {
    return aiFailed(err);
  }
}
