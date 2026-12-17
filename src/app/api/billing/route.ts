// What Settings shows about the current subscription: price, renewal date and whether it is cancelling.
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_subscription_id")
    .eq("id", user.id)
    .single();
  if (!profile?.stripe_subscription_id) return NextResponse.json({ subscription: null });

  const sub = await stripe.subscriptions.retrieve(profile.stripe_subscription_id);
  const item = sub.items.data[0];
  return NextResponse.json({
    subscription: {
      interval: item?.price.recurring?.interval ?? null,
      amount: item?.price.unit_amount ?? null,
      periodEnd: item?.current_period_end ? new Date(item.current_period_end * 1000).toISOString() : null,
      cancelAtPeriodEnd: sub.cancel_at_period_end || Boolean(sub.cancel_at),
    },
  });
}
