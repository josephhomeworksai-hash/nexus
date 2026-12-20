/* eslint-disable @typescript-eslint/no-require-imports -- plain Node script, run outside the app (see docs/INFORME-SESION.md) */
// Builds docs/NEXUS-presentation.pptx: the demo deck and script for a video of 5 minutes or less.
// Needs pptxgenjs, sharp, react, react-dom and react-icons (installed outside the app, found through NODE_PATH)
// and SKILL = the pptx skill's folder. Run: NODE_PATH=<folder>/node_modules SKILL=<skill> node scripts/build-presentation.js
const path = require("path");
const pptxgen = require("pptxgenjs");
const sharp = require("sharp");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const Lu = require("react-icons/lu");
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
// Lucide icons as PNG (filled in by loadIcons before the slides are built).
const ICON_NAMES = ["LuHistory", "LuListFilter", "LuMic", "LuGraduationCap", "LuDatabase", "LuGlobe", "LuCreditCard", "LuSparkles", "LuLogIn", "LuImage", "LuGithub", "LuUsers", "LuFileText", "LuVideo", "LuQuote", "LuWandSparkles"];
const ICON = {};
async function loadIcons() {
  for (const n of ICON_NAMES) {
    const svg = renderToStaticMarkup(React.createElement(Lu[n], { size: 256, color: "#C4B5FD" }));
    ICON[n] = "image/png;base64," + (await sharp(Buffer.from(svg)).png().toBuffer()).toString("base64");
  }
}
// An icon in a soft violet circle (the deck's badge motif).
function iconBadge(slide, name, x, y, d = 0.62) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: VIOLET_SOFT }, line: { color: VIOLET_SOFT } });
  const p = d * 0.25;
  slide.addImage({ data: ICON[name], x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, altText: "" });
}
// Icon + bold heading + one muted line.
function iconRow(slide, name, { x, y, w, head, body }) {
  iconBadge(slide, name, x, y);
  slide.addText(head, { x: x + 0.85, y: y - 0.02, w: w - 0.85, h: 0.36, fontFace: "Arial", fontSize: 17, bold: true, color: TEXT, margin: 0, valign: "top", isTextBox: true });
  slide.addText(body, { x: x + 0.85, y: y + 0.36, w: w - 0.85, h: 0.5, fontFace: "Calibri", fontSize: 14, color: MUTED, margin: 0, valign: "top", isTextBox: true });
}
// Shows part of a screenshot in a fixed box. [pw, ph] = the image's pixel size;
// fx, fy, fw = left, top and width of the part to show, as fractions of the image.
function cropShot(slide, file, [pw, ph], box, { fx = 0, fy = 0, fw = 1 } = {}) {
  const k = box.w / (fw * pw); // inches per pixel
  slide.addImage({
    path: SHOT(file), x: box.x, y: box.y, w: pw * k, h: ph * k,
    sizing: { type: "crop", x: fx * pw * k, y: fy * ph * k, w: box.w, h: box.h },
    altText: `Screenshot: ${file}`, objectName: `crop-${++shadowN}`,
  });
}
const tag = (slide, text, x, y) => {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 1.9, h: 0.38, rectRadius: 0.19, fill: { color: VIOLET_SOFT }, line: { color: VIOLET_SOFT } });
  slide.addText(text, { x, y, w: 1.9, h: 0.38, fontFace: "Calibri", fontSize: 12, bold: true, color: "C4B5FD", align: "center", valign: "middle", margin: 0, isTextBox: true });
};

function build() {
/* ---------- 1. Cover ---------- */
pres.addSection({ title: "Opening" });
let s = pres.addSlide({ masterName: "NEXUS Cover", sectionTitle: "Opening" });
s.addText("Remember everyone you meet", { placeholder: "title" });
s.addText("NEXUS is the personal CRM for business students and young professionals.", { placeholder: "body" });
s.addText("Joseph Benzaquen · Israel Pollack · Joel Aserraf", { x: M, y: 6.6, w: 6, h: 0.35, fontFace: "Calibri", fontSize: 14, color: DIM, margin: 0, isTextBox: true });
desktopShot(s, "21-landing-1440.png", 7.3, 1.55, 5.45);
s.addNotes(`[0:00–0:20] Hi, we're Joseph, Israel and Joel, and this is NEXUS: a personal CRM for business students and young professionals. Its promise is simple: remember everyone you meet.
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
[
  ["LuHistory", "The story of every relationship", "How you met, what you talked about and what they care about"],
  ["LuListFilter", "The right person in seconds", "Filter by company, area and city before an introduction"],
  ["LuMic", "Just talk, AI fills it in", "With Premium, a 30-second voice note completes the profile"],
  ["LuGraduationCap", "Priced for students", "$4.99/month, less than half of Dex (~$12)"],
].forEach(([ic, head, body], i) => iconRow(s, ic, { x: M, y: 1.75 + i * 1.2, w: 5.6, head, body }));
desktopShot(s, "23-portfolio-1440.png", 6.6, 1.95, 6.1);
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
s.addNotes(`[1:35–2:00] DEMO: Open Michael Torres. At the top: last contact 6 days ago, 3 conversations, how he's connected to me. Below, the timeline. Click "Add interaction" and log a coffee by hand: it appears at the top of the timeline (Free plan). With Premium, the purple "Voice note" button does the same by talking: AI proposes the date, type, place, notes and a new key point for you to approve.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Demo" });
s.addText("Premium: create a contact just by talking", { placeholder: "title" });
sub(s, "Record up to 4 minutes, in English, Spanish or both. AI fills the form; nothing is saved until you approve.");
desktopShot(s, "37-ai-voice-contact-draft-1440.png", M, 1.95, 7.6);
const ex = { x: 8.45, w: W - M - 8.45 };
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: ex.x, y: 1.95, w: ex.w, h: 1.75, rectRadius: 0.12, fill: { color: VIOLET_SOFT }, line: { color: VIOLET_SOFT }, objectName: "you-say" });
iconBadge(s, "LuQuote", ex.x + 0.3, 2.2, 0.5);
s.addText("\"I met Daniel Katz yesterday at a Goldman Sachs coffee chat in New York. He's an Equities analyst. He loves tennis.\"",
  { x: ex.x + 1.0, y: 2.15, w: ex.w - 1.3, h: 1.45, fontFace: "Calibri", fontSize: 14, italic: true, color: TEXT, margin: 0, valign: "top", isTextBox: true });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: ex.x, y: 3.9, w: ex.w, h: 2.8, rectRadius: 0.12, fill: { color: CARD }, line: { color: LINE, width: 1 }, objectName: "nexus-fills" });
s.addText("NEXUS fills in", { x: ex.x + 0.3, y: 4.1, w: ex.w - 0.6, h: 0.35, fontFace: "Arial", fontSize: 15, bold: true, color: "C4B5FD", margin: 0, isTextBox: true });
[["Name · company · role", "Daniel Katz · Goldman Sachs · Equities analyst"], ["Areas", "Equities, Trading"], ["Key points", "Loves tennis"], ["First conversation", "Coffee, Dec 18 (\"yesterday\")"]]
  .forEach(([k, v], i) => {
    const y = 4.6 + i * 0.5;
    s.addText(k, { x: ex.x + 0.3, y, w: ex.w - 0.6, h: 0.22, fontFace: "Calibri", fontSize: 12, color: DIM, margin: 0, isTextBox: true });
    s.addText(v, { x: ex.x + 0.3, y: y + 0.2, w: ex.w - 0.6, h: 0.26, fontFace: "Calibri", fontSize: 13, bold: true, color: TEXT, margin: 0, isTextBox: true });
  });
s.addNotes(`[2:00–2:35] DEMO (Premium): Click "Add contact", then the purple mic. Record: "I met Daniel Katz yesterday at a Goldman Sachs coffee chat in New York, he's an Equities analyst, we talked about the trading desk, follow up next week." Stop. In a few seconds the form is filled in: name, company, role, city, areas, the first conversation dated yesterday. Fix anything, then Save. Mention: audio is never stored, and nothing is saved until you approve.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Demo" });
s.addText("Keep every contact up to date by voice", { placeholder: "title" });
sub(s, "On Edit contact: say what's new, and AI changes only what you mention");
desktopShot(s, "35-ai-voice-update-1440.png", M, 1.95, 7.6);
const up = { x: 8.45, w: W - M - 8.45 };
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: up.x, y: 1.95, w: up.w, h: 1.75, rectRadius: 0.12, fill: { color: VIOLET_SOFT }, line: { color: VIOLET_SOFT }, objectName: "update-you-say" });
iconBadge(s, "LuQuote", up.x + 0.3, 2.2, 0.5);
s.addText("\"Quick update on Michael: his new email is michael.torres@gmail.com, he moved to Miami, and he loves golf.\"",
  { x: up.x + 1.0, y: 2.15, w: up.w - 1.3, h: 1.4, fontFace: "Calibri", fontSize: 15, italic: true, color: TEXT, margin: 0, valign: "top", isTextBox: true });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: up.x, y: 3.9, w: up.w, h: 2.8, rectRadius: 0.12, fill: { color: CARD }, line: { color: LINE, width: 1 }, objectName: "update-changes" });
s.addText("NEXUS changes", { x: up.x + 0.3, y: 4.1, w: up.w - 0.6, h: 0.35, fontFace: "Arial", fontSize: 15, bold: true, color: "C4B5FD", margin: 0, isTextBox: true });
[["Email", "michael.torres@gmail.com"], ["City", "New York → Miami"], ["Key points", "+ Loves golf"], ["Everything else", "Unchanged"]]
  .forEach(([k, v], i) => {
    const y = 4.6 + i * 0.5;
    s.addText(k, { x: up.x + 0.3, y, w: up.w - 0.6, h: 0.22, fontFace: "Calibri", fontSize: 12, color: DIM, margin: 0, isTextBox: true });
    s.addText(v, { x: up.x + 0.3, y: y + 0.2, w: up.w - 0.6, h: 0.26, fontFace: "Calibri", fontSize: 14, bold: true, color: TEXT, margin: 0, isTextBox: true });
  });
s.addNotes(`[2:35–2:55] DEMO (Premium): Open Michael's profile, click Edit, then "Update with a voice note". Say: "His new email is michael.torres@gmail.com, he moved to Miami and he loves golf." NEXUS changes only what you mentioned: the email, the city, and adds a key point, without touching anything else. The banner lists what changed; review and Save changes.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Demo" });
s.addText("Walk into every meeting prepared", { placeholder: "title" });
sub(s, "Written by AI from your own notes, on the contact's profile");
card(s, { x: M, y: 1.95, w: 3.9, h: 2.35, badge: "B", head: "Briefing before a meeting", body: "Who they are, where you left off, what's good to remember and a next step." });
card(s, { x: M, y: 4.5, w: 3.9, h: 2.35, badge: "@", head: "Follow-up email", body: "A personal draft signed with your name. Edit it, then Open in Gmail." });
desktopShot(s, "33-ai-briefing-1440.png", 4.85, 2.0, 7.9);
s.addNotes(`[2:55–3:20] DEMO (Premium): On Michael's profile click "Briefing before a meeting": a short summary from my notes. Then "Draft a follow-up email": a personal draft signed with my name; Open in Gmail and it's ready to send. Every AI call is checked on our server: you must be Premium and under the monthly limit.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Demo" });
s.addText("Insights: your network at a glance", { placeholder: "title" });
sub(s, "People by area, company and city · activity · relationships going cold · upcoming follow-ups");
desktopShot(s, "26-insights-1440.png", M, 1.95, 7.6);
phoneShot(s, "26-insights-375.png", 9.3, 1.95, 4.75);
s.addNotes(`[3:20–3:35] DEMO (Premium): Open Insights. Everything is calculated live from my contacts: by area, company and city, conversations per month, who is going cold. Click "Finance" and the portfolio opens already filtered.`);

/* ---------- Business ---------- */
pres.addSection({ title: "Business" });
s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Business" });
s.addText("Freemium, priced for students", { placeholder: "title" });
const priceCard = (x, name, price, per, items, hi) => {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.6, w: 3.75, h: 4.5, rectRadius: 0.14, fill: { color: CARD }, line: { color: hi ? VIOLET : LINE, width: hi ? 2 : 1 }, objectName: `plan-${name}` });
  s.addText(name, { x: x + 0.35, y: 1.9, w: 3, h: 0.4, fontFace: "Arial", fontSize: 18, bold: true, color: TEXT, margin: 0, isTextBox: true });
  s.addText(price, { x: x + 0.35, y: 2.35, w: 3, h: 0.85, fontFace: "Arial", fontSize: 44, bold: true, color: TEXT, margin: 0, isTextBox: true });
  s.addText(per, { x: x + 0.35, y: 3.2, w: 3.1, h: 0.35, fontFace: "Calibri", fontSize: 13, color: DIM, margin: 0, isTextBox: true });
  bullets(s, items, { x: x + 0.35, y: 3.75, w: 3.1, h: 2.2, size: 14 });
};
priceCard(M, "Free", "$0", "Forever", ["Unlimited contacts with photo", "Areas, filters and search", "Interactions and timeline"], false);
priceCard(M + 3.95, "Premium", "$4.99", "per month, or $39/year (save 35%)", ["Voice notes: new contact or new conversation", "Briefings and Gmail-ready emails", "Insights dashboard"], true);
iconBadge(s, "LuCreditCard", M, 6.35, 0.45);
s.addText("Payments run on Stripe Checkout (test mode) · cancel or switch plans in the Stripe portal", { x: M + 0.6, y: 6.35, w: 7.3, h: 0.45, fontFace: "Calibri", fontSize: 14, color: MUTED, margin: 0, valign: "middle", isTextBox: true });
phoneShot(s, "27-settings-375.png", 9.5, 1.6, 5.2);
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

/* ---------- Appendix (not in the video) ---------- */
pres.addSection({ title: "Appendix" });
s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Appendix" });
s.addText("Every requirement, working", { placeholder: "title" });
sub(s, "Built on the class architecture: Next.js, Supabase, GitHub and Vercel");
const proofs = [
  ["LuDatabase", "Database · Supabase", "6 tables, each row locked to its owner (RLS)", "14-supabase-tables.png", [2000, 1295], { fx: 0, fy: 0.2, fw: 0.45 }],
  ["LuGlobe", "Hosting · Vercel", "Live at a public URL; every merge to main deploys", "11-vercel-first-deploy.png", [1907, 1080], { fx: 0.33, fy: 0.14, fw: 0.37 }],
  ["LuCreditCard", "Payments · Stripe test mode", "Checkout and customer portal in Stripe's sandbox", "18-stripe-checkout-test.jpg", [1456, 839], { fx: 0.1, fy: 0.05, fw: 0.75 }],
  ["LuSparkles", "AI · OpenAI API", "Voice notes, meeting briefings and follow-up emails", "34-ai-email-draft-1440.png", [1390, 868], { fx: 0.31, fy: 0.2, fw: 0.56 }],
  ["LuLogIn", "Sign-in · Google OAuth", "One click; we only receive name and email", "15-google-login-settings.jpg", [1495, 812], { fx: 0.29, fy: 0.16, fw: 0.42 }],
  ["LuImage", "Files · Supabase Storage", "Contact photos in a private bucket", "17-contact-photo-storage.jpg", [1456, 839], { fx: 0.12, fy: 0.08, fw: 0.6 }],
];
const tw = (W - 2 * M - 0.6) / 3, th = 2.4;
proofs.forEach(([ic, head, body, file, dims, crop], i) => {
  const x = M + (i % 3) * (tw + 0.3), y = 1.85 + Math.floor(i / 3) * (th + 0.2);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: tw, h: th, rectRadius: 0.12, fill: { color: CARD }, line: { color: LINE, width: 1 }, objectName: `proof-${head}` });
  cropShot(s, file, dims, { x: x + 0.15, y: y + 0.15, w: tw - 0.3, h: 1.3 }, crop);
  iconBadge(s, ic, x + 0.15, y + 1.6, 0.4);
  s.addText(head, { x: x + 0.65, y: y + 1.6, w: tw - 0.8, h: 0.4, fontFace: "Arial", fontSize: 14, bold: true, color: TEXT, margin: 0, valign: "middle", isTextBox: true });
  s.addText(body, { x: x + 0.15, y: y + 2.02, w: tw - 0.3, h: 0.32, fontFace: "Calibri", fontSize: 12, color: MUTED, margin: 0, valign: "top", isTextBox: true });
});
s.addNotes(`APPENDIX: not part of the 5-minute video. For the oral exam: each card is one of the assignment's technical requirements, with a screenshot of it working. Database = Supabase (6 tables: profiles, areas, contacts, contact_areas, interactions, ai_usage; RLS on all of them). Hosting = Vercel, deploys when staging is merged into main. Payments = Stripe in test mode only (card 4242 4242 4242 4242); the webhook checks Stripe's signature and is the only thing that changes a user's plan. AI = OpenAI API called from our server only (voice transcription, structured contact fields, briefings, emails), with a monthly limit per user. Sign-in = Google OAuth through Supabase Auth. File storage = contact photos in the private contact-photos bucket, resized to 512 px WebP in the browser.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Appendix" });
s.addText("Every feature, working", { placeholder: "title" });
sub(s, "Screenshots of the live app, beyond what the demo shows");
const tourShots = [
  ["36-ai-voice-recording-1440.png", [1389, 868], "Recording a voice note"],
  ["38-ai-voice-contact-draft-details-1440.png", [1389, 868], "Voice → contact: key points and first chat"],
  ["39-ai-voice-interaction-1440.png", [1389, 868], "Voice → new interaction on a profile"],
  ["34-ai-email-draft-1440.png", [1390, 868], "AI follow-up email, opens in Gmail"],
  ["22-pricing-1440.png", [1391, 868], "Pricing: Free and Premium"],
  ["20-stripe-customer-portal.jpg", [1456, 839], "Stripe portal: cancel or switch plan"],
  ["27-settings-1440.png", [1391, 868], "Settings: plan, appearance, delete account"],
  ["28-admin-1440.png", [1391, 868], "Admin panel: real totals, no contacts"],
];
const tourW = (W - 2 * M - 3 * 0.3) / 4, tourH = tourW / 1.6;
tourShots.forEach(([file, px, label], i) => {
  const x = M + (i % 4) * (tourW + 0.3), y = 1.95 + Math.floor(i / 4) * (tourH + 0.75);
  cropShot(s, file, px, { x, y, w: tourW, h: tourH }, { fw: Math.min(1, (tourW * px[1]) / (tourH * px[0])) });
  s.addText(label, { x, y: y + tourH + 0.08, w: tourW, h: 0.5, fontFace: "Calibri", fontSize: 12, color: MUTED, margin: 0, valign: "top", isTextBox: true });
});
s.addNotes(`APPENDIX: not part of the video. For the oral exam, every feature of the app: recording a voice note (up to 4 minutes, English or Spanish, audio never stored); a voice note that creates a contact (fields, areas, key points and the first conversation); a voice note that adds an interaction to a profile; a voice note that updates a saved contact (slide 7); the meeting briefing and follow-up email; pricing; Stripe's customer portal; Settings with the plan, theme and accent color, and account deletion; and the admin panel, which shows totals for the team (ADMIN_EMAILS only) and never anyone's contacts.`);

s = pres.addSlide({ masterName: "NEXUS Title Only", sectionTitle: "Appendix" });
s.addText("Submission", { placeholder: "title" });
sub(s, "Everything the assignment asks for, in one place");
const LIVE = "https://nexus-ashy-sigma-pids70lfrk.vercel.app", REPO = "https://github.com/josephhomeworksai-hash/nexus";
[
  ["LuUsers", "Team", "Joseph Benzaquen · Israel Pollack · Joel Aserraf"],
  ["LuGlobe", "Live app", "nexus-ashy-sigma-pids70lfrk.vercel.app", LIVE],
  ["LuGithub", "GitHub repository", "github.com/josephhomeworksai-hash/nexus", REPO],
  ["LuFileText", "Design document", "docs/DESIGN.md in the repository"],
  ["LuVideo", "Demo video", "5 minutes or less, following this deck's speaker notes"],
].forEach(([ic, head, body, url], i) => {
  const y = 1.95 + i * 0.95;
  iconBadge(s, ic, M, y, 0.55);
  s.addText(head, { x: M + 0.8, y: y - 0.04, w: 5.4, h: 0.3, fontFace: "Arial", fontSize: 15, bold: true, color: TEXT, margin: 0, isTextBox: true });
  s.addText(body, { x: M + 0.8, y: y + 0.28, w: 5.6, h: 0.32, fontFace: "Calibri", fontSize: 14, color: url ? "C4B5FD" : MUTED, margin: 0, isTextBox: true, ...(url ? { hyperlink: { url } } : {}) });
});
cropShot(s, "10-github-repo-public.png", [2880, 1800], { x: 7.1, y: 1.95, w: W - M - 7.1, h: 4.15 }, { fx: 0, fy: 0.03, fw: 0.7 });
tag(s, "Public repository", 7.1, 6.3);
s.addNotes(`APPENDIX: not part of the video. The submission checklist: team members, the live Vercel URL, the public GitHub repository (main = production, staging = development), the design document (docs/DESIGN.md, written from the business point of view with plans for future versions), this presentation, and the demo video of 5 minutes or less.`);
}

(async () => {
  await loadIcons();
  build();
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
