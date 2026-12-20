"use client";

// Admin panel: real totals from /api/admin/stats (team emails in ADMIN_EMAILS only).

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui";

type Stats = {
  totals: { users: number; premium: number; free: number; activated: number; newThisWeek: number };
  weeks: { start: string; count: number }[];
  ai30: { voice: number; briefing: number; email: number };
  events: { contacts: number; interactionsManual: number; interactionsVoice: number; aiUses: number };
  users: { name: string; email: string; plan: string; joined: string; aiUses: number }[];
};

const pct = (n: number, total: number) => (total ? `${Math.round((n / total) * 1000) / 10}%` : "0%");
const shortDate = (iso: string, withYear = false) =>
  new Date(withYear ? iso : `${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", ...(withYear ? { year: "numeric" } : {}) });

export default function Admin() {
  const [q, setQ] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [data, setData] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let stop = false;
    fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Stats) => { if (!stop) setData(d); })
      .catch(() => { if (!stop) setFailed(true); });
    return () => { stop = true; };
  }, []);

  if (failed) return <p className="py-24 text-center text-sm text-muted" role="alert">Couldn&apos;t load the admin totals. Reload to try again.</p>;
  if (!data) return <p className="py-24 text-center text-sm text-dim" role="status">Loading totals…</p>;

  const t = data.totals;
  const STATS = [
    { label: "Total users", value: String(t.users), sub: `+${t.newThisWeek} this week`, icon: "users" },
    { label: "Premium", value: String(t.premium), sub: `${pct(t.premium, t.users)} of users`, icon: "sparkle" },
    { label: "Free", value: String(t.free), sub: `${pct(t.free, t.users)} of users`, icon: "users" },
    { label: "Created 3+ contacts", value: pct(t.activated, t.users), sub: "Goal: 60%", icon: "check" },
  ];
  const WEEKS = data.weeks.map((w) => [shortDate(w.start), w.count] as const);
  const max = Math.max(1, ...WEEKS.map((w) => w[1]));
  const AI_USAGE = [
    { label: "Voice notes", value: data.ai30.voice, icon: "mic" },
    { label: "Briefings", value: data.ai30.briefing, icon: "briefcase" },
    { label: "Email drafts", value: data.ai30.email, icon: "mail" },
  ];
  const EVENTS = [
    ["Sign-ups", t.users], ["Contacts", data.events.contacts], ["Interactions added · manual", data.events.interactionsManual],
    ["Interactions added · voice", data.events.interactionsVoice], ["AI uses", data.events.aiUses], ["Premium subscribers", t.premium],
  ] as const;
  const users = data.users
    .filter((u) => (!planFilter || u.plan === planFilter) && `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()))
    .map((u) => [u.name, u.email, u.plan, shortDate(u.joined, true), u.aiUses] as const);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="chip chip-muted mb-3"><Icon name="lock" size={11} /> Team only</span>
          <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
          <p className="mt-1.5 text-muted">Users, subscriptions and AI usage.</p>
        </div>
        <span className="btn cursor-default opacity-70"><Icon name="external" size={15} /> Payments live in the Stripe dashboard</span>
      </div>

      <div className="notice-ai mt-6">
        <Icon name="shield" className="mt-0.5 shrink-0" />
        <span>Admins only see totals. Users&apos; contacts and notes are private and never shown here.</span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="card p-5">
            <div className="flex items-center justify-between text-muted"><span className="text-sm">{s.label}</span><Icon name={s.icon} size={16} /></div>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{s.value}</p>
            <p className="mt-1 text-xs text-dim">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className="card p-5 sm:p-7">
          <h2 className="font-semibold">New sign-ups per week · last 8 weeks</h2>
          <div className="mt-6 flex h-48 items-end gap-2 sm:gap-4">
            {WEEKS.map(([week, n]) => (
              <div key={week} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs text-muted">{n}</span>
                <div className="w-full rounded-t-[4px]" style={{ height: `${Math.max((n / max) * 78, n ? 2 : 0)}%`, background: "var(--accent)" }} />
                <span className="whitespace-nowrap text-[10.5px] text-dim">{week}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5 sm:p-7">
          <h2 className="font-semibold">AI usage · last 30 days</h2>
          <ul className="mt-5 space-y-4">
            {AI_USAGE.map((a) => (
              <li key={a.label} className="flex items-center gap-3.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent"><Icon name={a.icon} /></span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{a.label}</p>
                  <p className="text-xs text-dim">Last 30 days</p>
                </div>
                <span className="text-xl font-semibold">{a.value}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card mt-5 p-5 sm:p-7">
        <h2 className="font-semibold">Totals · all time</h2>
        <div className="mt-4 grid gap-x-10 sm:grid-cols-2">
          {EVENTS.map(([label, n]) => (
            <div key={label} className="flex items-center justify-between border-b border-line py-3 text-sm">
              <span className="text-muted">{label}</span><span className="tabular-nums">{n}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card mt-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Users</h2>
          <div className="flex gap-2.5">
            <input className="input !min-h-9 w-44 sm:w-60" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
            <select className="input !min-h-9 w-32" value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} aria-label="Filter by plan">
              <option value="">All plans</option><option value="free">Free</option><option value="premium">Premium</option>
            </select>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-dim">
                <th className="py-2.5 font-medium">User</th><th className="font-medium">Plan</th><th className="font-medium">Joined</th><th className="text-right font-medium">AI uses</th>
              </tr>
            </thead>
            <tbody>
              {users.map(([name, email, plan, joined, ai]) => (
                <tr key={email} className="border-b border-line last:border-0">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={name} size={32} />
                      <div><p className="font-medium">{name}</p><p className="text-xs text-dim">{email}</p></div>
                    </div>
                  </td>
                  <td><span className={`chip ${plan === "premium" ? "" : "chip-muted"} capitalize`}>{plan}</span></td>
                  <td className="text-muted">{joined}</td>
                  <td className="text-right tabular-nums">{ai}</td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-dim">No users match.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
