"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleG, Icon } from "@/components/icons";
import { goToStripe } from "@/components/shell";
import { Avatar, Modal } from "@/components/ui";
import { VOICE_LIMIT } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";
import { ACCENTS, setPrefs, usePrefs, type Theme, type View } from "@/lib/prefs";
import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";

export default function Settings() {
  const router = useRouter();
  const { plan, refreshPlan, openUpgrade, contacts, showToast } = useStore();
  const [panel, setPanel] = useState<null | "delete">(null);
  const [opening, setOpening] = useState(false);
  const [sub, setSub] = useState<Subscription | null>(null);
  const checkout = useSearchParams().get("checkout");
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const deleteAccount = async () => {
    setDeleting(true);
    const res = await fetch("/api/account", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: "DELETE" }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => ({}))) as { error?: string } | undefined;
    if (!res?.ok) {
      setDeleting(false);
      showToast(data?.error ?? "We couldn't delete your account. Please try again.");
      return;
    }
    router.replace("/");
    router.refresh();
  };
  const premium = plan === "premium";
  const prefs = usePrefs();
  const user = useSession();

  // Back from Stripe: the webhook may land a moment after the redirect, so check the plan a few times.
  useEffect(() => {
    let stop = false;
    (async () => {
      if (checkout === "cancelled") showToast("Payment cancelled. You're still on Free.");
      const tries = checkout === "success" ? 10 : 1;
      for (let i = 0; i < tries && !stop; i++) {
        if ((await refreshPlan()) === "premium") {
          if (checkout === "success") showToast("Payment received. You're Premium!");
          break;
        }
        if (i < tries - 1) await new Promise((r) => setTimeout(r, 1500));
      }
      if (checkout && !stop) router.replace("/settings");
    })();
    return () => { stop = true; };
  }, [checkout, refreshPlan, showToast, router]);

  // Voice notes used this month (rows in ai_usage; the server enforces the limit).
  const [voiceUsed, setVoiceUsed] = useState<number | null>(null);
  useEffect(() => {
    if (!premium) return;
    let stop = false;
    const now = new Date();
    const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
    createClient()
      .from("ai_usage")
      .select("id", { count: "exact", head: true })
      .in("kind", ["voice_contact", "voice_interaction"])
      .gte("created_at", since)
      .then(({ count }) => { if (!stop) setVoiceUsed(count ?? 0); });
    return () => { stop = true; };
  }, [premium]);

  // Price and renewal date, straight from Stripe.
  useEffect(() => {
    if (!premium) return;
    let stop = false;
    fetch("/api/billing")
      .then((r) => r.json() as Promise<{ subscription: Subscription | null }>)
      .then((d) => { if (!stop) setSub(d.subscription); })
      .catch(() => {});
    return () => { stop = true; };
  }, [premium]);

  const manage = async () => {
    setOpening(true);
    const problem = await goToStripe("/api/portal");
    if (problem) {
      showToast(problem);
      setOpening(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>

      {/* Account */}
      <section className="card mt-7 p-5 sm:p-7">
        <h2 className="font-semibold">Account</h2>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} photo={user.avatarUrl ?? undefined} size={52} />
            <div>
              <p className="font-medium">{user.name}</p>
              <p className="text-sm text-muted">{user.email}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-dim"><GoogleG size={12} /> Signed in with Google</p>
            </div>
          </div>
          <form action="/auth/signout" method="post">
            <button type="submit" className="btn"><Icon name="logout" size={16} /> Log out</button>
          </form>
        </div>
      </section>

      {/* Appearance */}
      <section className="card mt-5 p-5 sm:p-7">
        <h2 className="font-semibold">Appearance</h2>
        <p className="mt-1 text-sm text-muted">Saved on this device.</p>

        <div className="mt-6 space-y-6">
          <Setting label="Theme">
            <div className="seg" role="group" aria-label="Theme">
              {([["dark", "Dark"], ["light", "Light"], ["system", "Match my device"]] as [Theme, string][]).map(([id, label]) => (
                <button key={id} type="button" aria-pressed={prefs.theme === id} onClick={() => setPrefs({ theme: id })}>{label}</button>
              ))}
            </div>
          </Setting>

          <Setting label="Accent color">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Accent color">
              {ACCENTS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={prefs.accent === a.id}
                  onClick={() => setPrefs({ accent: a.id })}
                  className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-sm transition-colors ${prefs.accent === a.id ? "border-ink/40 text-ink" : "border-line text-muted hover:text-ink"}`}
                >
                  <span className="h-3.5 w-3.5 rounded-full" style={{ background: a.swatch }} />
                  {a.label}
                </button>
              ))}
            </div>
          </Setting>

          <Setting label="Show my portfolio as">
            <div className="seg" role="group" aria-label="Portfolio view">
              {([["cards", "Cards", "grid"], ["list", "List", "list"]] as [View, string, string][]).map(([id, label, icon]) => (
                <button key={id} type="button" aria-pressed={prefs.view === id} onClick={() => setPrefs({ view: id })}>
                  <Icon name={icon} size={14} /> {label}
                </button>
              ))}
            </div>
          </Setting>
        </div>
      </section>

      {/* Plan */}
      <section className="card mt-5 p-5 sm:p-7" >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-semibold">Plan</h2>
            <p className="mt-3 flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
              {premium ? "Premium" : "Free"}
              {premium && <span className="chip chip-ok">Active</span>}
            </p>
            <p className="mt-1.5 text-sm text-muted">
              {premium ? describe(sub) : "Unlimited contacts, areas, filters and a timeline for everyone."}
            </p>
          </div>
          {premium ? (
            <button className="btn" onClick={manage} disabled={opening}><Icon name="external" size={15} /> {opening ? "Opening Stripe…" : "Manage subscription"}</button>
          ) : (
            <button className="btn btn-primary" onClick={openUpgrade}>Upgrade to Premium</button>
          )}
        </div>

        {premium ? (
          <div className="mt-6 border-t border-line pt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Voice notes this month</span>
              <span className="tabular-nums">{voiceUsed ?? "…"} / {VOICE_LIMIT}</span>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-ink/[0.07]">
              <div className="h-full rounded-full" style={{ width: `${((voiceUsed ?? 0) / VOICE_LIMIT) * 100}%`, background: "var(--accent)" }} />
            </div>
            <p className="mt-2 text-xs text-dim">Up to 4 minutes per note. Resets on the 1st of each month.</p>
          </div>
        ) : (
          <ul className="mt-6 grid gap-2.5 border-t border-line pt-5 text-sm text-muted sm:grid-cols-2">
            {["Voice notes: create contacts by talking", "Voice notes on any profile", "Briefing before a meeting", "AI email drafts → Gmail", "Portfolio insights dashboard"].map((f) => (
              <li key={f} className="flex gap-2"><Icon name="lock" size={14} className="mt-0.5 shrink-0 text-dim" /> {f}</li>
            ))}
          </ul>
        )}
      </section>

      {/* Privacy */}
      <section className="card mt-5 p-5 sm:p-7">
        <h2 className="font-semibold">Your data</h2>
        <ul className="mt-4 space-y-2.5 text-sm text-muted">
          <li className="flex gap-2.5"><Icon name="shield" size={16} className="mt-0.5 shrink-0 text-ok" /> Only you can see your {contacts.length} contacts and your notes.</li>
          <li className="flex gap-2.5"><Icon name="shield" size={16} className="mt-0.5 shrink-0 text-ok" /> Voice note audio is never stored.</li>
        </ul>
        <p className="mt-4 text-sm text-dim">
          Read our <Link href="/privacy" className="text-accent hover:underline">Privacy Policy</Link> and <Link href="/terms" className="text-accent hover:underline">Terms</Link>.
        </p>
      </section>

      {/* Danger zone */}
      <section className="card mt-5 p-5 sm:p-7" style={{ borderColor: "color-mix(in oklab, var(--danger) 30%, transparent)" }}>
        <h2 className="font-semibold text-danger">Delete account</h2>
        <p className="mt-2 text-sm text-muted">
          Permanently deletes your account, contacts, interactions and photos{premium ? ", and cancels your subscription" : ""}.
        </p>
        <button className="btn btn-danger mt-4" onClick={() => { setConfirmText(""); setPanel("delete"); }}><Icon name="trash" size={15} /> Delete account</button>
      </section>

      {panel === "delete" && (
        <Modal title="Delete your account?" onClose={() => setPanel(null)}>
          <p className="text-sm text-muted">
            This permanently deletes your {contacts.length} contacts, every interaction and photo, and your account. It cannot be undone.
          </p>
          <label className="mt-5 block">
            <span className="label">Type DELETE to confirm</span>
            <input className="input tabular-nums" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="DELETE" />
          </label>
          <div className="mt-6 flex justify-end gap-2.5">
            <button className="btn" onClick={() => setPanel(null)}>Cancel</button>
            <button
              className="btn btn-danger disabled:cursor-not-allowed disabled:opacity-40"
              disabled={confirmText !== "DELETE" || deleting}
              onClick={() => void deleteAccount()}
            >
              {deleting ? "Deleting…" : "Delete everything"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

type Subscription = { interval: string | null; amount: number | null; periodEnd: string | null; cancelAtPeriodEnd: boolean };

function describe(sub: Subscription | null) {
  if (!sub) return "Premium features unlocked.";
  const price = sub.amount != null ? `$${(sub.amount / 100).toFixed(sub.amount % 100 ? 2 : 0)}` : "";
  const per = sub.interval === "year" ? "per year" : sub.interval === "month" ? "per month" : "";
  const date = sub.periodEnd
    ? new Date(sub.periodEnd).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "";
  const when = date ? (sub.cancelAtPeriodEnd ? ` · ends on ${date}, then back to Free` : ` · renews on ${date}`) : "";
  return `${price} ${per}${when}`.trim();
}

function Setting({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-muted">{label}</span>
      {children}
    </div>
  );
}
