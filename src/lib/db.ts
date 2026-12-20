// Maps Supabase rows (snake_case) to the app's shapes in data.ts (camelCase) and back.
import { MAX_LEN, clip, type Contact, type Interaction, type InteractionType } from "./data";

export type ContactRow = {
  id: string;
  first_name: string;
  last_name: string;
  company: string;
  role: string;
  city: string;
  relationship: string;
  how_we_met: string;
  key_points: string;
  email: string;
  linkedin: string;
  phone: string;
  photo_path: string;
  next_follow_up: string;
  follow_up_date: string | null;
  created_at: string;
};

export type InteractionRow = {
  id: string;
  contact_id: string;
  date: string;
  type: string;
  place: string;
  notes: string;
  source: "manual" | "voice";
};

export type AreaRow = { id: string; name: string; group_name: string | null; sort_order: number; user_id: string | null };
export type ContactAreaRow = { contact_id: string; area_id: string };

export const CONTACT_COLUMNS =
  "id, first_name, last_name, company, role, city, relationship, how_we_met, key_points, email, linkedin, phone, photo_path, next_follow_up, follow_up_date, created_at";
export const INTERACTION_COLUMNS = "id, contact_id, date, type, place, notes, source";

export function toInteraction(r: InteractionRow): Interaction {
  return { id: r.id, date: r.date, type: r.type as InteractionType, place: r.place, notes: r.notes, source: r.source };
}

export function toContact(r: ContactRow, areas: string[], interactions: Interaction[], photoUrl = ""): Contact {
  return {
    id: r.id,
    firstName: r.first_name,
    lastName: r.last_name,
    company: r.company,
    role: r.role,
    city: r.city,
    areas,
    relationship: r.relationship,
    howWeMet: r.how_we_met,
    keyPoints: r.key_points,
    email: r.email,
    linkedin: r.linkedin,
    phone: r.phone,
    photo: photoUrl, // Temporary signed link to the private file in Storage (photo_path).
    nextFollowUp: r.next_follow_up,
    followUpDate: r.follow_up_date ?? "",
    interactions,
  };
}

// Only the plain contact columns; areas, interactions and the photo are saved separately.
const FIELD_TO_COLUMN = {
  firstName: "first_name",
  lastName: "last_name",
  company: "company",
  role: "role",
  city: "city",
  relationship: "relationship",
  howWeMet: "how_we_met",
  keyPoints: "key_points",
  email: "email",
  linkedin: "linkedin",
  phone: "phone",
  nextFollowUp: "next_follow_up",
  followUpDate: "follow_up_date",
} as const;

export function toContactColumns(patch: Partial<Contact>) {
  const row: Record<string, string | null> = {};
  for (const [field, column] of Object.entries(FIELD_TO_COLUMN)) {
    const value = patch[field as keyof typeof FIELD_TO_COLUMN];
    if (value === undefined) continue;
    const max = MAX_LEN[field as keyof typeof MAX_LEN];
    const text = String(value).trim();
    // Never send more than the database accepts (it would refuse the whole save).
    row[column] = column === "follow_up_date" ? text || null : max ? clip(text, max) : text;
  }
  return row;
}
