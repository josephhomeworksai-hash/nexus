"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";
import { GoogleButton } from "./google-button";
import { Icon, Logo } from "./icons";
import { Avatar, Modal } from "./ui";

/* ---------- Public pages (landing, pricing, legal) ---------- */

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/"><Logo /></Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link href="/pricing" className="btn btn-ghost btn-sm">Pricing</Link>
            <GoogleButton className="btn btn-google btn-sm sm:!h-10 sm:!px-4" iconSize={16}>
              <span className="hidden sm:inline">Continue with Google</span><span className="sm:hidden">Sign in</span>
            </GoogleButton>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-dim sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3"><Logo size={22} /></div>
          <div className="flex flex-wrap gap-5">
            <Link href="/pricing" className="hover:text-ink">Pricing</Link>
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
            <span>© 2026 · For ages 18+</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ---------- Private app ---------- */

const NAV = [
  { href: "/contacts", label: "Portfolio", icon: "users" },
  { href: "/insights", label: "Insights", icon: "chart" },
  { href: "/settings", label: "Settings", icon: "gear" },
  { href: "/admin", label: "Admin", icon: "shield" },
];

function useNav() {
  const { isAdmin } = useSession();
  return isAdmin ? NAV : NAV.filter((n) => n.href !== "/admin");
}

function TopNav() {
  const path = usePathname();
  const nav = useNav();
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {nav.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${path.startsWith(n.href) ? "bg-ink/[0.07] text-ink" : "text-muted hover:text-ink"}`}
        >
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

function BottomNav() {
  const path = usePathname();
  const nav = useNav();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-line bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      {nav.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] ${path.startsWith(n.href) ? "text-ink" : "text-dim"}`}
        >
          <Icon name={n.icon} size={20} />
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { plan, openUpgrade } = useStore();
  const user = useSession();
  return (
    <div className="min-h-screen pb-28">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
          <div className="flex items-center gap-6">
            <Link href="/contacts" className="shrink-0">
              <Logo />
            </Link>
            <Suspense><TopNav /></Suspense>
          </div>
          <div className="flex items-center gap-2">
            {plan === "free" ? (
              <button className="btn btn-sm" onClick={openUpgrade}>
                Upgrade
              </button>
            ) : (
              <span className="chip">Premium</span>
            )}
            <Link href="/contacts/new" className="btn btn-primary btn-sm hidden sm:inline-flex">
              <Icon name="plus" size={15} /> Add contact
            </Link>
            <Link href="/settings" aria-label="Account">
              <Avatar name={user.name} photo={user.avatarUrl ?? undefined} size={34} />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-5 sm:py-10"><Suspense>{children}</Suspense></main>

      <Suspense><BottomNav /></Suspense>
    </div>
  );
}

/* ---------- Global overlays: toast, fake Stripe checkout, mockup controls ---------- */

export function Overlays() {
  const { toast, upgradeOpen } = useStore();
  return (
    <>
      {upgradeOpen && <UpgradeModal />}
      <MockBar />
      {toast && (
        <div className="pop fixed left-1/2 top-20 z-[60] -translate-x-1/2 rounded-full border border-line2 bg-surface2 px-4 py-2 text-sm shadow-xl">
          <span className="flex items-center gap-2"><Icon name="check" size={15} className="text-ok" /> {toast}</span>
        </div>
      )}
    </>
  );
}

function UpgradeModal() {
  const { closeUpgrade, setPlan, showToast } = useStore();
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");
  const [paying, setPaying] = useState(false);

  const pay = () => {
    setPaying(true);
    setTimeout(() => {
      setPlan("premium");
      closeUpgrade();
      showToast("Payment received — you're Premium");
    }, 1300);
  };

  return (
    <Modal title="Upgrade to Premium" onClose={closeUpgrade}>
      <p className="text-sm text-muted">Unlock voice notes, meeting briefings, AI email drafts and portfolio insights.</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {([
          ["monthly", "$4.99", "per month"],
          ["yearly", "$39", "per year · save 35%"],
        ] as const).map(([id, price, sub]) => (
          <button
            key={id}
            onClick={() => setBilling(id)}
            className={`rounded-2xl border p-4 text-left transition-colors ${billing === id ? "border-accent bg-accent/10" : "border-line2 hover:border-line2 hover:bg-ink/[0.03]"}`}
          >
            <span className="text-xs capitalize text-muted">{id}</span>
            <span className="mt-1 block text-2xl font-semibold">{price}</span>
            <span className="text-xs text-dim">{sub}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-sunken p-4">
        <div className="mb-3 flex items-center justify-between text-xs text-dim">
          <span>Stripe Checkout · simulated</span>
          <span className="chip chip-warn !h-5">Test mode</span>
        </div>
        <div className="space-y-2.5">
          <input className="input tabular-nums" readOnly value="4242 4242 4242 4242" aria-label="Test card number" />
          <div className="grid grid-cols-2 gap-2.5">
            <input className="input tabular-nums" readOnly value="12 / 34" aria-label="Expiry" />
            <input className="input tabular-nums" readOnly value="123" aria-label="CVC" />
          </div>
        </div>
        <p className="mt-3 text-xs text-dim">In the real app this is Stripe&apos;s own payment page. Your card never touches our servers.</p>
      </div>

      <button className="btn btn-primary btn-lg mt-5 w-full" onClick={pay} disabled={paying}>
        {paying ? "Processing…" : `Pay ${billing === "yearly" ? "$39.00" : "$4.99"}`}
      </button>
      <p className="mt-3 text-center text-xs text-dim">No free trial. Cancel anytime from Settings.</p>
    </Modal>
  );
}

function MockBar() {
  const { plan, setPlan, resetData, clearData, contacts } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-16 left-3 z-40 md:bottom-4 md:left-4">
      {open && (
        <div className="pop mb-2 w-60 rounded-2xl border border-line2 bg-surface2 p-3 text-xs shadow-2xl">
          <p className="mb-2 font-semibold text-muted">Mockup controls</p>
          <p className="mb-1.5 text-dim">View the app as</p>
          <div className="mb-3 grid grid-cols-2 gap-1.5">
            {(["free", "premium"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPlan(p)}
                className={`rounded-lg border px-2 py-1.5 capitalize ${plan === p ? "border-accent bg-accent/15 text-ink" : "border-line text-muted"}`}
              >
                {p}
              </button>
            ))}
          </div>
          <p className="mb-1.5 text-dim">Sample data</p>
          <div className="grid grid-cols-2 gap-1.5">
            <button onClick={clearData} className="rounded-lg border border-line px-2 py-1.5 text-muted hover:text-ink">
              Empty state
            </button>
            <button onClick={resetData} className="rounded-lg border border-line px-2 py-1.5 text-muted hover:text-ink">
              Reset ({contacts.length})
            </button>
          </div>
          <p className="mt-3 leading-relaxed text-dim">Sample data only. Login, payments, microphone and AI are simulated.</p>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-full border border-warn/40 bg-surface2 px-3 py-1.5 text-[11px] font-medium text-warn shadow-lg"
      >
        <Icon name="bolt" size={12} /> Mockup · {plan === "free" ? "Free" : "Premium"}
      </button>
    </div>
  );
}
