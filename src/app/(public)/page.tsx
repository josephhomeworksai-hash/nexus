import Link from "next/link";
import { GoogleG, Icon } from "@/components/icons";
import { Avatar } from "@/components/ui";

const STEPS = [
  { icon: "users", title: "Meet someone", text: "A coffee chat, a recruiting night, a friend of a friend. It happens every week." },
  { icon: "mic", title: "Talk for 30 seconds", text: "Say how you met and what you talked about. AI builds the full profile for you to review." },
  { icon: "search", title: "Find them in seconds", text: "Filter by company or area. “Who do I know at BCG?” finally has an answer." },
];

const FEATURES = [
  { icon: "users", title: "Context, not just contacts", text: "How you met, what you talked about, what they care about. The story of every relationship." },
  { icon: "mic", title: "Capture by voice", text: "Create a whole contact or log a meeting just by talking, in English, Spanish or both.", premium: true },
  { icon: "filter", title: "Built for introductions", text: "One person can sit in several areas. Real Estate and Finance? They show up in both." },
  { icon: "clock", title: "A timeline for everyone", text: "Every coffee, call and lunch in order. See the last time you spoke and how often." },
  { icon: "briefcase", title: "Walk in prepared", text: "One tap gives you a short briefing on the person and your past conversations.", premium: true },
  { icon: "mail", title: "Follow up without effort", text: "AI drafts a personal email from your notes and opens it in Gmail, ready to send.", premium: true },
  { icon: "shield", title: "Private by default", text: "Only you can see your contacts and notes. Voice note audio is never stored.", premium: false },
  { icon: "chart", title: "See your network at a glance", text: "How many people you know in Private Equity, at BCG or in New York, how active you are and who is going cold.", premium: true },
];

export default function Landing() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-24">
          <div>
            <h1 className="text-[46px] font-bold leading-[0.98] tracking-[-0.03em] sm:text-7xl">
              Remember everyone you meet.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              NEXUS keeps every professional relationship in one place: who they are, how you met and
              what you talked about. Find the right person in seconds when you need them.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/contacts" className="btn btn-google btn-lg">
                <GoogleG /> Continue with Google
              </Link>
              <Link href="/pricing" className="btn btn-lg">See pricing</Link>
            </div>
            <p className="mt-4 text-sm text-dim">Free forever for unlimited contacts. Premium is $4.99/month.</p>
          </div>

          {/* Product preview */}
          <div className="relative">
            <div className="card p-5 pb-12 shadow-2xl sm:p-6 sm:pb-12">
              <div className="flex items-center gap-4">
                <Avatar name="Daniel Katz" size={56} />
                <div>
                  <p className="text-lg font-semibold">Daniel Katz</p>
                  <p className="text-sm text-muted">Equities Analyst at Goldman Sachs</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <span className="chip">Finance</span><span className="chip">Equities</span><span className="chip">Trading</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-line bg-sunken p-3">
                  <p className="text-xs text-dim">Last contact</p><p className="mt-0.5 font-medium">12 days ago</p>
                </div>
                <div className="rounded-xl border border-line bg-sunken p-3">
                  <p className="text-xs text-dim">Conversations</p><p className="mt-0.5 font-medium">3</p>
                </div>
              </div>
              <div className="mt-5 space-y-4 border-l border-line2 pl-5">
                {[
                  ["coffee", "Coffee · Dec 4", "Walked me through a day on the Equities desk. Offered to look at my resume."],
                  ["phone", "Phone call · Oct 21", "Sales vs. research. Read the weekly market notes before interviews."],
                ].map(([icon, title, text]) => (
                  <div key={title} className="relative">
                    <span className="absolute -left-[33px] top-0 inline-flex h-6 w-6 items-center justify-center rounded-full border border-line2 bg-surface2 text-accent">
                      <Icon name={icon} size={13} />
                    </span>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-sm text-muted">{text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="card absolute -bottom-14 -left-6 hidden items-center gap-3 bg-surface2 px-4 py-3 shadow-2xl sm:flex">
              <span className="breathe inline-flex h-10 w-10 items-center justify-center rounded-full text-on-accent" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                <Icon name="mic" />
              </span>
              <div>
                <p className="text-sm font-medium">“Had coffee with Daniel today…”</p>
                <p className="text-xs text-dim">Voice note → timeline in 30 seconds</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="border-y border-line bg-ink/[0.015]">
        <div className="mx-auto max-w-3xl px-5 py-16 text-center">
          <p className="text-2xl font-medium leading-snug tracking-tight sm:text-3xl">
            You meet people constantly. Weeks later you can&apos;t remember who they were, what you talked about or when
            you last spoke.
          </p>
          <p className="mt-5 text-muted">
            The details end up scattered across your phone, LinkedIn, email and the notes app, and none of them can
            answer what actually matters.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-t border-line2 pt-6">
              <span className="font-display text-4xl font-bold text-accent">{i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">More than a list of names</h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-muted">Made for business students and young professionals building a network from zero.</p>
        <div className="mx-auto mt-12 grid max-w-5xl gap-x-12 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex gap-4 border-t border-line py-6">
              <Icon name={f.icon} size={22} className="mt-0.5 shrink-0 text-accent" />
              <div>
                <h3 className="flex flex-wrap items-center gap-2 font-semibold">
                  {f.title} {f.premium && <span className="chip !h-5 !text-[11px]">Premium</span>}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="rounded-2xl bg-accent p-10 text-center text-on-accent sm:p-16">
          <h2 className="relative text-3xl font-semibold tracking-tight sm:text-4xl">Start your portfolio today</h2>
          <p className="relative mx-auto mt-4 max-w-md opacity-80">One click with Google. Unlimited contacts on the free plan.</p>
          <Link href="/contacts" className="btn btn-google btn-lg relative mt-8">
            <GoogleG /> Continue with Google
          </Link>
        </div>
      </section>
    </>
  );
}
