"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GoogleG, Icon } from "@/components/icons";
import { Avatar, Modal } from "@/components/ui";
import { VOICE_LIMIT, VOICE_USED } from "@/lib/data";
import { ACCENTS, setPrefs, usePrefs, type Theme, type View } from "@/lib/prefs";
import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";

export default function Settings() {
  const router = useRouter();
  const { plan, setPlan, openUpgrade, contacts, showToast } = useStore();
  const [panel, setPanel] = useState<null | "portal" | "delete">(null);
  const [confirmText, setConfirmText] = useState("");
  const premium = plan === "premium";
  const prefs = usePrefs();
  const user = useSession();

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
              {premium ? "$39 per year · renews on Dec 16, 2027" : "Unlimited contacts, areas, filters and a timeline for everyone."}
            </p>
          </div>
          {premium ? (
            <button className="btn" onClick={() => setPanel("portal")}><Icon name="external" size={15} /> Manage subscription</button>
          ) : (
            <button className="btn btn-primary" onClick={openUpgrade}>Upgrade to Premium</button>
          )}
        </div>

        {premium ? (
          <div className="mt-6 border-t border-line pt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Voice notes this month</span>
              <span className="tabular-nums">{VOICE_USED} / {VOICE_LIMIT}</span>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-ink/[0.07]">
              <div className="h-full rounded-full" style={{ width: `${(VOICE_USED / VOICE_LIMIT) * 100}%`, background: "var(--accent)" }} />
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

      {panel === "portal" && (
        <Modal title="Manage subscription" onClose={() => setPanel(null)}>
          <div className="mb-4 flex items-center justify-between text-xs text-dim">
            <span>Stripe Customer Portal · simulated</span><span className="chip chip-warn !h-5">Test mode</span>
          </div>
          <div className="rounded-2xl border border-line bg-sunken p-4 text-sm">
            <div className="flex justify-between"><span className="text-muted">Plan</span><span>Premium · yearly</span></div>
            <div className="mt-2 flex justify-between"><span className="text-muted">Next payment</span><span>$39.00 on Dec 16, 2027</span></div>
            <div className="mt-2 flex justify-between"><span className="text-muted">Card</span><span className="tabular-nums">•••• 4242</span></div>
          </div>
          <p className="mt-4 text-sm text-muted">If you cancel, you keep Premium until the end of the period you paid for, then go back to Free. You never lose your contacts.</p>
          <div className="mt-6 flex justify-end gap-2.5">
            <button className="btn" onClick={() => setPanel(null)}>Keep Premium</button>
            <button className="btn btn-danger" onClick={() => { setPlan("free"); setPanel(null); showToast("Subscription cancelled"); }}>Cancel subscription</button>
          </div>
        </Modal>
      )}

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
              disabled={confirmText !== "DELETE"}
              onClick={() => { setPanel(null); showToast("Account deleted (simulated)"); router.push("/"); }}
            >
              Delete everything
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Setting({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-muted">{label}</span>
      {children}
    </div>
  );
}
