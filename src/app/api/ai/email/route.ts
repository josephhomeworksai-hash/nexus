// Follow-up email draft, signed with the user's name. The user edits it and Gmail opens with it filled in.
import { NextResponse } from "next/server";
import { aiFailed, clientToday, guardAi, settleAi, isUuid, type AiContext } from "@/lib/ai-guard";
import {
  EMAIL_INSTRUCTIONS, clip, describeContact, emailSchema, loadContactForAi, type EmailDraft,
} from "@/lib/ai-prompts";
import { structured } from "@/lib/openai";

export const maxDuration = 60;

export async function POST(request: Request) {
  const ctx = await guardAi("email_draft");
  if (ctx instanceof NextResponse) return ctx;
  return settleAi(ctx, () => handle(request, ctx));
}

async function handle(request: Request, ctx: AiContext) {

  const body = (await request.json().catch(() => ({}))) as { contactId?: unknown; today?: unknown };
  if (!isUuid(body.contactId)) return NextResponse.json({ error: "Unknown contact." }, { status: 400 });
  const contact = await loadContactForAi(ctx.supabase, body.contactId);
  if (!contact) return NextResponse.json({ error: "Unknown contact." }, { status: 404 });

  const { data: profile } = await ctx.supabase.from("profiles").select("full_name").eq("id", ctx.user.id).single();
  const sender = (profile?.full_name || ctx.user.user_metadata?.full_name || "").trim().split(/\s+/)[0] || "";

  try {
    const e = await structured<EmailDraft>(
      "email_draft",
      emailSchema,
      EMAIL_INSTRUCTIONS,
      `Today is ${clientToday(body.today)}.\nSender's first name: ${sender || "(unknown, sign off without a name)"}\n\nRecipient:\n${describeContact(contact)}`,
    );
    return NextResponse.json({ subject: clip(e.subject, 150), body: clip(e.body, 2500) });
  } catch (err) {
    return aiFailed(err);
  }
}
