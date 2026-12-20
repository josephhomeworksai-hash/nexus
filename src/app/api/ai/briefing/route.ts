// Briefing before a meeting, written from the user's own notes on one of their contacts.
import { NextResponse } from "next/server";
import { aiFailed, clientToday, guardAi, settleAi, isUuid, type AiContext } from "@/lib/ai-guard";
import {
  BRIEFING_INSTRUCTIONS, briefingSchema, clip, describeContact, loadContactForAi, type Briefing,
} from "@/lib/ai-prompts";
import { structured } from "@/lib/openai";

export const maxDuration = 60;

export async function POST(request: Request) {
  const ctx = await guardAi("briefing");
  if (ctx instanceof NextResponse) return ctx;
  return settleAi(ctx, () => handle(request, ctx));
}

async function handle(request: Request, ctx: AiContext) {

  const body = (await request.json().catch(() => ({}))) as { contactId?: unknown; today?: unknown };
  if (!isUuid(body.contactId)) return NextResponse.json({ error: "Unknown contact." }, { status: 400 });
  const contact = await loadContactForAi(ctx.supabase, body.contactId);
  if (!contact) return NextResponse.json({ error: "Unknown contact." }, { status: 404 });

  try {
    const b = await structured<Briefing>(
      "briefing",
      briefingSchema,
      BRIEFING_INSTRUCTIONS,
      `Today is ${clientToday(body.today)}.\n\n${describeContact(contact)}`,
    );
    return NextResponse.json({
      whoTheyAre: clip(b.whoTheyAre),
      whereYouLeftOff: clip(b.whereYouLeftOff),
      goodToRemember: b.goodToRemember.map((p) => clip(p, 200)).filter(Boolean).slice(0, 4),
      suggestedNextStep: clip(b.suggestedNextStep),
    });
  } catch (err) {
    return aiFailed(err);
  }
}
