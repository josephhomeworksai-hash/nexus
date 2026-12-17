"use client";

// Portfolio insights — everything is computed live from the user's own contacts. Premium only.

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui";
import {
  TODAY, TYPE_ICON, agoLabel, daysSince, fmtDate, fullName, hasContactInfo, lastInteraction, parseDate,
  type Contact, type InteractionType,
} from "@/lib/data";
import { useStore } from "@/lib/store";

type Row = { label: string; value: number; href?: string; icon?: string };

function countBy(items: string[]): Row[] {
  const m = new Map<string, number>();
  items.forEach((k) => m.set(k, (m.get(k) ?? 0) + 1));
  return [...m.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
}

function useInsights(contacts: Contact[]) {
  return useMemo(() => {
    const interactions = contacts.flatMap((c) => c.interactions);
    const link = (key: string) => (r: Row) => ({ ...r, href: `/contacts?${key}=${encodeURIComponent(r.label)}` });

    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - 5 + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return { key, label: d.toLocaleDateString("en-US", { month: "short" }), value: interactions.filter((x) => x.date.startsWith(key)).length };
    });

    const buckets: Row[] = [
      { label: "Under 30 days", value: 0 },
      { label: "30–90 days", value: 0 },
      { label: "90–180 days", value: 0 },
      { label: "Over 180 days", value: 0 },
      { label: "Never logged", value: 0 },
    ];
    contacts.forEach((c) => {
      const last = lastInteraction(c);
      if (!last) return buckets[4].value++;
      const d = daysSince(last.date);
      buckets[d < 30 ? 0 : d < 90 ? 1 : d < 180 ? 2 : 3].value++;
    });

    const goingCold = contacts
      .map((c) => ({ c, last: lastInteraction(c) }))
      .filter(({ last }) => !last || daysSince(last.date) >= 30)
      .sort((a, b) => (a.last ? daysSince(b.last?.date ?? "1900-01-01") - daysSince(a.last.date) : -1))
      .slice(0, 5);

    const followUps = contacts
      .filter((c) => c.followUpDate)
      .sort((a, b) => (a.followUpDate < b.followUpDate ? -1 : 1))
      .slice(0, 5);

    return {
      total: contacts.length,
      companies: new Set(contacts.map((c) => c.company).filter(Boolean)).size,
      cities: new Set(contacts.map((c) => c.city).filter(Boolean)).size,
      recent: interactions.filter((x) => daysSince(x.date) <= 30).length,
      missing: contacts.filter((c) => !hasContactInfo(c)).length,
      byArea: countBy(contacts.flatMap((c) => c.areas)).map(link("area")),
      byCompany: countBy(contacts.map((c) => c.company).filter(Boolean)).map(link("company")),
      byCity: countBy(contacts.map((c) => c.city).filter(Boolean)).map(link("city")),
      noCity: contacts.filter((c) => !c.city).length,
      byType: countBy(interactions.map((x) => x.type)).map((r) => ({ ...r, icon: TYPE_ICON[r.label as InteractionType] })),
      months,
      buckets,
      goingCold,
      followUps,
    };
  }, [contacts]);
}

export default function InsightsPage() {
  const { contacts, plan, openUpgrade } = useStore();
  const s = useInsights(contacts);
  const locked = plan !== "premium";

  return (
    <div className="fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Insights</h1>
          <p className="mt-1.5 text-muted">Your portfolio of people, by the numbers.</p>
        </div>
        <span className="chip"><Icon name="sparkle" size={12} /> Premium</span>
      </div>

      <div className="relative mt-7">
        <div className={locked ? "pointer-events-none select-none blur-[6px]" : undefined} aria-hidden={locked || undefined}>
          {s.total === 0 ? (
            <div className="card flex flex-col items-center p-14 text-center">
              <Icon name="chart" size={32} className="text-accent" />
              <p className="mt-4 font-semibold">Nothing to measure yet</p>
              <p className="mt-1.5 text-sm text-muted">Add a few contacts and your stats show up here.</p>
              <Link href="/contacts/new" className="btn btn-primary mt-6"><Icon name="plus" size={15} /> Add contact</Link>
            </div>
          ) : (
            <Dashboard s={s} />
          )}
        </div>

        {locked && (
          <div className="absolute inset-0 flex items-start justify-center pt-16 sm:pt-24">
            <div className="card pop mx-4 max-w-sm bg-surface p-7 text-center shadow-2xl">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent"><Icon name="chart" size={22} /></span>
              <h2 className="mt-4 text-lg font-semibold">Insights is a Premium feature</h2>
              <p className="mt-2 text-sm text-muted">See who you know by area, company and city, how active your network is and which relationships are going cold.</p>
              <button className="btn btn-primary mt-6 w-full" onClick={openUpgrade}><Icon name="sparkle" size={15} /> Upgrade to Premium</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Dashboard({ s }: { s: ReturnType<typeof useInsights> }) {
  const maxMonth = Math.max(1, ...s.months.map((m) => m.value));
  return (
    <div className="space-y-5">
      {/* KPI tiles */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Tile label="People" value={s.total} icon="users" />
        <Tile label="Companies" value={s.companies} icon="briefcase" />
        <Tile label="Cities" value={s.cities} icon="pin" />
        <Tile label="Conversations" value={s.recent} sub="last 30 days" icon="clock" />
        <Tile
          label="Missing contact info"
          value={s.missing}
          sub={`${Math.round((s.missing / s.total) * 100)}% of people`}
          icon="alert"
          href={s.missing ? "/contacts" : undefined}
          className="col-span-2 lg:col-span-1"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="By area" note="A person counts in each of their areas. Tap a bar to see them.">
          <BarList rows={s.byArea} initial={8} />
        </Panel>
        <div className="space-y-5">
          <Panel title="By company"><BarList rows={s.byCompany} initial={6} /></Panel>
          <Panel title="By city" note={s.noCity ? `${s.noCity} ${s.noCity === 1 ? "person has" : "people have"} no city yet.` : undefined}>
            <BarList rows={s.byCity} initial={6} />
          </Panel>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Conversations per month" note="Every interaction you logged, last 6 months.">
          <div className="mt-2 flex h-44 items-end gap-3">
            {s.months.map((m) => (
              <div key={m.key} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs tabular-nums text-muted">{m.value}</span>
                <div
                  className="w-full max-w-12 rounded-t-[4px] bg-accent transition-opacity group-hover:opacity-80"
                  style={{ height: `${Math.max((m.value / maxMonth) * 78, m.value ? 4 : 1)}%`, opacity: m.value ? undefined : 0.25 }}
                />
                <span className="text-[11px] text-dim">{m.label}</span>
                <span className="pointer-events-none absolute bottom-full mb-1 hidden whitespace-nowrap rounded-lg border border-line2 bg-surface2 px-2.5 py-1.5 text-xs shadow-xl group-hover:block">
                  {m.label}: {m.value} {m.value === 1 ? "conversation" : "conversations"}
                </span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="How you meet" note="Interactions by type.">
          <BarList rows={s.byType} initial={6} />
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <Panel title="Last time you talked" note="How fresh each relationship is.">
          <BarList rows={s.buckets} initial={5} keepOrder />
        </Panel>
        <Panel title="Going cold" note="Over 30 days since you last talked.">
          {s.goingCold.length === 0 ? (
            <p className="mt-2 text-sm text-dim">Everyone heard from you this month. Nice.</p>
          ) : (
            <ul className="mt-1 divide-y divide-line">
              {s.goingCold.map(({ c, last }) => (
                <li key={c.id}>
                  <Link href={`/contacts/${c.id}`} className="flex items-center gap-3 py-2.5 hover:text-accent">
                    <Avatar name={fullName(c)} photo={c.photo} size={34} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{fullName(c)}</span>
                      <span className="block truncate text-xs text-dim">{c.company || "No company"}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted">{last ? agoLabel(last.date) : "Never logged"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Upcoming follow-ups">
        {s.followUps.length === 0 ? (
          <p className="mt-2 text-sm text-dim">No follow-ups with a date. Add one from any profile.</p>
        ) : (
          <ul className="mt-1 divide-y divide-line">
            {s.followUps.map((c) => {
              const overdue = parseDate(c.followUpDate) < TODAY;
              return (
                <li key={c.id}>
                  <Link href={`/contacts/${c.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 hover:text-accent">
                    <Avatar name={fullName(c)} photo={c.photo} size={34} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{fullName(c)}</span>
                      <span className="block text-sm text-muted">{c.nextFollowUp || "Follow up"}</span>
                    </span>
                    <span className={`chip ${overdue ? "chip-warn" : "chip-muted"} shrink-0`}>
                      {overdue && <Icon name="alert" size={11} />} {overdue ? "Overdue · " : "By "}{fmtDate(c.followUpDate)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function Tile({ label, value, sub, icon, href, className = "" }: { label: string; value: number; sub?: string; icon: string; href?: string; className?: string }) {
  const body = (
    <>
      <div className="flex items-center justify-between text-muted"><span className="text-sm">{label}</span><Icon name={icon} size={16} /></div>
      <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      {sub && <p className="mt-1 text-xs text-dim">{sub}</p>}
    </>
  );
  return href ? (
    <Link href={href} className={`card card-hover block p-5 ${className}`}>{body}</Link>
  ) : (
    <div className={`card p-5 ${className}`}>{body}</div>
  );
}

function Panel({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="font-semibold">{title}</h2>
      {note && <p className="mt-0.5 text-xs text-dim">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Single-series horizontal bars: one hue, value labels in text color, whole row is the hit target. */
function BarList({ rows, initial, keepOrder }: { rows: Row[]; initial: number; keepOrder?: boolean }) {
  const [all, setAll] = useState(false);
  if (rows.length === 0) return <p className="text-sm text-dim">No data yet.</p>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  const shown = all || keepOrder ? rows : rows.slice(0, initial);
  return (
    <div>
      <ul className="space-y-0.5">
        {shown.map((r) => {
          const inner = (
            <>
              <span className="flex w-[42%] min-w-0 shrink-0 items-center gap-2 text-sm text-muted">
                {r.icon && <Icon name={r.icon} size={14} className="shrink-0 text-dim" />}
                <span className="truncate" title={r.label}>{r.label}</span>
              </span>
              <span className="relative h-2.5 flex-1">
                <span
                  className="absolute inset-y-0 left-0 rounded-r-[4px] bg-accent"
                  style={{ width: `${(r.value / max) * 100}%`, minWidth: r.value ? 4 : 0, opacity: r.value ? 1 : 0 }}
                />
              </span>
              <span className="w-7 shrink-0 text-right text-sm tabular-nums">{r.value}</span>
            </>
          );
          return (
            <li key={r.label}>
              {r.href ? (
                <Link href={r.href} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/[0.05]" title={`${r.label}: ${r.value} — see them`}>
                  {inner}
                </Link>
              ) : (
                <div className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/[0.05]" title={`${r.label}: ${r.value}`}>
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {!keepOrder && rows.length > initial && (
        <button className="mt-2 text-sm text-accent hover:underline" onClick={() => setAll((a) => !a)}>
          {all ? "Show less" : `Show all ${rows.length}`}
        </button>
      )}
    </div>
  );
}
