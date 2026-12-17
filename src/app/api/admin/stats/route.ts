// GET /api/admin/stats: real totals for the team's admin panel.
// Only for emails in ADMIN_EMAILS (404 for everyone else, like the page).
// Uses the secret key to count across all users, but returns only totals plus each user's
// name, email, plan, join date and number of AI uses: never contacts or notes.
import { NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type Profile = { id: string; full_name: string; email: string; plan: string; created_at: string };

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const admin = createAdminClient();
  const since30 = new Date(Date.now() - 30 * 86400000).toISOString();
  const [profiles, contacts, interactions, aiAll, ai30] = await Promise.all([
    admin.from("profiles").select("id, full_name, email, plan, created_at").order("created_at", { ascending: false }).limit(1000),
    admin.from("contacts").select("user_id").limit(100000),
    admin.from("interactions").select("source").limit(100000),
    admin.from("ai_usage").select("user_id").limit(100000),
    admin.from("ai_usage").select("kind").gte("created_at", since30).limit(100000),
  ]);
  if (profiles.error || contacts.error || interactions.error || aiAll.error || ai30.error) {
    return NextResponse.json({ error: "Couldn't load the totals." }, { status: 500 });
  }

  const people = (profiles.data ?? []) as Profile[];
  const contactsPerUser = countBy((contacts.data ?? []).map((c) => c.user_id as string));
  const aiPerUser = countBy((aiAll.data ?? []).map((a) => a.user_id as string));
  const aiKinds = countBy((ai30.data ?? []).map((a) => a.kind as string));
  const sources = countBy((interactions.data ?? []).map((i) => i.source as string));

  // Sign-ups per week, last 8 weeks (weeks start on Monday, UTC).
  const weekStart = (d: Date) => {
    const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7));
    return x;
  };
  const thisWeek = weekStart(new Date());
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const start = new Date(thisWeek);
    start.setUTCDate(start.getUTCDate() - 7 * (7 - i));
    return { start: start.toISOString().slice(0, 10), count: 0 };
  });
  for (const p of people) {
    const w = weekStart(new Date(p.created_at)).toISOString().slice(0, 10);
    const slot = weeks.find((x) => x.start === w);
    if (slot) slot.count++;
  }

  const premium = people.filter((p) => p.plan === "premium").length;
  return NextResponse.json({
    totals: {
      users: people.length,
      premium,
      free: people.length - premium,
      activated: people.filter((p) => (contactsPerUser[p.id] ?? 0) >= 3).length,
      newThisWeek: weeks[weeks.length - 1].count,
    },
    weeks,
    ai30: {
      voice: (aiKinds.voice_contact ?? 0) + (aiKinds.voice_interaction ?? 0),
      briefing: aiKinds.briefing ?? 0,
      email: aiKinds.email_draft ?? 0,
    },
    events: {
      contacts: (contacts.data ?? []).length,
      interactionsManual: sources.manual ?? 0,
      interactionsVoice: sources.voice ?? 0,
      aiUses: (aiAll.data ?? []).length,
    },
    users: people.map((p) => ({
      name: p.full_name || p.email.split("@")[0],
      email: p.email,
      plan: p.plan,
      joined: p.created_at,
      aiUses: aiPerUser[p.id] ?? 0,
    })),
  });
}

function countBy(list: string[]) {
  const out: Record<string, number> = {};
  for (const k of list) out[k] = (out[k] ?? 0) + 1;
  return out;
}
