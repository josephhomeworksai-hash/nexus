// DELETE /api/account: permanently deletes the signed-in user's account.
// 1. Cancels any Stripe subscription right away (so they are never charged again).
// 2. Deletes their contact photos from Storage.
// 3. Deletes the auth user; every table row (profile, contacts, areas, interactions, AI usage) cascades.
// The body must be {"confirm":"DELETE"}, the same word the user types in Settings.
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const BUCKET = "contact-photos";

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { confirm?: unknown };
  if (body.confirm !== "DELETE") return NextResponse.json({ error: "Type DELETE to confirm." }, { status: 400 });

  const admin = createAdminClient();

  // 1. Stripe: cancel every subscription that is still running, immediately.
  const { data: profile } = await admin.from("profiles").select("stripe_customer_id").eq("id", user.id).single();
  if (profile?.stripe_customer_id) {
    try {
      const subs = await stripe.subscriptions.list({ customer: profile.stripe_customer_id, status: "all", limit: 20 });
      for (const s of subs.data) {
        if (!["canceled", "incomplete_expired"].includes(s.status)) await stripe.subscriptions.cancel(s.id);
      }
    } catch (err) {
      console.error("Delete account: Stripe cancel failed", err instanceof Error ? err.message : err);
      return NextResponse.json({ error: "We couldn't cancel your subscription. Nothing was deleted. Please try again." }, { status: 502 });
    }
  }

  // 2. Storage: photos live in <user_id>/<contact_id>/<file>.
  const { data: folders } = await admin.storage.from(BUCKET).list(user.id, { limit: 1000 });
  const paths: string[] = [];
  for (const folder of folders ?? []) {
    const { data: files } = await admin.storage.from(BUCKET).list(`${user.id}/${folder.name}`, { limit: 1000 });
    for (const f of files ?? []) paths.push(`${user.id}/${folder.name}/${f.name}`);
  }
  if (paths.length) await admin.storage.from(BUCKET).remove(paths);

  // 3. The user and, by cascade, all their rows.
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("Delete account: deleteUser failed", error.message);
    return NextResponse.json({ error: "We couldn't delete your account. Please try again." }, { status: 500 });
  }

  await supabase.auth.signOut().catch(() => {});
  return NextResponse.json({ ok: true });
}
