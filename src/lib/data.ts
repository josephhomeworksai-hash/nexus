// App types, helpers and the sample contacts (loaded once into the team account by scripts/seed-sample-contacts.mjs).
// The Supabase tables (docs/MASTERPLAN.md, section 7) are mapped to these shapes in src/lib/db.ts.

export type Plan = "free" | "premium";

export const INTERACTION_TYPES = [
  "Coffee",
  "Lunch",
  "Dinner",
  "Phone call",
  "Video call",
  "Meeting",
  "Event / Conference",
  "Interview",
  "Message / Email",
  "Ran into them",
  "Other",
] as const;
export type InteractionType = (typeof INTERACTION_TYPES)[number];

export const TYPE_ICON: Record<InteractionType, string> = {
  Coffee: "coffee",
  Lunch: "lunch",
  Dinner: "dinner",
  "Phone call": "phone",
  "Video call": "video",
  Meeting: "users",
  "Event / Conference": "calendar",
  Interview: "briefcase",
  "Message / Email": "mail",
  "Ran into them": "pin",
  Other: "dots",
};

// Predefined areas, grouped so the picker can show the whole list in order.
// "Other" is not a stored area: it lets the user write their own (saved per user).
export const AREA_GROUPS: { group: string; areas: string[] }[] = [
  { group: "Finance", areas: ["Finance", "Investment Banking", "Private Equity", "Private Credit", "Venture Capital", "Hedge Funds", "Asset Management", "Family Office", "Equities", "Fixed Income", "Trading", "Commercial Banking", "Private Banking / Wealth Management", "Insurance", "Fintech", "Crypto / Blockchain", "Corporate Development", "Investor Relations", "Accounting", "Audit", "Tax"] },
  { group: "Consulting & Strategy", areas: ["Consulting", "Strategy Consulting"] },
  { group: "Tech", areas: ["Technology", "Software", "Artificial Intelligence", "Cybersecurity", "Data / Analytics", "Product Management", "Design", "Startups / Entrepreneurship", "Gaming", "E-commerce", "Telecommunications"] },
  { group: "Real Estate & Build", areas: ["Real Estate", "Construction", "Architecture", "Engineering", "Infrastructure"] },
  { group: "Media & Creative", areas: ["Marketing", "Advertising", "Communications / PR", "Media & Journalism", "Entertainment", "Film & TV", "Music", "Art & Culture", "Sports"] },
  { group: "Consumer", areas: ["Retail", "Consumer Goods", "Fashion", "Luxury", "Beauty & Cosmetics", "Wellness & Fitness", "Hospitality & Tourism", "Restaurants / Food & Beverage"] },
  { group: "Industry & Energy", areas: ["Manufacturing", "Automotive", "Aerospace & Defense", "Airlines / Transportation", "Logistics", "Supply Chain", "Shipping / Maritime", "Energy", "Oil & Gas", "Mining", "Agriculture", "Environment / Sustainability"] },
  { group: "Health & Science", areas: ["Healthcare / Medicine", "Public Health", "Pharmaceuticals", "Biotech", "Psychology"] },
  { group: "Public & Social", areas: ["Law / Legal", "Government / Public Sector", "Politics", "Diplomacy / International Relations", "Military / Veterans", "Nonprofit / NGO", "Education", "Academia / Research", "Student Organizations", "Community / Religious Organizations"] },
  { group: "People & Ops", areas: ["Sales", "Human Resources", "Recruiting / Staffing", "Operations"] },
];

export const AREAS = AREA_GROUPS.flatMap((g) => g.areas);

export interface Interaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: InteractionType;
  place: string;
  notes: string;
  source: "manual" | "voice";
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  company: string;
  role: string;
  city: string;
  areas: string[];
  relationship: string;
  howWeMet: string;
  keyPoints: string;
  email: string;
  linkedin: string;
  phone: string;
  photo: string;
  nextFollowUp: string;
  followUpDate: string;
  interactions: Interaction[];
}

export const EMPTY_CONTACT: Omit<Contact, "id"> = {
  firstName: "", lastName: "", company: "", role: "", city: "", areas: [], relationship: "", howWeMet: "",
  keyPoints: "", email: "", linkedin: "", phone: "", photo: "", nextFollowUp: "", followUpDate: "",
  interactions: [],
};

// Today in the user's local time (dates are stored as plain YYYY-MM-DD).
const now = new Date();
export const TODAY = new Date(now.getFullYear(), now.getMonth(), now.getDate());
export const TODAY_ISO = [
  TODAY.getFullYear(),
  String(TODAY.getMonth() + 1).padStart(2, "0"),
  String(TODAY.getDate()).padStart(2, "0"),
].join("-");


export const VOICE_LIMIT = 100;
export const VOICE_USED = 23;

export function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function fmtDate(iso: string) {
  if (!iso) return "";
  return parseDate(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
export function daysSince(iso: string) {
  return Math.round((TODAY.getTime() - parseDate(iso).getTime()) / 86400000);
}
export function agoLabel(iso: string) {
  const d = daysSince(iso);
  if (d <= 0) return "today";
  if (d === 1) return "yesterday";
  if (d < 60) return `${d} days ago`;
  const m = Math.round(d / 30);
  return `${m} months ago`;
}
export function fullName(c: Pick<Contact, "firstName" | "lastName">) {
  return `${c.firstName} ${c.lastName}`.trim();
}
export function hasContactInfo(c: Pick<Contact, "email" | "linkedin" | "phone">) {
  return Boolean(c.email.trim() || c.linkedin.trim() || c.phone.trim());
}
export function sortedInteractions(c: Contact) {
  return [...c.interactions].sort((a, b) => (a.date < b.date ? 1 : -1));
}
export function lastInteraction(c: Contact) {
  return sortedInteractions(c)[0];
}
export function typeSummary(c: Contact) {
  const counts = new Map<string, number>();
  c.interactions.forEach((i) => counts.set(i.type, (counts.get(i.type) ?? 0) + 1));
  return [...counts.entries()].map(([t, n]) => `${n}× ${t}`).join(" · ");
}

export const SEED_CONTACTS: Contact[] = [
  {
    id: "daniel-katz",
    firstName: "Daniel", lastName: "Katz", company: "Goldman Sachs", role: "Equities Analyst", city: "New York",
    areas: ["Finance", "Equities", "Trading"],
    relationship: "Met at a Goldman Sachs networking night",
    howWeMet: "Goldman Sachs campus recruiting night at NYU Stern. He was on the Equities panel and stayed after to answer questions.",
    keyPoints: "Big Knicks fan · Ran the NYC marathon last year · Started on the sales desk before moving to research · Happy to refer strong sophomores for the summer program",
    email: "daniel.katz@gs.com", linkedin: "linkedin.com/in/danielkatz", phone: "",
    photo: "", nextFollowUp: "Send him my updated resume before applications open", followUpDate: "2027-01-08",
    interactions: [
      { id: "i1", date: "2026-12-04", type: "Coffee", place: "Blue Bottle, 200 West St", notes: "Walked me through a day on the Equities desk. Said the summer analyst application opens in January and offered to look at my resume first.", source: "voice" },
      { id: "i2", date: "2026-10-21", type: "Phone call", place: "", notes: "20-minute call about sales vs. research. Recommended reading the firm's weekly market notes before any interview.", source: "manual" },
      { id: "i3", date: "2026-09-17", type: "Event / Conference", place: "NYU Stern, Tisch Hall", notes: "First met at the recruiting night. Talked about how he got his start and the Knicks season.", source: "manual" },
    ],
  },
  {
    id: "sarah-levy",
    firstName: "Sarah", lastName: "Levy", company: "BCG", role: "Consultant", city: "Boston",
    areas: ["Consulting", "Strategy Consulting"],
    relationship: "Friend of my cousin Rebecca",
    howWeMet: "Rebecca introduced us over text when I said I was curious about consulting.",
    keyPoints: "Works mostly on consumer goods cases · Did her MBA at Wharton · Loves pottery · Says case prep in pairs is what made the difference",
    email: "levy.sarah@bcg.com", linkedin: "linkedin.com/in/sarahlevy", phone: "(646) 555-0193",
    photo: "", nextFollowUp: "Ask her for a mock case in January", followUpDate: "2027-01-12",
    interactions: [
      { id: "i1", date: "2026-11-24", type: "Lunch", place: "Sweetgreen, Hudson Yards", notes: "Explained the BCG recruiting timeline and how staffing works. Offered to do a mock case with me.", source: "manual" },
      { id: "i2", date: "2026-11-02", type: "Video call", place: "Zoom", notes: "Intro call. Talked about why she picked consulting over banking.", source: "manual" },
    ],
  },
  {
    id: "michael-torres",
    firstName: "Michael", lastName: "Torres", company: "Related Companies", role: "Development Associate", city: "New York",
    areas: ["Real Estate", "Finance", "Construction"],
    relationship: "Family friend — his dad knows my dad",
    howWeMet: "Family dinner in Miami. He had just moved to New York for the Related job.",
    keyPoints: "Working on a mixed-use project in Hudson Yards · Wants to start his own fund one day · Plays padel every Sunday · Engaged, wedding in May",
    email: "mtorres@related.com", linkedin: "", phone: "(305) 555-0121",
    photo: "", nextFollowUp: "", followUpDate: "",
    interactions: [
      { id: "i1", date: "2026-12-11", type: "Ran into them", place: "Padel Haus, Williamsburg", notes: "Me lo topé en el padel. Me contó que están contratando un analista junior para el proyecto de Hudson Yards y que le mande mi CV.", source: "voice" },
      { id: "i2", date: "2026-08-30", type: "Dinner", place: "Miami", notes: "Family dinner. He explained how development deals get financed.", source: "manual" },
      { id: "i3", date: "2026-10-05", type: "Coffee", place: "Hudson Yards", notes: "Showed me the site. Talked about the difference between development and acquisitions.", source: "manual" },
    ],
  },
  {
    id: "priya-shah",
    firstName: "Priya", lastName: "Shah", company: "Sequoia Capital", role: "Investor", city: "San Francisco",
    areas: ["Venture Capital", "Startups / Entrepreneurship", "Technology"],
    relationship: "Speaker at the Stern entrepreneurship conference",
    howWeMet: "She gave the keynote and I asked a question about fintech in LatAm.",
    keyPoints: "Focus on early-stage fintech · Born in Mumbai, grew up in London · Reads every cold email that is under 5 lines",
    email: "", linkedin: "linkedin.com/in/priyashah", phone: "",
    photo: "", nextFollowUp: "Send a short note with the fintech idea", followUpDate: "2026-12-20",
    interactions: [
      { id: "i1", date: "2026-11-14", type: "Event / Conference", place: "NYU Stern, Paulson Auditorium", notes: "Talked for five minutes after her keynote. She said to connect on LinkedIn and send a short note.", source: "manual" },
    ],
  },
  {
    id: "james-oconnor",
    firstName: "James", lastName: "O'Connor", company: "", role: "", city: "Greenwich",
    areas: ["Hedge Funds"],
    relationship: "Sat next to him at a wedding",
    howWeMet: "Same table at Jonathan's wedding in Boston.",
    keyPoints: "Works at a hedge fund in Greenwich, did not catch the name · Went to Boston College · Into sailing",
    email: "", linkedin: "", phone: "",
    photo: "", nextFollowUp: "Ask Jonathan for his contact", followUpDate: "",
    interactions: [
      { id: "i1", date: "2026-10-18", type: "Event / Conference", place: "Boston", notes: "Talked about macro funds and sailing. Said to reach out if I am ever in Greenwich.", source: "voice" },
    ],
  },
  {
    id: "emily-chen",
    firstName: "Emily", lastName: "Chen", company: "McKinsey & Company", role: "Business Analyst", city: "New York",
    areas: ["Consulting", "Strategy Consulting", "Healthcare / Medicine"],
    relationship: "Stern alum, two years ahead of me",
    howWeMet: "Stern alumni coffee chat program matched us.",
    keyPoints: "Healthcare practice · From San Francisco · Ran the Stern consulting club · Vegetarian",
    email: "emily_chen@mckinsey.com", linkedin: "linkedin.com/in/emilychen", phone: "",
    photo: "", nextFollowUp: "", followUpDate: "",
    interactions: [
      { id: "i1", date: "2026-09-29", type: "Coffee", place: "Think Coffee, Mercer St", notes: "Gave me her casebook list and told me to apply for the sophomore diversity program.", source: "manual" },
      { id: "i2", date: "2026-11-30", type: "Message / Email", place: "", notes: "Sent me the link to the McKinsey campus event in February.", source: "manual" },
    ],
  },
  {
    id: "david-benaim",
    firstName: "David", lastName: "Benaim", company: "J.P. Morgan", role: "Investment Banking Associate", city: "New York",
    areas: ["Investment Banking", "Finance"],
    relationship: "Friend of a friend of Joel",
    howWeMet: "Joel brought him to a Shabbat dinner.",
    keyPoints: "M&A in the consumer group · Moved from Madrid three years ago · Huge Real Madrid fan · Thinking about business school",
    email: "david.benaim@jpmorgan.com", linkedin: "linkedin.com/in/davidbenaim", phone: "(917) 555-0166",
    photo: "", nextFollowUp: "", followUpDate: "",
    interactions: [
      { id: "i1", date: "2026-07-12", type: "Dinner", place: "Upper West Side", notes: "Met at dinner. He explained what an associate actually does all day.", source: "manual" },
    ],
  },
  {
    id: "laura-mendes",
    firstName: "Laura", lastName: "Mendes", company: "Stripe", role: "Product Manager", city: "San Francisco",
    areas: ["Technology", "Fintech", "Product Management"],
    relationship: "Guest lecturer in my AI product class",
    howWeMet: "She came to class to talk about building payment products.",
    keyPoints: "Leads a payments onboarding team · From São Paulo · Started in consulting, then switched to product · Mentors first-gen students",
    email: "laura.mendes@stripe.com", linkedin: "linkedin.com/in/lauramendes", phone: "",
    photo: "", nextFollowUp: "Show her our class project demo", followUpDate: "2026-12-18",
    interactions: [
      { id: "i1", date: "2026-12-09", type: "Meeting", place: "NYU Stern, KMC 2-60", notes: "Stayed after class. She liked the idea of our project and said to send a demo when it is live.", source: "manual" },
    ],
  },
];

// Sample result of a voice note that creates a new contact (what the AI would return).
export const VOICE_CONTACT_DRAFT = {
  contact: {
    firstName: "Rachel", lastName: "Stein", company: "Blackstone", role: "Real Estate Associate", city: "New York",
    areas: ["Real Estate", "Private Equity"],
    relationship: "Friend of Joel's cousin",
    howWeMet: "Joel introduced us at the Stern real estate club mixer.",
    keyPoints: "Loves tennis · Grew up in Miami · Wants to move into acquisitions · Has a golden retriever named Milo",
    email: "rachel.stein@blackstone.com", linkedin: "", phone: "(212) 555-0147",
    nextFollowUp: "Send her the article on Miami multifamily and ask for a coffee in January",
    followUpDate: "2027-01-10",
  },
  first: {
    date: "2026-12-15",
    type: "Event / Conference" as InteractionType,
    place: "NYU Stern, Kaufman Management Center",
    notes: "Talked about how she got into Blackstone from a smaller shop, the Miami multifamily market and why she wants to move into acquisitions.",
  },
};

// Sample result of a voice note added to an existing contact.
export const VOICE_INTERACTION_DRAFT = {
  date: "2026-12-15",
  type: "Lunch" as InteractionType,
  place: "Joe & The Juice, Bryant Park",
  notes: "Quick lunch. Talked about interview season and what teams are hiring. Offered to introduce me to someone on their team in January.",
  keyPointAdded: "Offered an intro to a teammate in January",
};
