"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  EMPTY_CONTACT, INTERACTION_TYPES, MAX_LEN, appendKeyPoints, fullName, hasContactInfo, todayIso,
  type Contact, type InteractionType,
} from "@/lib/data";
import { PHOTO_MAX_BYTES, PHOTO_TYPES, preparePhoto } from "@/lib/photo";
import { useStore } from "@/lib/store";
import { AreaPicker } from "./area-picker";
import { Icon } from "./icons";
import { Avatar, Field, PremiumTag } from "./ui";
import { VoiceRecorder } from "./voice";

type Draft = Omit<Contact, "id">;

/** What /api/ai/voice-contact returns (see src/app/api/ai/voice-contact/route.ts). */
type VoiceContactDraft = {
  contact: Pick<Draft, "firstName" | "lastName" | "company" | "role" | "city" | "areas" | "relationship" | "howWeMet"
    | "keyPoints" | "email" | "linkedin" | "phone" | "nextFollowUp" | "followUpDate">;
  first: { date: string; type: InteractionType; place: string; notes: string };
};

/** What /api/ai/voice-update returns: only what the user said is new (empty string = no change). */
type VoiceContactUpdate = {
  changes: Pick<Draft, "firstName" | "lastName" | "company" | "role" | "city" | "relationship" | "howWeMet"
    | "email" | "linkedin" | "phone" | "nextFollowUp" | "followUpDate">;
  keyPointsToAdd: string[];
  areasToAdd: string[];
};

const FIELD_LABELS: Record<keyof VoiceContactUpdate["changes"], string> = {
  firstName: "First name", lastName: "Last name", company: "Company", role: "Role", city: "City",
  relationship: "Relationship", howWeMet: "How we met", email: "Email", linkedin: "LinkedIn", phone: "Phone",
  nextFollowUp: "Next follow-up", followUpDate: "Follow-up date",
};

export function ContactForm({ existing, startWithVoice }: { existing?: Contact; startWithVoice?: boolean }) {
  const router = useRouter();
  const { plan, openUpgrade, addContact, updateContact, showToast } = useStore();
  const editing = Boolean(existing);

  const [f, setF] = useState<Draft>(existing ? { ...existing } : { ...EMPTY_CONTACT });
  const [first, setFirst] = useState({ date: todayIso(), type: "Coffee" as InteractionType, place: "", notes: "" });
  const [recording, setRecording] = useState(Boolean(startWithVoice) && plan === "premium" && !editing);
  const [aiDraft, setAiDraft] = useState(false);
  const [aiUpdated, setAiUpdated] = useState<string[] | null>(null);
  const [verify, setVerify] = useState({ email: false, phone: false });
  const [nameError, setNameError] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [photoBlob, setPhotoBlob] = useState<Blob | null>(null);
  const [saving, setSaving] = useState(false);
  // Set at once (not on the next render), so even taps a few milliseconds apart only save once.
  const savingRef = useRef(false);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setF((p) => ({ ...p, [k]: v }));

  const fillFromVoice = (draft: VoiceContactDraft) => {
    // Keep anything already typed; the AI only fills fields it heard something for.
    setF((p) => {
      const next = { ...p };
      for (const [k, v] of Object.entries(draft.contact) as [keyof VoiceContactDraft["contact"], string & string[]][]) {
        if (Array.isArray(v) ? v.length : v) (next as Record<string, unknown>)[k] = v;
      }
      return next;
    });
    setFirst(draft.first);
    setVerify({ email: Boolean(draft.contact.email), phone: Boolean(draft.contact.phone) });
    setAiDraft(true);
    setRecording(false);
    setNameError(false);
  };

  const fillFromUpdate = (u: VoiceContactUpdate) => {
    // Only what the user said is new changes; key points and areas are added, never removed.
    const next = { ...f };
    const changed: string[] = [];
    for (const [k, v] of Object.entries(u.changes) as [keyof VoiceContactUpdate["changes"], string][]) {
      if (v && v !== f[k]) {
        next[k] = v;
        changed.push(FIELD_LABELS[k]);
      }
    }
    const known = f.keyPoints.toLowerCase();
    const newPoints = u.keyPointsToAdd.filter((k) => !known.includes(k.toLowerCase()));
    if (newPoints.length) {
      next.keyPoints = appendKeyPoints(f.keyPoints, newPoints);
      changed.push("Key points");
    }
    const newAreas = u.areasToAdd.filter((a) => !f.areas.includes(a));
    if (newAreas.length) {
      next.areas = [...f.areas, ...newAreas];
      changed.push("Areas");
    }
    setF(next);
    setAiUpdated(changed);
    setVerify({ email: Boolean(u.changes.email), phone: Boolean(u.changes.phone) });
    setRecording(false);
  };

  const onPhoto = async (file?: File) => {
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) return setPhotoError("Use a JPG, PNG or WebP image.");
    if (file.size > PHOTO_MAX_BYTES) return setPhotoError("That photo is over 5 MB. Please choose a smaller one.");
    try {
      const blob = await preparePhoto(file);
      setPhotoError("");
      setPhotoBlob(blob);
      set("photo", URL.createObjectURL(blob));
    } catch {
      setPhotoError("We couldn't read that image. Try another one.");
    }
  };

  const save = () => {
    if (savingRef.current) return; // a double tap must not save the contact twice
    if (!f.firstName.trim()) {
      setNameError(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    savingRef.current = true;
    setSaving(true);
    if (existing) {
      updateContact(existing.id, f, photoBlob ?? undefined);
      showToast("Changes saved");
      router.push(`/contacts/${existing.id}`);
      return;
    }
    const hasFirst = first.notes.trim() || first.place.trim();
    const id = addContact({
      ...f,
      interactions: hasFirst ? [{ id: "i-first", ...first, source: aiDraft ? "voice" : "manual" }] : [],
    }, photoBlob ?? undefined);
    showToast(`${f.firstName} added to your portfolio`);
    router.push(`/contacts/${id}`);
  };

  const missingInfo = !hasContactInfo(f);
  const backHref = existing ? `/contacts/${existing.id}` : "/contacts";

  return (
    <div className="mx-auto max-w-2xl">
      <Link href={backHref} className="mb-5 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="back" size={16} /> {existing ? fullName(existing) : "Portfolio"}
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">{editing ? "Edit contact" : "Add contact"}</h1>

      {/* Voice entry */}
      {editing ? (
        <button
          type="button"
          onClick={() => (plan === "premium" ? setRecording(true) : openUpgrade())}
          className="card card-hover mt-6 flex w-full items-center gap-4 p-4 text-left sm:p-5"
        >
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
            <Icon name="mic" size={24} />
          </span>
          <span className="flex-1">
            <span className="flex items-center gap-2 font-semibold">Update with a voice note <PremiumTag /></span>
            <span className="mt-0.5 block text-sm text-muted">Say what&apos;s new: an email, a new job, a city, things to remember. AI changes only what you mention, for you to review.</span>
          </span>
          {plan === "free" && <Icon name="lock" className="shrink-0 text-dim" />}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => (plan === "premium" ? setRecording(true) : openUpgrade())}
          className="card card-hover mt-6 flex w-full items-center gap-4 p-4 text-left sm:p-5"
          
        >
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-on-accent" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
            <Icon name="mic" size={24} />
          </span>
          <span className="flex-1">
            <span className="flex items-center gap-2 font-semibold">Tell us instead of typing <PremiumTag /></span>
            <span className="mt-0.5 block text-sm text-muted">Say how, when and where you met and what you talked about. AI fills in the form for you to review.</span>
          </span>
          {plan === "free" && <Icon name="lock" className="shrink-0 text-dim" />}
        </button>
      )}

      {aiUpdated && (
        <div className="notice-ai mt-5">
          <Icon name="sparkle" className="mt-0.5 shrink-0" />
          <span>
            {aiUpdated.length
              ? <><strong>AI updated: {aiUpdated.join(", ")}.</strong> Review the changes, then save. Nothing is saved until you approve. Your audio was not kept.</>
              : <><strong>Nothing new to update.</strong> The voice note didn&apos;t mention anything different from what&apos;s already saved.</>}
          </span>
        </div>
      )}

      {aiDraft && (
        <div className="notice-ai mt-5">
          <Icon name="sparkle" className="mt-0.5 shrink-0" />
          <span><strong>AI draft from your voice note.</strong> Review and correct anything before saving. Nothing is saved until you approve. Your audio was not kept.</span>
        </div>
      )}

      <div className="card mt-5 space-y-5 p-5 sm:p-7">
        {/* Photo */}
        <div className="flex items-center gap-4">
          <Avatar name={fullName(f) || "?"} photo={f.photo} size={68} />
          <div>
            <label className="btn btn-sm cursor-pointer">
              <Icon name="camera" size={15} /> {f.photo ? "Change photo" : "Add photo"}
              <input type="file" accept={PHOTO_TYPES.join(",")} className="hidden" onChange={(e) => void onPhoto(e.target.files?.[0])} />
            </label>
            <p className={`mt-1.5 text-xs ${photoError ? "text-danger" : "text-dim"}`}>{photoError || "JPG, PNG or WebP, up to 5 MB."}</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={<>First name <span className="text-danger">*</span></>}>
            <input
              className="input"
              style={nameError ? { borderColor: "var(--color-danger)" } : undefined}
              value={f.firstName} maxLength={MAX_LEN.firstName}
              onChange={(e) => { set("firstName", e.target.value); setNameError(false); }}
              placeholder="Daniel"
            />
            {nameError && <span className="mt-1.5 block text-xs text-danger">A name is the only thing we need to save this contact.</span>}
          </Field>
          <Field label="Last name"><input className="input" value={f.lastName} maxLength={MAX_LEN.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder="Katz" /></Field>
          <Field label="Company"><input className="input" value={f.company} maxLength={MAX_LEN.company} onChange={(e) => set("company", e.target.value)} placeholder="Goldman Sachs" /></Field>
          <Field label="Role"><input className="input" value={f.role} maxLength={MAX_LEN.role} onChange={(e) => set("role", e.target.value)} placeholder="Equities Analyst" /></Field>
          <Field label="City"><input className="input" value={f.city} maxLength={MAX_LEN.city} onChange={(e) => set("city", e.target.value)} placeholder="New York" /></Field>
        </div>

        {/* Areas */}
        <div>
          <span className="label">Areas <span className="text-dim">· pick as many as apply</span></span>
          <AreaPicker value={f.areas} onChange={(areas) => set("areas", areas)} />
        </div>

        <Field label="Relationship to me" hint="In your own words: “friend”, “friend of a friend of Joel”, “met at a BCG conference”.">
          <input className="input" value={f.relationship} maxLength={MAX_LEN.relationship} onChange={(e) => set("relationship", e.target.value)} />
        </Field>
        <Field label="How we met"><textarea className="input" rows={2} value={f.howWeMet} maxLength={MAX_LEN.howWeMet} onChange={(e) => set("howWeMet", e.target.value)} /></Field>
        <Field label="Key points" hint="What they like, interests, family, goals.">
          <textarea className="input" rows={3} value={f.keyPoints} maxLength={MAX_LEN.keyPoints} onChange={(e) => set("keyPoints", e.target.value)} />
        </Field>
      </div>

      {/* Contact info */}
      <div className="card mt-5 space-y-4 p-5 sm:p-7">
        <h2 className="font-semibold">Contact info</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={<span className="flex items-center gap-2">Email {verify.email && <VerifyTag onClick={() => setVerify((v) => ({ ...v, email: false }))} />}</span>}>
            <input className="input" type="email" value={f.email} maxLength={MAX_LEN.email} onChange={(e) => set("email", e.target.value)} placeholder="name@company.com" />
          </Field>
          <Field label={<span className="flex items-center gap-2">Phone {verify.phone && <VerifyTag onClick={() => setVerify((v) => ({ ...v, phone: false }))} />}</span>}>
            <input className="input" type="tel" value={f.phone} maxLength={MAX_LEN.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(212) 555-0100" />
          </Field>
        </div>
        <Field label="LinkedIn"><input className="input" value={f.linkedin} maxLength={MAX_LEN.linkedin} onChange={(e) => set("linkedin", e.target.value)} placeholder="linkedin.com/in/…" /></Field>
        {(verify.email || verify.phone) && (
          <p className="text-xs text-warn">Dictated emails and phone numbers are easy to get wrong. Check them, then tap “Verify” to confirm.</p>
        )}
        {missingInfo && (
          <div className="notice-warn">
            <Icon name="alert" className="mt-0.5 shrink-0" />
            <span>No contact info yet. You can still save, but we strongly recommend adding an email, LinkedIn or phone when you can.</span>
          </div>
        )}
      </div>

      {/* First interaction (new contacts only) */}
      {!editing && (
        <div className="card mt-5 space-y-4 p-5 sm:p-7">
          <h2 className="font-semibold">First interaction <span className="text-sm font-normal text-dim">· optional</span></h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date"><input className="input" type="date" required value={first.date} max={todayIso()} onChange={(e) => setFirst({ ...first, date: e.target.value || todayIso() })} /></Field>
            <Field label="Type">
              <select className="input" value={first.type} onChange={(e) => setFirst({ ...first, type: e.target.value as InteractionType })}>
                {INTERACTION_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Place"><input className="input" value={first.place} maxLength={MAX_LEN.place} onChange={(e) => setFirst({ ...first, place: e.target.value })} /></Field>
          <Field label="What we talked about"><textarea className="input" rows={3} value={first.notes} maxLength={MAX_LEN.notes} onChange={(e) => setFirst({ ...first, notes: e.target.value })} /></Field>
        </div>
      )}

      {/* Follow-up */}
      <div className="card mt-5 grid gap-4 p-5 sm:grid-cols-[1fr_180px] sm:p-7">
        <Field label="Next follow-up"><input className="input" value={f.nextFollowUp} maxLength={MAX_LEN.nextFollowUp} onChange={(e) => set("nextFollowUp", e.target.value)} placeholder="Send my resume, ask for a coffee…" /></Field>
        <Field label="By"><input className="input" type="date" value={f.followUpDate} onChange={(e) => set("followUpDate", e.target.value)} /></Field>
      </div>

      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className="btn btn-lg">Cancel</Link>
        <button className="btn btn-primary btn-lg" onClick={save} disabled={saving}>
          <Icon name="check" /> {editing ? "Save changes" : aiDraft ? "Approve & save" : "Save contact"}
        </button>
      </div>

      {recording && existing && (
        <VoiceRecorder<VoiceContactUpdate>
          title={`Update ${fullName(existing)}`}
          prompt="Say what's new about them: contact info, job, city, things to remember."
          endpoint="/api/ai/voice-update"
          fields={{ contactId: existing.id }}
          onResult={fillFromUpdate}
          onClose={() => setRecording(false)}
        />
      )}
      {recording && !existing && (
        <VoiceRecorder<VoiceContactDraft>
          title="New contact from a voice note"
          prompt="Tell us how, when and where you met and what you talked about."
          endpoint="/api/ai/voice-contact"
          onResult={fillFromVoice}
          onClose={() => setRecording(false)}
        />
      )}
    </div>
  );
}

function VerifyTag({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); onClick(); }} className="chip chip-warn !h-5 cursor-pointer !px-2 !text-[10.5px]">
      Verify
    </button>
  );
}
