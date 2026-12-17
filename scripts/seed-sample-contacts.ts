// Loads the 8 sample contacts (src/lib/data.ts) into one account, with their areas and interactions.
// Safe to run again: contacts that already exist (same first + last name) are skipped.
//
//   node --env-file=.env.local scripts/seed-sample-contacts.ts you@gmail.com
//
// Uses the secret key (server only), so it must never run in the browser.
import { createClient } from "@supabase/supabase-js";
import { SEED_CONTACTS } from "../src/lib/data.ts";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: node --env-file=.env.local scripts/seed-sample-contacts.ts <email>");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY (run `vercel env pull .env.local`).");
  process.exit(1);
}

const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

function fail(step: string, error: { message: string } | null) {
  if (!error) return;
  console.error(`Failed at ${step}: ${error.message}`);
  process.exit(1);
}

// 1. Find the account (it exists after its first Google sign-in).
let userId: string | undefined;
for (let page = 1; !userId; page++) {
  const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
  fail("listing users", error);
  userId = data.users.find((u) => u.email?.toLowerCase() === email)?.id;
  if (data.users.length < 200) break;
}
if (!userId) {
  console.error("No account with that email. Sign in to NEXUS with Google once, then run this again.");
  process.exit(1);
}

// 2. Predefined areas by name.
const { data: areas, error: areasError } = await db.from("areas").select("id, name").is("user_id", null);
fail("reading areas", areasError);
const areaId = new Map((areas ?? []).map((a) => [a.name.toLowerCase(), a.id as string]));

// 3. Skip contacts that are already there.
const { data: existing, error: existingError } = await db
  .from("contacts")
  .select("first_name, last_name")
  .eq("user_id", userId);
fail("reading contacts", existingError);
const have = new Set((existing ?? []).map((c) => `${c.first_name} ${c.last_name}`.toLowerCase()));

let added = 0;
for (const c of SEED_CONTACTS) {
  if (have.has(`${c.firstName} ${c.lastName}`.toLowerCase())) continue;

  const { data: row, error } = await db
    .from("contacts")
    .insert({
      user_id: userId,
      first_name: c.firstName,
      last_name: c.lastName,
      company: c.company,
      role: c.role,
      city: c.city,
      relationship: c.relationship,
      how_we_met: c.howWeMet,
      key_points: c.keyPoints,
      email: c.email,
      linkedin: c.linkedin,
      phone: c.phone,
      next_follow_up: c.nextFollowUp,
      follow_up_date: c.followUpDate || null,
    })
    .select("id")
    .single();
  fail(`adding ${c.firstName}`, error);

  const links = c.areas
    .map((name) => areaId.get(name.toLowerCase()))
    .filter((id): id is string => Boolean(id))
    .map((area_id) => ({ contact_id: row!.id, area_id, user_id: userId }));
  if (links.length) fail(`areas for ${c.firstName}`, (await db.from("contact_areas").insert(links)).error);

  const interactions = c.interactions.map((i) => ({
    user_id: userId, contact_id: row!.id, date: i.date, type: i.type, place: i.place, notes: i.notes, source: i.source,
  }));
  if (interactions.length) fail(`interactions for ${c.firstName}`, (await db.from("interactions").insert(interactions)).error);

  added++;
}

console.log(`Done: ${added} sample contacts added, ${SEED_CONTACTS.length - added} were already there.`);
