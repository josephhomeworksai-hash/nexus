"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui";
import { agoLabel, fullName, hasContactInfo, lastInteraction, type Contact } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function Portfolio() {
  const { contacts, plan, openUpgrade } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [company, setCompany] = useState(params.get("company") ?? "");
  const [area, setArea] = useState(params.get("area") ?? "");
  const [city, setCity] = useState(params.get("city") ?? "");
  const [missingOnly, setMissingOnly] = useState(false);

  const companies = useMemo(() => [...new Set(contacts.map((c) => c.company).filter(Boolean))].sort(), [contacts]);
  const areas = useMemo(() => [...new Set(contacts.flatMap((c) => c.areas))].sort(), [contacts]);
  const cities = useMemo(() => [...new Set(contacts.map((c) => c.city).filter(Boolean))].sort(), [contacts]);
  const missingCount = contacts.filter((c) => !hasContactInfo(c)).length;

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return contacts
      .filter((c) => !company || c.company === company)
      .filter((c) => !area || c.areas.includes(area))
      .filter((c) => !city || c.city === city)
      .filter((c) => !missingOnly || !hasContactInfo(c))
      .filter((c) => {
        if (!needle) return true;
        const hay = [fullName(c), c.company, c.role, c.city, c.relationship, c.howWeMet, c.keyPoints, ...c.areas, ...c.interactions.map((i) => i.notes)]
          .join(" ")
          .toLowerCase();
        return hay.includes(needle);
      })
      .sort((a, b) => ((lastInteraction(a)?.date ?? "") < (lastInteraction(b)?.date ?? "") ? 1 : -1));
  }, [contacts, q, company, area, city, missingOnly]);

  const voice = () => (plan === "premium" ? router.push("/contacts/new?voice=1") : openUpgrade());

  if (contacts.length === 0) {
    return (
      <div className="fade-up mx-auto flex max-w-md flex-col items-center py-20 text-center">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-accent/15 text-accent"><Icon name="users" size={36} /></span>
        <h1 className="mt-7 text-2xl font-semibold tracking-tight">Your portfolio is empty</h1>
        <p className="mt-3 text-muted">Add the first person you want to remember. All you need is a name.</p>
        <Link href="/contacts/new" className="btn btn-primary btn-lg mt-8 w-full sm:w-auto"><Icon name="plus" /> Add contact</Link>
        <button className="btn btn-lg mt-3 w-full sm:w-auto" onClick={voice}><Icon name="mic" className="text-accent" /> Or just tell us about them</button>
      </div>
    );
  }

  const filtering = q || company || area || city || missingOnly;

  return (
    <div className="fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Your portfolio</h1>
          <p className="mt-1.5 text-muted">
            {contacts.length} people · {companies.length} companies · {cities.length} cities · {areas.length} areas
          </p>
        </div>
        <Link href="/contacts/new" className="btn btn-primary sm:hidden"><Icon name="plus" size={16} /> Add contact</Link>
      </div>

      {/* Search + filters */}
      <div className="mt-7 grid gap-3 sm:grid-cols-3 lg:grid-cols-[1fr_190px_190px_170px]">
        <div className="relative sm:col-span-3 lg:col-span-1">
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" />
          <input
            className="input !pl-10"
            placeholder="Search by name, company, notes…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search contacts"
          />
        </div>
        <select className="input" value={company} onChange={(e) => setCompany(e.target.value)} aria-label="Filter by company">
          <option value="">All companies</option>
          {companies.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" value={area} onChange={(e) => setArea(e.target.value)} aria-label="Filter by area">
          <option value="">All areas</option>
          {areas.map((a) => <option key={a}>{a}</option>)}
        </select>
        <select className="input" value={city} onChange={(e) => setCity(e.target.value)} aria-label="Filter by city">
          <option value="">All cities</option>
          {cities.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        {missingCount > 0 && (
          <button
            onClick={() => setMissingOnly((m) => !m)}
            className={`chip chip-warn cursor-pointer !h-7 ${missingOnly ? "!bg-warn/25" : ""}`}
          >
            <Icon name="alert" size={13} /> {missingCount} without contact info
          </button>
        )}
        {filtering && (
          <>
            <span className="text-dim">{list.length} {list.length === 1 ? "result" : "results"}</span>
            <button className="text-accent hover:underline" onClick={() => { setQ(""); setCompany(""); setArea(""); setCity(""); setMissingOnly(false); router.replace("/contacts"); }}>
              Clear filters
            </button>
          </>
        )}
      </div>

      {/* Cards */}
      {list.length === 0 ? (
        <div className="card mt-8 p-12 text-center text-muted">No one matches those filters.</div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c) => <ContactCard key={c.id} c={c} />)}
        </div>
      )}

      {/* Big mic, always at hand (mobile first) */}
      <button
        onClick={voice}
        aria-label="New contact from a voice note"
        className="fixed bottom-20 right-4 z-30 inline-flex h-16 w-16 items-center justify-center rounded-full text-white shadow-2xl transition-transform hover:scale-105 md:bottom-8 md:right-8"
        style={{ background: "linear-gradient(135deg,#7c5cff,#4f8cff)", boxShadow: "0 12px 36px -6px rgba(124,92,255,.8)" }}
      >
        <Icon name="mic" size={26} />
        {plan === "free" && (
          <span className="absolute -right-0.5 -top-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full border border-line2 bg-surface2 text-muted">
            <Icon name="lock" size={12} />
          </span>
        )}
      </button>
    </div>
  );
}

function ContactCard({ c }: { c: Contact }) {
  const last = lastInteraction(c);
  const missing = !hasContactInfo(c);
  return (
    <Link href={`/contacts/${c.id}`} className="card card-hover block min-w-0 p-5">
      <div className="flex items-start gap-3.5">
        <Avatar name={fullName(c)} photo={c.photo} size={52} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-semibold">{fullName(c)}</p>
            {missing && (
              <span title="No contact info yet" className="shrink-0 text-warn"><Icon name="alert" size={15} /></span>
            )}
          </div>
          <p className="truncate text-sm text-muted">
            {[c.role, c.company].filter(Boolean).join(" · ") || <span className="text-dim">No company yet</span>}
          </p>
          {c.city && <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-dim"><Icon name="pin" size={12} /> {c.city}</p>}
        </div>
      </div>
      <div className="mt-4 flex min-h-6 flex-wrap gap-1.5">
        {c.areas.slice(0, 3).map((a) => <span key={a} className="chip">{a}</span>)}
        {c.areas.length > 3 && <span className="chip chip-muted">+{c.areas.length - 3}</span>}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5 text-xs text-dim">
        <span className="flex items-center gap-1.5">
          <Icon name="clock" size={13} />
          {last ? `Last contact ${agoLabel(last.date)}` : "No interactions yet"}
        </span>
        {missing && <span className="text-warn">No contact info</span>}
      </div>
    </Link>
  );
}
