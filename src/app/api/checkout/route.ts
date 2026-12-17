// Starts Stripe Checkout for the signed-in user and returns the URL of Stripe's payment page.
// The card is typed on Stripe's page, never in NEXUS. The plan changes only when the webhook confirms.
import { NextResponse } from "next/server";
import { PRICES, stripe, type Billing } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { billing?: string };
  const billing: Billing = body.billing === "monthly" ? "monthly" : "yearly";

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, stripe_customer_id, full_name")
    .eq("id", user.id)
    .single();
  if (profile?.plan === "premium") {
    return NextResponse.json({ error: "You're already Premium." }, { status: 409 });
  }

  // One Stripe customer per user, reused on every checkout.
  let customerId = profile?.stripe_customer_id ?? null;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: profile?.full_name || undefined,
      metadata: { user_id: user.id },
    });
    customerId = customer.id;
    const { error } = await createAdminClient()
      .from("profiles")
      .update({ stripe_customer_id: customerId })
      .eq("id", user.id);
    if (error) return NextResponse.json({ error: "Couldn't start checkout." }, { status: 500 });
  }

  const origin = new URL(request.url).origin;
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: user.id,
    line_items: [{ price: PRICES[billing], quantity: 1 }],
    subscription_data: { metadata: { user_id: user.id } },
    success_url: `${origin}/settings?checkout=success`,
    cancel_url: `${origin}/settings?checkout=cancelled`,
  });

  return NextResponse.json({ url: session.url });
}
