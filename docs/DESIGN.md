# NEXUS: Design Document

*The personal CRM for business students and young professionals.*
December 2026

## Submission

**Team members**
- Joseph Benzaquen
- Israel Pollack
- Joel Aserraf

**Links**
- Live app (Vercel): https://nexus-ashy-sigma-pids70lfrk.vercel.app
- GitHub repository: https://github.com/josephhomeworksai-hash/nexus

**Files submitted with this document**
| What the assignment asks for | File |
|---|---|
| Design document | `DESIGN.md` (this file; also in the repository at `docs/DESIGN.md`) |
| Presentation, with screenshots of the app | `NEXUS-presentation.pptx` |
| Demo video, 5 minutes or less | `NEXUS-demo-video.mp4` |

**Technical requirements**
| Requirement | How NEXUS meets it |
|---|---|
| Database (Supabase) | Contacts, areas, conversations, plans and AI usage in 6 tables. Each user can only read their own rows (Row Level Security). |
| Hosting (Vercel) | Live at the public URL above. Every change merged into `main` is published automatically. |
| Payments (Stripe, test mode) | Premium at $4.99/month or $39/year through Stripe Checkout. Users cancel or switch plans in Stripe's customer portal. |
| AI feature (OpenAI API) | Voice notes that create a contact, add a conversation or update a contact; meeting briefings; follow-up emails. |
| Sign-in (Google OAuth) | "Continue with Google" on the home page. |
| File storage (Supabase Storage) | Contact photos, in a private bucket. |

**How to try it**
1. Open the live app and click **Continue with Google**.
2. Add a contact, then log a conversation on its profile (free plan).
3. To try the AI features, go to **Settings → Upgrade** and pay with Stripe's test card 4242 4242 4242 4242 (any future date, any CVC). No real money is charged.

---

## 1. The problem

When you build a career in business, you meet people all the time: an analyst at Goldman Sachs at a recruiting event, a BCG consultant over coffee, a friend of a friend at dinner. A few weeks later, you can't remember:

- who they were,
- what you talked about,
- when you last spoke.

The information is spread across your phone contacts, LinkedIn, email and a notes app. None of them answers the question you actually ask before an introduction or an interview: *"Who do I know at BCG?"* or *"Who in my network works in real estate?"*

Students rarely write it all down, because typing up every conversation takes too long.

## 2. The solution

NEXUS is a **portfolio of people**. You save everyone you meet, along with the context that matters: how you met, what you talked about, and what they care about. When you need someone, you find them in seconds.

The key idea is that **capturing context should take 30 seconds**. With Premium, you record a voice note right after a meeting ("Had coffee with Daniel from Goldman today, he walked me through the Equities desk…"). The AI fills in the profile for you to review.

## 3. Who it is for

| | |
|---|---|
| **Ideal user** | A business student or young professional (finance, consulting, real estate) who networks constantly: events, coffee chats, interviews, family friends. |
| **How they cope today** | Phone contacts, LinkedIn, notes, sometimes a spreadsheet, or just memory. |
| **Market** | United States first. USD pricing. English interface. Users can write and speak in any language. |

## 4. Competition and how we are different

| Product | Focus | Price (approx.) |
|---|---|---|
| Dex, Mesh (formerly Clay) | Professionals in general; sync LinkedIn and email | ~$12/month |
| folk | Sales pipelines and teams | Team pricing |
| Covve | Scanning business cards at events | Subscription |
| Monica | Personal and family relationships, open source | Free / paid hosting |

**Why NEXUS wins its niche:**

1. **Built for students.** It is made for people building a network from zero, not managing a sales pipeline.
2. **Context first.** Every profile tells the story of the relationship: how you met, what you talked about, the timeline.
3. **Voice capture.** You can create a whole contact, or log a meeting, just by talking.
4. **Made for introductions.** Filter by company, area (a person can be in several) and city.
5. **Priced for students.** $4.99/month, less than half the price of the main competitor.

## 5. Plans

| Plan | Price | What you get |
|---|---|---|
| **Free** | $0, forever | Unlimited contacts with photos, areas, filters and search, interactions logged by hand, a timeline for every person |
| **Premium** | **$4.99/month or $39/year** (35% off yearly) | Everything in Free, plus: voice notes that create a contact, voice notes that add a conversation to a profile, voice notes that update a saved contact, a briefing before a meeting, AI follow-up emails that open in Gmail, and the Insights dashboard |

- There is no free trial: the Free plan already lets you try the core product.
- Payments use **Stripe Checkout** (test mode for this project). Users cancel or change plans themselves in the Stripe Customer Portal. When Premium is cancelled, it stays active until the end of the period already paid.
- **Fair-use limits** keep AI costs predictable:
  - Voice notes: up to 4 minutes each and 100 a month.
  - Briefings and email drafts: 200 a month combined.

### Unit economics (estimate)

A voice note costs a few cents in OpenAI usage: a 2-minute transcription plus a short text model call. Even a heavy user of 100 voice notes a month costs well under **$1**, against $4.99 in revenue. The cheapest current text model handles the structuring and drafting, so the margin holds even at the yearly price ($3.25/month).

## 6. What the product does (MVP)

1. **Sign in with Google.** One click, and each user only ever sees their own data.
2. **Contacts with photos.** Only the name is required. A contact with no email, LinkedIn or phone is flagged so the user can fill it in later.
3. **Areas, filters and search.** 87 predefined areas (Finance, Consulting, Real Estate…), plus your own. Filter by company, area and city.
4. **Interactions timeline.** Coffee, lunch, call, event… with the date, place and what you talked about.
5. **Voice note → new contact** (Premium). The AI drafts the full profile. Nothing is saved until you approve it, and the email and phone are marked "verify".
6. **Voice note → new interaction** (Premium). From any profile, describe the meeting. The AI proposes the date (it understands "last Tuesday"), the type, the place, notes and a new key point.
7. **Voice note → update a contact** (Premium). On Edit contact, say what's new ("his new email is…, he moved to Miami"). The AI changes only what you mention, adds new key points and areas without deleting anything, and lists what changed for you to approve.
8. **Briefing before a meeting** (Premium). A short summary of who they are, where you left off, what's good to remember and a suggested next step.
9. **AI follow-up email** (Premium). A personal draft signed with your name. Edit it, then open it in Gmail with everything filled in.
10. **Insights** (Premium). Your network by area, company and city, activity by month, which relationships are going cold, and upcoming follow-ups.
11. **Admin panel** (team only). Real totals for users, Free vs. Premium, sign-ups per week and AI usage. Admins never see users' contacts or notes.

## 7. How it works (architecture in simple terms)

```
            ┌──────────── Browser (phone or laptop) ────────────┐
            │  NEXUS web app (Next.js): screens, voice recorder  │
            └───────┬──────────────┬─────────────────┬───────────┘
                    │              │                 │
         Sign in with Google   Read/save data    AI requests and payments
                    │              │                 │
            ┌───────▼──────┐ ┌─────▼────────┐ ┌──────▼─────────────────┐
            │ Supabase Auth│ │ Supabase DB  │ │ Our server (Vercel)    │
            │  + Google    │ │ + Storage    │ │ checks plan & limits   │
            └──────────────┘ │ (private,    │ └──┬──────────────┬──────┘
                             │  per user)   │    │              │
                             └──────────────┘ ┌──▼─────┐  ┌─────▼──────┐
                                              │ OpenAI │  │   Stripe   │
                                              └────────┘  └────────────┘
```

| Piece | What it does for the business |
|---|---|
| **Vercel** | Hosts the app at a public URL. Every change merged to `main` goes live automatically. |
| **Supabase (database)** | Stores profiles, contacts, areas, interactions and AI usage. **Row Level Security** means each person can only read and change their own rows, enforced by the database itself. |
| **Supabase Storage** | Contact photos in a private bucket, one folder per user. Photos are shrunk in the browser and their hidden data (such as GPS) is removed. They are shown through temporary links that last 1 hour. |
| **Google sign-in** | No passwords to manage. We only receive your name and email. |
| **Stripe** | Checkout, receipts, cancellations and plan changes. A signed **webhook** is the only thing that can turn Premium on or off, so nobody can upgrade themselves for free. |
| **OpenAI** | Voice notes are transcribed (GPT-Transcribe), then turned into structured fields with strict JSON schemas. Briefings and emails are written from the user's own notes. **Audio is never stored.** |

**Security, in short:**
- Secret keys live only on the server (Vercel environment variables), never in the browser or the code.
- Every AI request is checked on the server: signed in, Premium, under the monthly limit.
- The Stripe webhook verifies Stripe's signature, and handling the same event twice has no extra effect.
- Users can delete their account. This cancels any subscription and removes every row and photo.

## 8. Success metrics

| When | Goal |
|---|---|
| 30 days | Working end to end at the public URL · ~50 sign-ups · 60% create at least 3 contacts |
| 90 days | ~200 users · 30% active monthly (log at least one interaction) · 5% pay for Premium |

The admin panel already tracks the activation metric ("Created 3+ contacts").

## 9. Risks and how we handle them

| Risk | Mitigation |
|---|---|
| The AI mishears a name or a number | Nothing is saved without review. Email and phone are marked "verify". |
| AI costs grow with usage | Per-user monthly limits, notes capped at 4 minutes, the cheapest capable model, and a spending cap in OpenAI |
| Storing data about people who never signed up | The Terms make users responsible for what they save and ask them not to store sensitive data. Data is private to each user, and admins can't see it. |
| A payment succeeds but our server misses the webhook | Stripe retries automatically, and our handler re-reads the subscription from Stripe each time |
| A user sees someone else's data | Row Level Security blocks it at the database level |

## 10. Future plans

1. **Scan business cards.** Take a photo at an event and the AI creates the contact. This is our fastest way into recruiting events, where people meet the most contacts at once.
2. **Introduction suggestions.** "My friend wants to get into consulting. Who should I introduce them to?" The AI searches your network by area, company and relationship strength. This turns NEXUS from a memory tool into a networking tool.
3. **Follow-up reminders by email.** "You haven't talked to Sarah in 60 days." This builds a weekly habit and brings users back.
4. **Gmail sync** (read-only). Log emails with a contact automatically, so the timeline fills itself.
5. **Ask your network.** Questions in plain language, like "Who haven't I talked to in 6 months?"
6. **Campus partnerships.** Discounted yearly plans through business school career centers and finance or consulting clubs. This is a low-cost way to reach our exact user.
7. **Native mobile app.** One tap to record a voice note right after a meeting.
