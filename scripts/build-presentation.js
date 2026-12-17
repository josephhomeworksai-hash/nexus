/* eslint-disable @typescript-eslint/no-require-imports -- plain Node script, run outside the app (see docs/INFORME-SESION.md) */
// Builds docs/NEXUS-presentation.pptx: the demo deck and script for a video of 5 minutes or less.
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.SKILL + "/scripts/apply_theme.js");

const ROOT = "/Users/joseph/Developer/Final Ai";
const SHOT = (f) => path.join(ROOT, "docs/screenshots", f);
const OUT = path.join(ROOT, "docs/NEXUS-presentation.pptx");

const BG = "101116", CARD = "1A1C23", LINE = "2A2D36", TEXT = "F3F4F6", MUTED = "A1A5B0", DIM = "6E7380", VIOLET = "8B5CF6", VIOLET_SOFT = "2A2342";
const THEME = {
  name: "NEXUS",
  headFontFace: "Arial",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "101116", lt1: "FFFFFF", dk2: "1A1C23", lt2: "F3F4F6",
    accent1: VIOLET, accent2: "60A5FA", accent3: "2DD4BF", accent4: "F59E0B", accent5: "F472B6", accent6: "A1A5B0",
    hlink: "A78BFA", folHlink: "C4B5FD",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
pres.title = "NEXUS: demo and pitch";
pres.author = "NEXUS team";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };

const W = 13.333, M = 0.6;

pres.defineSlideMaster({
  title: "NEXUS Cover",
  background: { color: BG },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 2.0, w: 6.4, h: 1.9, fontFace: "Arial", fontSize: 44, bold: true, color: TEXT, align: "left", valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: M, y: 4.2, w: 5.9, h: 1.2, fontFace: "Calibri", fontSize: 20, color: MUTED, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
});

pres.defineSlideMaster({
  title: "NEXUS Title Only",
  background: { color: BG },
  slideNumber: { x: W - 1.0, y: 7.0, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 10, color: DIM, align: "right" },
  objects: [
    { text: { text: "NEXUS", options: { x: M, y: 7.0, w: 2, h: 0.3, fontFace: "Arial", fontSize: 10, bold: true, color: DIM, charSpacing: 2, margin: 0 } } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.45, w: W - 2 * M, h: 0.85, fontFace: "Arial", fontSize: 36, bold: true, color: TEXT, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
});

const DESK = 1391 / 868, PHONE = 435 / 941;
let shadowN = 0;
const shadow = () => ({ type: "outer", color: "000000", blur: 12, offset: 4, angle: 90, opacity: 0.45 });

function desktopShot(slide, file, x, y, w) {
  const h = w / DESK;
  slide.addImage({ path: SHOT(file), x, y, w, h, rounding: false, shadow: shadow(), altText: `Screenshot: ${file}`, objectName: `shot-${++shadowN}` });
  return h;
}
function phoneShot(slide, file, x, y, h) {
  const w = h * PHONE;
  slide.addImage({ path: SHOT(file), x, y, w, h, shadow: shadow(), altText: `Mobile screenshot: ${file}`, objectName: `phone-${++shadowN}` });
  return w;
}
function sub(slide, text, y = 1.25) {
  slide.addText(text, { x: M, y, w: W - 2 * M, h: 0.45, fontFace: "Calibri", fontSize: 18, color: MUTED, margin: 0, isTextBox: true, objectName: "subtitle" });
}
// A rounded card with a small violet badge, bold heading and short description.
function card(slide, { x, y, w, h, badge, head, body, headSize = 18 }) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: CARD }, line: { color: LINE, width: 1 }, objectName: `card-${head}` });
  let ty = y + 0.3;
  if (badge) {
    slide.addShape(pres.shapes.OVAL, { x: x + 0.3, y: ty, w: 0.5, h: 0.5, fill: { color: VIOLET_SOFT }, line: { color: VIOLET_SOFT } });
    slide.addText(badge, { x: x + 0.3, y: ty, w: 0.5, h: 0.5, fontFace: "Arial", fontSize: 14, bold: true, color: "C4B5FD", align: "center", valign: "middle", margin: 0, isTextBox: true });
    ty += 0.7;
  }
  slide.addText(head, { x: x + 0.3, y: ty, w: w - 0.6, h: 0.45, fontFace: "Arial", fontSize: headSize, bold: true, color: TEXT, margin: 0, valign: "top", isTextBox: true });
  slide.addText(body, { x: x + 0.3, y: ty + 0.5, w: w - 0.6, h: y + h - (ty + 0.5) - 0.15, fontFace: "Calibri", fontSize: 14, color: MUTED, margin: 0, valign: "top", isTextBox: true });
}
function bullets(slide, items, { x, y, w, h, size = 16 }) {
  slide.addText(
    items.map((t, i) => ({ text: t, options: { bullet: { indent: 18 }, breakLine: i < items.length - 1, paraSpaceAfter: 10 } })),
    { x, y, w, h, fontFace: "Calibri", fontSize: size, color: TEXT, valign: "top", margin: 0, isTextBox: true },
  );
}
const tag = (slide, text, x, y) => {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 1.9, h: 0.38, rectRadius: 0.19, fill: { color: VIOLET_SOFT }, line: { color: VIOLET_SOFT } });
  slide.addText(text, { x, y, w: 1.9, h: 0.38, fontFace: "Calibri", fontSize: 12, bold: true, color: "C4B5FD", align: "center", valign: "middle", margin: 0, isTextBox: true });
};

/* ---------- 1. Cover ---------- */
pres.addSection({ title: "Opening" });
let s = pres.addSlide({ masterName: "NEXUS Cover", sectionTitle: "Opening" });
s.addText("Remember everyone you meet", { placeholder: "title" });
s.addText("NEXUS is the personal CRM for business students and young professionals.", { placeholder: "body" });
s.addText("Sruly · Joel Aserraf · Joseph Benzaquen", { x: M, y: 6.6, w: 6, h: 0.35, fontFace: "Calibri", fontSize: 14, color: DIM, margin: 0, isTextBox: true });
desktopShot(s, "21-landing-1440.png", 7.3, 1.55, 5.45);
s.addNotes(`[0:00–0:20] Hi, we're Sruly, Joel and Joseph, and this is NEXUS: a personal CRM for business students and young professionals. Its promise is simple: remember everyone you meet.
ON SCREEN: the live landing page at nexus-ashy-sigma-pids70lfrk.vercel.app.`);

/* ---------- 2. Problem ---------- */
s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Opening" });
s.addText("You meet people constantly, then forget them", { placeholder: "title" });
sub(s, "Recruiting events, coffee chats, interviews, a friend of a friend at dinner");
const pw = (W - 2 * M - 0.6) / 3;
card(s, { x: M, y: 2.1, w: pw, h: 3.6, badge: "?", head: "Who were they?", body: "Weeks later you can't remember the name, the company or how you met." });
card(s, { x: M + pw + 0.3, y: 2.1, w: pw, h: 3.6, badge: "…", head: "What did we talk about?", body: "The details that make a follow-up personal are gone." });
card(s, { x: M + 2 * (pw + 0.3), y: 2.1, w: pw, h: 3.6, badge: "4", head: "Spread across 4 apps", body: "Phone contacts, LinkedIn, email and notes. None of them answers \"Who do I know at BCG?\"" });
s.addNotes(`[0:20–0:45] When you're building a career in business you meet people all the time. A few weeks later you can't remember who they were, what you talked about, or when you last spoke. And the information is scattered across your phone, LinkedIn, email and notes, so nothing answers the question you actually have before an introduction: "Who do I know at BCG?"`);

/* ---------- 3. Solution ---------- */
s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Opening" });
s.addText("A portfolio of people, with context", { placeholder: "title" });
bullets(s, [
  "Every contact keeps how you met, what you talked about and what they care about",
  "Filter by company, area and city to make an introduction in seconds",
  "With Premium, a 30-second voice note fills in the profile for you",
  "Built for students: $4.99/month, less than half of Dex (~$12)",
], { x: M, y: 1.6, w: 5.6, h: 4.2, size: 18 });
desktopShot(s, "23-portfolio-1440.png", 6.6, 1.55, 6.1);
s.addNotes(`[0:45–1:05] NEXUS turns your network into a portfolio of people. Each contact keeps the story of the relationship. You filter by company, area and city, and with Premium you can capture everything by just talking. And it's priced for students: $4.99 a month.`);

/* ---------- Demo ---------- */
pres.addSection({ title: "Demo" });
s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Demo" });
s.addText("Your portfolio: find the right person fast", { placeholder: "title" });
sub(s, "Sign in with Google · search · filter by company, area and city · flag contacts missing info");
desktopShot(s, "23-portfolio-1440.png", M, 1.95, 7.6);
phoneShot(s, "23-portfolio-375.png", 9.3, 1.95, 4.75);
tag(s, "Works on any phone", 10.65, 6.25);
s.addNotes(`[1:05–1:35] DEMO: Sign in with Google (one click, private to you). This is the portfolio. Type "Goldman" in search, then pick the area "Real Estate": a contact can be in several areas, so Michael shows up in Real Estate and Finance. Point at the yellow flag: contacts with no email, LinkedIn or phone are marked so you fill them in later. Same app on the phone.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Demo" });
s.addText("Every relationship has a story", { placeholder: "title" });
sub(s, "Last contact, number of conversations, relationship, follow-up and a full timeline");
desktopShot(s, "24-contact-profile-1440.png", M, 1.95, 7.6);
bullets(s, [
  "Timeline of coffees, calls and meetings",
  "Key points worth remembering",
  "Photo stored privately in Supabase Storage",
  "Edit or delete with confirmation",
], { x: 8.75, y: 2.1, w: 4.0, h: 3.8, size: 16 });
s.addNotes(`[1:35–2:00] DEMO: Open Michael Torres. At the top: last contact 6 days ago, 3 conversations, how he's connected to me. Below, the timeline. Click "Add interaction" and log a coffee by hand: it appears at the top of the timeline. This is all in the Free plan.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Demo" });
s.addText("Premium: create a contact just by talking", { placeholder: "title" });
sub(s, "Up to 4 minutes, in English, Spanish or both. Nothing is saved until you approve.");
phoneShot(s, "25-add-contact-375.png", M, 1.95, 4.95);
const steps = [
  ["1", "Record", "Say how, when and where you met."],
  ["2", "AI drafts", "OpenAI fills the whole form for you."],
  ["3", "You approve", "Fix anything, then save. Audio is never kept."],
];
steps.forEach(([n, h, b], i) => card(s, { x: 3.35, y: 1.95 + i * 1.7, w: 4.6, h: 1.55, head: `${n}. ${h}`, body: b }));
desktopShot(s, "25-add-contact-1440.png", 8.25, 1.95, 4.5);
s.addNotes(`[2:00–2:45] DEMO (Premium): Click "Add contact", then the purple mic. Record: "I met Daniel Katz yesterday at a Goldman Sachs coffee chat in New York, he's an Equities analyst, we talked about the trading desk, follow up next week." Stop. In a few seconds the form is filled in: name, company, role, city, areas, the first conversation dated yesterday. Fix anything, then Save. Mention: audio is never stored, and nothing is saved until you approve. You can also add a voice note to an existing profile the same way.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Demo" });
s.addText("Walk into every meeting prepared", { placeholder: "title" });
sub(s, "Written by AI from your own notes, on the contact's profile");
card(s, { x: M, y: 1.95, w: 3.9, h: 2.35, badge: "B", head: "Briefing before a meeting", body: "Who they are, where you left off, what's good to remember and a next step." });
card(s, { x: M, y: 4.5, w: 3.9, h: 2.35, badge: "@", head: "Follow-up email", body: "A personal draft signed with your name. Edit it, then Open in Gmail." });
desktopShot(s, "24-contact-profile-1440.png", 4.85, 2.0, 7.9);
s.addNotes(`[2:45–3:15] DEMO (Premium): On Michael's profile click "Briefing before a meeting": a short summary from my notes. Then "Draft a follow-up email": a personal draft signed with my name; Open in Gmail and it's ready to send. Every AI call is checked on our server: you must be Premium and under the monthly limit.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Demo" });
s.addText("Insights: your network at a glance", { placeholder: "title" });
sub(s, "People by area, company and city · activity · relationships going cold · upcoming follow-ups");
desktopShot(s, "26-insights-1440.png", M, 1.95, 7.6);
phoneShot(s, "26-insights-375.png", 9.3, 1.95, 4.75);
s.addNotes(`[3:15–3:35] DEMO (Premium): Open Insights. Everything is calculated live from my contacts: by area, company and city, conversations per month, who is going cold. Click "Finance" and the portfolio opens already filtered.`);

/* ---------- Business ---------- */
pres.addSection({ title: "Business" });
s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Business" });
s.addText("Freemium, priced for students", { placeholder: "title" });
const priceCard = (x, name, price, per, items, hi) => {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.6, w: 3.75, h: 4.9, rectRadius: 0.14, fill: { color: CARD }, line: { color: hi ? VIOLET : LINE, width: hi ? 2 : 1 }, objectName: `plan-${name}` });
  s.addText(name, { x: x + 0.35, y: 1.9, w: 3, h: 0.4, fontFace: "Arial", fontSize: 18, bold: true, color: TEXT, margin: 0, isTextBox: true });
  s.addText(price, { x: x + 0.35, y: 2.35, w: 3, h: 0.85, fontFace: "Arial", fontSize: 44, bold: true, color: TEXT, margin: 0, isTextBox: true });
  s.addText(per, { x: x + 0.35, y: 3.2, w: 3.1, h: 0.35, fontFace: "Calibri", fontSize: 13, color: DIM, margin: 0, isTextBox: true });
  bullets(s, items, { x: x + 0.35, y: 3.75, w: 3.1, h: 2.6, size: 14 });
};
priceCard(M, "Free", "$0", "Forever", ["Unlimited contacts with photo", "Areas, filters and search", "Interactions and timeline"], false);
priceCard(M + 3.95, "Premium", "$4.99", "per month, or $39/year (save 35%)", ["Voice notes: new contact or new conversation", "Briefings and Gmail-ready emails", "Insights dashboard"], true);
phoneShot(s, "27-settings-375.png", 9.0, 1.6, 4.9);
s.addText("Stripe Checkout (test mode) · cancel or switch plans in the Stripe portal", { x: 10.4, y: 2.2, w: 2.35, h: 2.2, fontFace: "Calibri", fontSize: 14, color: MUTED, margin: 0, valign: "top", isTextBox: true });
s.addNotes(`[3:35–4:00] DEMO: In Settings click Upgrade, choose yearly, pay with Stripe's test card 4242 4242 4242 4242. Back in the app we're Premium; Settings shows the price, the renewal date and voice notes used this month. "Manage subscription" opens Stripe's portal to cancel or switch plans. Business: free forever for the core, $4.99/month or $39/year for the AI. Each voice note costs us a few cents, so even heavy users stay profitable.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Business" });
s.addText("How it's built", { placeholder: "title" });
sub(s, "Simple, secure services, each doing one job");
const arch = [
  ["Vercel", "Hosts the app at a public URL; deploys on every merge to main"],
  ["Supabase", "Database and private photo storage; Row Level Security keeps each user's data theirs"],
  ["Google sign-in", "One click, no passwords; we only receive name and email"],
  ["Stripe", "Payments; a signed webhook is the only thing that can turn Premium on or off"],
  ["OpenAI", "Transcribes voice notes and writes drafts; audio is never stored"],
];
const aw = (W - 2 * M - 0.3) / 2;
arch.forEach(([h, b], i) => {
  const col = i < 3 ? 0 : 1, row = i < 3 ? i : i - 3;
  card(s, { x: M + col * (aw + 0.3), y: 1.95 + row * 1.65, w: aw, h: 1.5, head: h, body: b });
});
card(s, { x: M + aw + 0.3, y: 1.95 + 2 * 1.65, w: aw, h: 1.5, head: "Admin panel (team only)", body: "Real totals for users, plans and AI usage. Never anyone's contacts or notes." });
s.addNotes(`[4:00–4:25] Under the hood: Vercel hosts it, Supabase stores the data with Row Level Security so nobody can read anyone else's contacts, Google handles sign-in, Stripe handles payments through a signed webhook, and OpenAI powers the voice notes and drafts. Secret keys only live on the server. Our team's admin panel shows real totals but never anyone's contacts.`);

/* ---------- Close ---------- */
pres.addSection({ title: "Next" });
s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Next" });
s.addText("What's next", { placeholder: "title" });
sub(s, "From a memory tool to a networking tool");
const next = [
  ["1", "Scan business cards", "Photo at an event → contact created by AI"],
  ["2", "Intro suggestions", "\"My friend wants consulting. Who should I introduce?\""],
  ["3", "Follow-up reminders", "\"You haven't talked to Sarah in 60 days\""],
  ["4", "Campus partnerships", "Yearly plans through career centers and finance clubs"],
];
const nw = (W - 2 * M - 0.9) / 4;
next.forEach(([n, h, b], i) => card(s, { x: M + i * (nw + 0.3), y: 2.0, w: nw, h: 3.4, badge: n, head: h, body: b, headSize: 15 }));
s.addText("Try it: nexus-ashy-sigma-pids70lfrk.vercel.app", { x: M, y: 5.85, w: 8, h: 0.5, fontFace: "Arial", fontSize: 20, bold: true, color: "C4B5FD", margin: 0, isTextBox: true, hyperlink: { url: "https://nexus-ashy-sigma-pids70lfrk.vercel.app" } });
s.addNotes(`[4:25–4:50] Next we want to scan business cards at events, suggest who to introduce, send follow-up reminders, and partner with business school career centers. NEXUS: remember everyone you meet. Thanks for watching! (Show the URL.)`);

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
