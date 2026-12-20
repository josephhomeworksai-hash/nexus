// Stripe on the server (test mode). Never import this in the browser: it uses the secret key.
// The plan is only ever changed by the webhook (src/app/api/webhook/route.ts), never by the browser.
import "server-only";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const PRICES = {
  monthly: process.env.STRIPE_PRICE_MONTHLY!,
  yearly: process.env.STRIPE_PRICE_YEARLY!,
} as const;
export type Billing = keyof typeof PRICES;

// A subscription in these states keeps Premium. "past_due" stays Premium while Stripe retries the card;
// if every retry fails Stripe cancels it and the webhook moves the user back to Free.
const PREMIUM_STATUSES: Stripe.Subscription.Status[] = ["active", "trialing", "past_due"];

/**
 * Copies a subscription's current state from Stripe into the user's profile.
 * Always reads the subscription fresh from Stripe, so repeated or out-of-order webhooks
 * end in the same result (idempotent).
 */
export async function syncSubscription(subscriptionId: string) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const premium = PREMIUM_STATUSES.includes(sub.status);
  const periodEnd = sub.items.data[0]?.current_period_end;

  const admin = createAdminClient();
  const update = {
    plan: premium ? "premium" : "free",
    stripe_customer_id: customerId,
    stripe_subscription_id: premium ? sub.id : null,
    plan_renews_at: premium && periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
  };

  // Find the user by the id saved at checkout, falling back to the Stripe customer.
  const userId = sub.metadata.user_id;
  let query = admin.from("profiles").update(update);
  query = userId ? query.eq("id", userId) : query.eq("stripe_customer_id", customerId);
  // An ended subscription only downgrades the user if it is the one on their profile,
  // so a late "deleted" event for an old subscription can't undo a newer one.
  if (!premium) query = query.or(`stripe_subscription_id.eq.${sub.id},stripe_subscription_id.is.null`);

  const { data, error } = await query.select("id");
  if (error) throw new Error(`Profile update failed: ${error.message}`);
  if (premium && !data?.length) throw new Error(`No profile for subscription ${sub.id}`);
}
