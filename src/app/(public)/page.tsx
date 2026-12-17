import Link from "next/link";
import { GoogleG, Icon } from "@/components/icons";
import { Avatar } from "@/components/ui";

const STEPS = [
  { icon: "users", title: "Meet someone", text: "A coffee chat, a recruiting night, a friend of a friend. It happens every week." },
  { icon: "mic", title: "Talk for 30 seconds", text: "Say how you met and what you talked about. AI builds the full profile for you to review." },
  { icon: "search", title: "Find them in seconds", text: "Filter by company or area. “Who do I know at BCG?” finally has an answer." },
];

const FEATURES = [
  { icon: "sparkle", title: "Context, not just contacts", text: "How you met, what you talked about, what they care about. The story of every relationship." },
  { icon: "mic", title: "Capture by voice", text: "Create a whole contact or log a meeting just by talking, in English, Spanish or both.", premium: true },
  { icon: "filter", title: "Built for introductions", text: "One person can sit in several areas. Real Estate and Finance? They show up in both." },
  { icon: "clock", title: "A timeline for everyone", text: "Every coffee, call and lunch in order. See the last time you spoke and how often." },
  { icon: "briefcase", title: "Walk in prepared", text: "One tap gives you a short briefing on the person and your past conversations.", premium: true },
  { icon: "mail", title: "Follow up without effort", text: "AI drafts a personal email from your notes and opens it in Gmail, ready to send.", premium: true },
  { icon: "chart", title: "See your network at a glance", text: "How many people you know in Private Equity, at BCG or in New York, how active you are and who is going cold.", premium: true, wide: true },
];

export default function Landing() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="glow -top-40 left-1/2 h-[420px] w-[620px] -translate-x-1/2" style={{ background: "#7c5cff" }} />
        <div className="glow right-[-10%] top-40 h-[300px] w-[400px]" style={{ background: "#4f8cff", opacity: 0.3 }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-24">
          <div className="fade-up">
            <span className="chip mb-6"><Icon name="sparkle" size={12} /> The personal CRM for people starting out</span>
            <h1 className="text-[42px] font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Remember <span className="gradient-text">everyone</span> you meet.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              My Portfolio of People keeps every professional relationship in one place: who they are, how you met and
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
          <div className="fade-up relative" style={{ animationDelay: "0.1s" }}>
            <div className="card p-5 shadow-2xl sm:p-6">
              <div className="flex items-center gap-4">
                <Avatar name="Daniel Katz" size={56} />
                <div>
                  <p className="text-lg font-semibold">Daniel Katz</p>
                  <p className="text-sm text-muted">Equities Analyst · Goldman Sachs</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <span className="chip">Finance</span><span className="chip">Equities</span><span className="chip">Trading</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-line bg-black/25 p-3">
                  <p className="text-xs text-dim">Last contact</p><p className="mt-0.5 font-medium">12 days ago</p>
                </div>
                <div className="rounded-xl border border-line bg-black/25 p-3">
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
            <div className="card absolute -bottom-7 -left-3 hidden items-center gap-3 bg-surface2 px-4 py-3 shadow-2xl sm:flex">
              <span className="breathe inline-flex h-10 w-10 items-center justify-center rounded-full text-white" style={{ background: "linear-gradient(135deg,#7c5cff,#4f8cff)" }}>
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
      <section className="border-y border-line bg-white/[0.015]">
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
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div key={s.title} className="card p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent"><Icon name={s.icon} size={20} /></span>
                <span className="font-mono text-sm text-dim">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">More than a list of names</h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-muted">Made for business students and young professionals building a network from zero.</p>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className={`card card-hover p-6 ${f.wide ? "sm:col-span-2 lg:col-span-3" : ""}`}>
              <div className="flex items-center justify-between">
                <Icon name={f.icon} size={22} className="text-accent" />
                {f.premium && <span className="chip !h-5 !text-[10.5px] uppercase tracking-wide">Premium</span>}
              </div>
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="card relative overflow-hidden p-10 text-center sm:p-16">
          <div className="glow left-1/2 top-0 h-[260px] w-[520px] -translate-x-1/2 -translate-y-1/2" style={{ background: "#7c5cff", opacity: 0.35 }} />
          <h2 className="relative text-3xl font-semibold tracking-tight sm:text-4xl">Start your portfolio today</h2>
          <p className="relative mx-auto mt-4 max-w-md text-muted">One click with Google. Unlimited contacts on the free plan.</p>
          <Link href="/contacts" className="btn btn-google btn-lg relative mt-8">
            <GoogleG /> Continue with Google
          </Link>
        </div>
      </section>
    </>
  );
}
