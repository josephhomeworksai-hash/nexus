"use client";

import Link from "next/link";
import { useState } from "react";
import { GoogleButton } from "@/components/google-button";
import { Icon } from "@/components/icons";

const FREE = [
  "Unlimited contacts with photo",
  "Areas, filters and search",
  "Log interactions by hand",
  "Timeline for every person",
];
const PREMIUM = [
  "Everything in Free",
  "Voice notes: create a contact by talking",
  "Voice notes: add a conversation to any profile",
  "Briefing before a meeting",
  "Portfolio insights: who you know by area, company and city",
  "AI email drafts that open in Gmail",
];

export default function Pricing() {
  const [yearly, setYearly] = useState(true);
  return (
    <section className="relative mx-auto max-w-4xl px-5 py-16 sm:py-24">
      <div className="relative text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Simple pricing</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">Keep your whole network for free. Pay only if you want the AI to do the typing.</p>
        <div className="mt-8 inline-flex rounded-full border border-line2 bg-ink/[0.03] p-1 text-sm">
          {[false, true].map((y) => (
            <button
              key={String(y)}
              onClick={() => setYearly(y)}
              className={`rounded-full px-4 py-1.5 transition-colors ${yearly === y ? "bg-ink/10 text-ink" : "text-muted"}`}
            >
              {y ? "Yearly · save 35%" : "Monthly"}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-12 grid gap-5 md:grid-cols-2">
        <div className="card p-7">
          <h2 className="text-lg font-semibold">Free</h2>
          <p className="mt-4"><span className="text-5xl font-semibold tracking-tight">$0</span></p>
          <p className="mt-1 text-sm text-dim">Forever</p>
          <GoogleButton className="btn btn-google mt-7 w-full" iconSize={16} />
          <ul className="mt-7 space-y-3 text-sm">
            {FREE.map((f) => (
              <li key={f} className="flex gap-2.5 text-muted"><Icon name="check" size={16} className="mt-0.5 shrink-0 text-ok" /> {f}</li>
            ))}
          </ul>
        </div>

        <div className="card relative p-7" style={{ borderColor: "var(--accent)" }}>
          <span className="chip absolute right-6 top-6">AI included</span>
          <h2 className="text-lg font-semibold">Premium</h2>
          <p className="mt-4">
            <span className="text-5xl font-semibold tracking-tight">{yearly ? "$39" : "$4.99"}</span>
            <span className="ml-1.5 text-muted">/ {yearly ? "year" : "month"}</span>
          </p>
          <p className="mt-1 text-sm text-dim">{yearly ? "That's $3.25 a month" : "Or $39 billed yearly"}</p>
          <Link href="/settings" className="btn btn-primary mt-7 w-full">Get Premium</Link>
          <ul className="mt-7 space-y-3 text-sm">
            {PREMIUM.map((f) => (
              <li key={f} className="flex gap-2.5 text-muted"><Icon name="check" size={16} className="mt-0.5 shrink-0 text-accent" /> {f}</li>
            ))}
          </ul>
        </div>
      </div>

      <p className="relative mt-8 text-center text-sm text-dim">
        No free trial. Prices in USD. Voice notes: up to 4 minutes each, 100 per month. Cancel anytime from Settings.
      </p>
    </section>
  );
}
