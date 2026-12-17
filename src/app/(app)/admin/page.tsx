"use client";

// MOCKUP — invented numbers. Later: restricted to the team's emails and fed by the events table.

import { useState } from "react";
import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui";

const STATS = [
  { label: "Total users", value: "52", sub: "+9 this week", icon: "users" },
  { label: "Premium", value: "4", sub: "7.7% of users", icon: "sparkle" },
  { label: "Free", value: "48", sub: "92.3% of users", icon: "users" },
  { label: "Created 3+ contacts", value: "61%", sub: "Goal: 60%", icon: "check" },
];

const WEEKS = [
  ["Nov 2", 3], ["Nov 9", 5], ["Nov 16", 4], ["Nov 23", 8], ["Nov 30", 11], ["Dec 7", 12], ["Dec 14", 9],
] as const;

const AI_USAGE = [
  { label: "Voice notes", value: 87, icon: "mic", cost: "$1.31" },
  { label: "Briefings", value: 34, icon: "briefcase", cost: "$0.17" },
  { label: "Email drafts", value: 21, icon: "mail", cost: "$0.11" },
];

const EVENTS = [
  ["Sign-ups", 52], ["Contacts created · manual", 214], ["Contacts created · voice", 38], ["Interactions added · manual", 301],
  ["Interactions added · voice", 49], ["Clicked “Upgrade”", 19], ["Payments completed", 4],
] as const;

const USERS = [
  ["Maya Goldberg", "maya.goldberg@gmail.com", "premium", "Dec 14, 2026", 18],
  ["Ethan Park", "ethanpark@gmail.com", "free", "Dec 13, 2026", 0],
  ["Sofia Ramirez", "sofia.rmz@gmail.com", "free", "Dec 12, 2026", 0],
  ["Noah Friedman", "noah.friedman@gmail.com", "premium", "Dec 10, 2026", 31],
  ["Ava Thompson", "ava.thompson@gmail.com", "free", "Dec 9, 2026", 0],
  ["Liam Cohen", "liamcohen@gmail.com", "free", "Dec 7, 2026", 0],
  ["Isabella Rossi", "isa.rossi@gmail.com", "premium", "Dec 3, 2026", 24],
  ["Lucas Almeida", "lucas.almeida@gmail.com", "free", "Nov 29, 2026", 0],
  ["Chloe Bennett", "chloe.bennett@gmail.com", "free", "Nov 27, 2026", 0],
  ["Daniel Azoulay", "d.azoulay@gmail.com", "premium", "Nov 21, 2026", 14],
  ["Grace Liu", "graceliu@gmail.com", "free", "Nov 18, 2026", 0],
  ["Marcus Johnson", "marcus.j@gmail.com", "free", "Nov 12, 2026", 0],
] as const;

export default function Admin() {
  const [q, setQ] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const max = Math.max(...WEEKS.map((w) => w[1]));
  const users = USERS.filter((u) => (!planFilter || u[2] === planFilter) && `${u[0]} ${u[1]}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="fade-up">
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
          <h2 className="font-semibold">New sign-ups per week</h2>
          <div className="mt-6 flex h-48 items-end gap-2 sm:gap-4">
            {WEEKS.map(([week, n]) => (
              <div key={week} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs text-muted">{n}</span>
                <div className="w-full rounded-t-lg" style={{ height: `${(n / max) * 78}%`, background: "linear-gradient(180deg,#7c5cff,rgba(79,140,255,.35))" }} />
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
                  <p className="text-xs text-dim">≈ {a.cost} in OpenAI cost</p>
                </div>
                <span className="text-xl font-semibold">{a.value}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card mt-5 p-5 sm:p-7">
        <h2 className="font-semibold">Tracked events · all time</h2>
        <div className="mt-4 grid gap-x-10 sm:grid-cols-2">
          {EVENTS.map(([label, n]) => (
            <div key={label} className="flex items-center justify-between border-b border-line py-3 text-sm">
              <span className="text-muted">{label}</span><span className="font-mono">{n}</span>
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
                  <td className="text-right font-mono">{ai}</td>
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
