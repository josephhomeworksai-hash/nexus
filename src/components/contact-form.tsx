"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AREAS, EMPTY_CONTACT, INTERACTION_TYPES, TODAY_ISO, VOICE_CONTACT_DRAFT, fullName, hasContactInfo,
  type Contact, type InteractionType,
} from "@/lib/data";
import { useStore } from "@/lib/store";
import { Icon } from "./icons";
import { Avatar, Field, PremiumTag } from "./ui";
import { VoiceRecorder } from "./voice";

type Draft = Omit<Contact, "id">;

export function ContactForm({ existing, startWithVoice }: { existing?: Contact; startWithVoice?: boolean }) {
  const router = useRouter();
  const { plan, openUpgrade, addContact, updateContact, customAreas, addCustomArea, showToast } = useStore();
  const editing = Boolean(existing);

  const [f, setF] = useState<Draft>(existing ? { ...existing } : { ...EMPTY_CONTACT });
  const [first, setFirst] = useState({ date: TODAY_ISO, type: "Coffee" as InteractionType, place: "", notes: "" });
  const [recording, setRecording] = useState(Boolean(startWithVoice) && plan === "premium" && !editing);
  const [aiDraft, setAiDraft] = useState(false);
  const [verify, setVerify] = useState({ email: false, phone: false });
  const [nameError, setNameError] = useState(false);
  const [areaQuery, setAreaQuery] = useState("");
  const [photoError, setPhotoError] = useState("");

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setF((p) => ({ ...p, [k]: v }));

  const fillFromVoice = () => {
    setF((p) => ({ ...p, ...VOICE_CONTACT_DRAFT.contact }));
    setFirst(VOICE_CONTACT_DRAFT.first);
    setVerify({ email: true, phone: true });
    setAiDraft(true);
    setRecording(false);
    setNameError(false);
  };

  const allAreas = [...AREAS, ...customAreas];
  const query = areaQuery.trim();
  const matches = query
    ? allAreas.filter((a) => a.toLowerCase().includes(query.toLowerCase()) && !f.areas.includes(a)).slice(0, 7)
    : [];
  const exact = allAreas.some((a) => a.toLowerCase() === query.toLowerCase());

  const addArea = (a: string) => {
    if (!f.areas.includes(a)) set("areas", [...f.areas, a]);
    setAreaQuery("");
  };

  const onPhoto = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setPhotoError("Only image files are allowed.");
    if (file.size > 5 * 1024 * 1024) return setPhotoError("That photo is over 5 MB. Please choose a smaller one.");
    setPhotoError("");
    set("photo", URL.createObjectURL(file));
  };

  const save = () => {
    if (!f.firstName.trim()) {
      setNameError(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (existing) {
      updateContact(existing.id, f);
      showToast("Changes saved");
      router.push(`/contacts/${existing.id}`);
      return;
    }
    const hasFirst = first.notes.trim() || first.place.trim();
    const id = addContact({
      ...f,
      interactions: hasFirst ? [{ id: "i-first", ...first, source: aiDraft ? "voice" : "manual" }] : [],
    });
    showToast(`${f.firstName} added to your portfolio`);
    router.push(`/contacts/${id}`);
  };

  const missingInfo = !hasContactInfo(f);
  const backHref = existing ? `/contacts/${existing.id}` : "/contacts";

  return (
    <div className="fade-up mx-auto max-w-2xl">
      <Link href={backHref} className="mb-5 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="back" size={16} /> {existing ? fullName(existing) : "Portfolio"}
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">{editing ? "Edit contact" : "Add contact"}</h1>

      {/* Voice entry */}
      {!editing && (
        <button
          type="button"
          onClick={() => (plan === "premium" ? setRecording(true) : openUpgrade())}
          className="card card-hover mt-6 flex w-full items-center gap-4 p-4 text-left sm:p-5"
          style={{ borderColor: "rgba(124,92,255,.4)" }}
        >
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white" style={{ background: "linear-gradient(135deg,#7c5cff,#4f8cff)" }}>
            <Icon name="mic" size={24} />
          </span>
          <span className="flex-1">
            <span className="flex items-center gap-2 font-semibold">Tell us instead of typing <PremiumTag /></span>
            <span className="mt-0.5 block text-sm text-muted">Say how, when and where you met and what you talked about. AI fills in the form for you to review.</span>
          </span>
          {plan === "free" && <Icon name="lock" className="shrink-0 text-dim" />}
        </button>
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
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>
            <p className={`mt-1.5 text-xs ${photoError ? "text-danger" : "text-dim"}`}>{photoError || "Images only, up to 5 MB."}</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={<>First name <span className="text-danger">*</span></>}>
            <input
              className="input"
              style={nameError ? { borderColor: "var(--color-danger)" } : undefined}
              value={f.firstName}
              onChange={(e) => { set("firstName", e.target.value); setNameError(false); }}
              placeholder="Daniel"
            />
            {nameError && <span className="mt-1.5 block text-xs text-danger">A name is the only thing we need to save this contact.</span>}
          </Field>
          <Field label="Last name"><input className="input" value={f.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder="Katz" /></Field>
          <Field label="Company"><input className="input" value={f.company} onChange={(e) => set("company", e.target.value)} placeholder="Goldman Sachs" /></Field>
          <Field label="Role"><input className="input" value={f.role} onChange={(e) => set("role", e.target.value)} placeholder="Equities Analyst" /></Field>
        </div>

        {/* Areas */}
        <div>
          <span className="label">Areas <span className="text-dim">· pick as many as apply</span></span>
          {f.areas.length > 0 && (
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {f.areas.map((a) => (
                <button key={a} type="button" className="chip cursor-pointer" onClick={() => set("areas", f.areas.filter((x) => x !== a))} aria-label={`Remove ${a}`}>
                  {a} <Icon name="x" size={11} />
                </button>
              ))}
            </div>
          )}
          <div className="relative">
            <input className="input" value={areaQuery} onChange={(e) => setAreaQuery(e.target.value)} placeholder="Type to find an area: Finance, Consulting, Real Estate…" />
            {query && (
              <div className="pop absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-xl border border-line2 bg-surface2 shadow-2xl">
                {matches.map((a) => (
                  <button key={a} type="button" className="block w-full px-3.5 py-2.5 text-left text-sm hover:bg-white/[0.06]" onClick={() => addArea(a)}>{a}</button>
                ))}
                {!exact && (
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 border-t border-line px-3.5 py-2.5 text-left text-sm text-accent hover:bg-white/[0.06]"
                    onClick={() => { addCustomArea(query); addArea(query); }}
                  >
                    <Icon name="plus" size={14} /> Other: add “{query}” as your own area
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <Field label="Relationship to me" hint="In your own words: “friend”, “friend of a friend of Joel”, “met at a BCG conference”.">
          <input className="input" value={f.relationship} onChange={(e) => set("relationship", e.target.value)} />
        </Field>
        <Field label="How we met"><textarea className="input" rows={2} value={f.howWeMet} onChange={(e) => set("howWeMet", e.target.value)} /></Field>
        <Field label="Key points" hint="What they like, interests, family, goals.">
          <textarea className="input" rows={3} value={f.keyPoints} onChange={(e) => set("keyPoints", e.target.value)} />
        </Field>
      </div>

      {/* Contact info */}
      <div className="card mt-5 space-y-4 p-5 sm:p-7">
        <h2 className="font-semibold">Contact info</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={<span className="flex items-center gap-2">Email {verify.email && <VerifyTag onClick={() => setVerify((v) => ({ ...v, email: false }))} />}</span>}>
            <input className="input" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="name@company.com" />
          </Field>
          <Field label={<span className="flex items-center gap-2">Phone {verify.phone && <VerifyTag onClick={() => setVerify((v) => ({ ...v, phone: false }))} />}</span>}>
            <input className="input" type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(212) 555-0100" />
          </Field>
        </div>
        <Field label="LinkedIn"><input className="input" value={f.linkedin} onChange={(e) => set("linkedin", e.target.value)} placeholder="linkedin.com/in/…" /></Field>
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
            <Field label="Date"><input className="input" type="date" value={first.date} max={TODAY_ISO} onChange={(e) => setFirst({ ...first, date: e.target.value })} /></Field>
            <Field label="Type">
              <select className="input" value={first.type} onChange={(e) => setFirst({ ...first, type: e.target.value as InteractionType })}>
                {INTERACTION_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Place"><input className="input" value={first.place} onChange={(e) => setFirst({ ...first, place: e.target.value })} /></Field>
          <Field label="What we talked about"><textarea className="input" rows={3} value={first.notes} onChange={(e) => setFirst({ ...first, notes: e.target.value })} /></Field>
        </div>
      )}

      {/* Follow-up */}
      <div className="card mt-5 grid gap-4 p-5 sm:grid-cols-[1fr_180px] sm:p-7">
        <Field label="Next follow-up"><input className="input" value={f.nextFollowUp} onChange={(e) => set("nextFollowUp", e.target.value)} placeholder="Send my resume, ask for a coffee…" /></Field>
        <Field label="By"><input className="input" type="date" value={f.followUpDate} onChange={(e) => set("followUpDate", e.target.value)} /></Field>
      </div>

      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className="btn btn-lg">Cancel</Link>
        <button className="btn btn-primary btn-lg" onClick={save}>
          <Icon name="check" /> {editing ? "Save changes" : aiDraft ? "Approve & save" : "Save contact"}
        </button>
      </div>

      {recording && (
        <VoiceRecorder
          title="New contact from a voice note"
          prompt="Tell us how, when and where you met and what you talked about."
          onDone={fillFromVoice}
          onClose={() => setRecording(false)}
        />
      )}
    </div>
  );
}

function VerifyTag({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); onClick(); }} className="chip chip-warn !h-5 cursor-pointer !px-2 !text-[10.5px] font-semibold uppercase">
      Verify
    </button>
  );
}
