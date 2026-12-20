"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { Avatar, Field, Modal, PremiumTag } from "@/components/ui";
import { VoiceRecorder, askAi, localToday } from "@/components/voice";
import {
  INTERACTION_TYPES, MAX_LEN, TYPE_ICON, appendKeyPoints, agoLabel, fmtDate, fullName, hasContactInfo,
  sortedInteractions, todayIso, typeSummary, type Contact, type Interaction, type InteractionType,
} from "@/lib/data";
import { useStore } from "@/lib/store";

type Panel = null | "interaction" | "voice" | "briefing" | "email" | "delete";
type NewInteraction = Omit<Interaction, "id">;

// A function, so a tab left open overnight still starts new interactions on today's date.
const blank = (): NewInteraction => ({ date: todayIso(), type: "Coffee", place: "", notes: "", source: "manual" });

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { contacts, plan, openUpgrade, addInteraction, updateContact, deleteContact, showToast } = useStore();
  const c = contacts.find((x) => x.id === id);
  const [panel, setPanel] = useState<Panel>(null);
  const [draft, setDraft] = useState<NewInteraction>(blank);
  const [keyPointAdd, setKeyPointAdd] = useState("");

  const voiceDone = (result: VoiceInteractionDraft) => {
    const { keyPointAdded, ...rest } = result;
    setDraft({ ...rest, source: "voice" });
    setKeyPointAdd(keyPointAdded);
    setPanel("interaction");
  };

  if (!c) {
    return (
      <div className="py-20 text-center text-muted">
        This contact no longer exists. <Link href="/contacts" className="text-accent hover:underline">Back to your portfolio</Link>
      </div>
    );
  }

  const name = fullName(c);
  const timeline = sortedInteractions(c);
  const last = timeline[0];
  const premium = plan === "premium";
  const ai = (p: Panel) => (premium ? setPanel(p) : openUpgrade());

  const saveInteraction = () => {
    addInteraction(c.id, draft);
    if (draft.source === "voice" && keyPointAdd.trim()) {
      updateContact(c.id, { keyPoints: appendKeyPoints(c.keyPoints, [keyPointAdd]) });
    }
    setPanel(null);
    showToast("Interaction added to the timeline");
  };

  return (
    <div>
      <Link href="/contacts" className="mb-5 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="back" size={16} /> Portfolio
      </Link>

      {/* Header */}
      <div className="card relative overflow-hidden p-5 sm:p-8">
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-5">
            <Avatar name={name} photo={c.photo} size={72} />
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{name}</h1>
              <p className="mt-1 text-muted">{c.role && c.company ? `${c.role} at ${c.company}` : c.role || c.company || "No company yet"}</p>
              {c.city && <p className="mt-1 flex items-center gap-1.5 text-sm text-dim"><Icon name="pin" size={14} /> {c.city}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.areas.map((a) => <span key={a} className="chip">{a}</span>)}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`/contacts/${c.id}/edit`} className="btn btn-sm"><Icon name="edit" size={14} /> Edit</Link>
            <button className="btn btn-sm btn-danger" onClick={() => setPanel("delete")}><Icon name="trash" size={14} /> Delete</button>
          </div>
        </div>

        <div className="relative mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Last contact" value={last ? agoLabel(last.date) : "Never"} />
          <Stat label="Conversations" value={String(c.interactions.length)} sub={typeSummary(c)} />
          <Stat label="Relationship" value={c.relationship || "—"} small />
          <Stat label="Next follow-up" value={c.nextFollowUp || "Nothing planned"} sub={c.followUpDate ? `By ${fmtDate(c.followUpDate)}` : ""} small />
        </div>
      </div>

      {!hasContactInfo(c) && (
        <div className="notice-warn mt-4">
          <Icon name="alert" className="mt-0.5 shrink-0" />
          <span className="flex-1">No contact info yet — add an email, LinkedIn or phone when you can.</span>
          <Link href={`/contacts/${c.id}/edit`} className="shrink-0 font-medium underline">Add now</Link>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px]">
        {/* Timeline */}
        <section className="card order-2 p-5 sm:p-7 lg:order-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Timeline</h2>
            <div className="flex gap-2">
              <button className="btn btn-sm" onClick={() => { setDraft(blank()); setKeyPointAdd(""); setPanel("interaction"); }}>
                <Icon name="plus" size={14} /> Add interaction
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => ai("voice")} aria-label="Add interaction with a voice note">
                <Icon name={premium ? "mic" : "lock"} size={14} /> Voice note
              </button>
            </div>
          </div>

          {timeline.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-line2 p-8 text-center text-sm text-muted">
              No interactions yet. Add the first one to start this person&apos;s story.
            </p>
          ) : (
            <ol className="relative mt-7 space-y-7 border-l border-line2 pl-8">
              {timeline.map((i) => (
                <li key={i.id} className="relative">
                  <span className="absolute -left-[49px] top-0 inline-flex h-[34px] w-[34px] items-center justify-center rounded-full border border-line2 bg-surface2 text-accent">
                    <Icon name={TYPE_ICON[i.type]} size={16} />
                  </span>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-medium">{i.type}</span>
                    <span className="text-sm text-dim">{fmtDate(i.date)} · {agoLabel(i.date)}</span>
                    {i.source === "voice" && <span className="chip chip-muted !h-5 !text-[11px]"><Icon name="mic" size={10} /> Voice</span>}
                  </div>
                  {i.place && <p className="mt-1 flex items-center gap-1.5 text-sm text-dim"><Icon name="pin" size={13} /> {i.place}</p>}
                  {i.notes && <p className="mt-2 text-[15px] leading-relaxed text-muted">{i.notes}</p>}
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Side column */}
        <aside className="order-1 space-y-5 lg:order-2">
          <div className="card p-5">
            <h2 className="flex items-center gap-2 font-semibold">AI assistant <PremiumTag /></h2>
            <div className="mt-4 grid gap-2.5">
              <button className="btn w-full !justify-start" onClick={() => ai("briefing")}>
                <Icon name="briefcase" size={16} className="text-accent" /> Briefing before a meeting
                {!premium && <Icon name="lock" size={14} className="ml-auto text-dim" />}
              </button>
              <button className="btn w-full !justify-start" onClick={() => ai("email")}>
                <Icon name="mail" size={16} className="text-accent" /> Draft a follow-up email
                {!premium && <Icon name="lock" size={14} className="ml-auto text-dim" />}
              </button>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold">Contact info</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <InfoRow icon="mail" value={c.email} href={c.email ? `mailto:${c.email}` : ""} empty="No email" />
              <InfoRow icon="linkedin" value={c.linkedin} href={c.linkedin ? `https://${c.linkedin.replace(/^https?:\/\//, "")}` : ""} empty="No LinkedIn" />
              <InfoRow icon="phone" value={c.phone} href={c.phone ? `tel:${c.phone}` : ""} empty="No phone" />
            </ul>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold">Key points</h2>
            {c.keyPoints ? (
              <ul className="mt-4 space-y-2.5 text-sm text-muted">
                {c.keyPoints.split("·").map((k) => k.trim()).filter(Boolean).map((k) => (
                  <li key={k} className="flex gap-2.5"><span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> {k}</li>
                ))}
              </ul>
            ) : <p className="mt-3 text-sm text-dim">Nothing yet.</p>}
          </div>

          {c.howWeMet && (
            <div className="card p-5">
              <h2 className="font-semibold">How we met</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{c.howWeMet}</p>
            </div>
          )}
        </aside>
      </div>

      {/* Mobile: mic always at hand */}
      <button
        onClick={() => ai("voice")}
        aria-label="Add a voice note"
        className="fixed bottom-20 right-4 z-30 inline-flex h-16 w-16 items-center justify-center rounded-full text-on-accent md:hidden"
        style={{ background: "var(--accent)", color: "var(--on-accent)", boxShadow: "var(--shadow)" }}
      >
        <Icon name="mic" size={26} />
      </button>

      {/* ---------- Panels ---------- */}
      {panel === "voice" && (
        <VoiceRecorder<VoiceInteractionDraft>
          title={`Voice note about ${c.firstName}`}
          prompt="“We had lunch on Tuesday at…” Say when, where and what you talked about."
          endpoint="/api/ai/voice-interaction"
          fields={{ contactId: c.id }}
          onResult={voiceDone}
          onClose={() => setPanel(null)}
        />
      )}

      {panel === "interaction" && (
        <Modal title={draft.source === "voice" ? "Review the new interaction" : "Add interaction"} onClose={() => setPanel(null)}>
          {draft.source === "voice" && (
            <div className="notice-ai mb-5">
              <Icon name="sparkle" className="mt-0.5 shrink-0" />
              <span>AI proposed this from your voice note. Correct anything, then approve. Nothing is saved until you do.</span>
            </div>
          )}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date" hint={draft.source === "voice" ? "Date taken from your voice note. Change it if needed." : undefined}>
                <input className="input" type="date" required max={todayIso()} value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value || todayIso() })} />
              </Field>
              <Field label="Type">
                <select className="input" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as InteractionType })}>
                  {INTERACTION_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Place"><input className="input" value={draft.place} maxLength={MAX_LEN.place} onChange={(e) => setDraft({ ...draft, place: e.target.value })} placeholder="Where was it?" /></Field>
            <Field label="What we talked about">
              <textarea className="input" rows={4} value={draft.notes} maxLength={MAX_LEN.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </Field>
            {draft.source === "voice" && (
              <Field label="New key point for the profile" hint="Leave empty to skip.">
                <input className="input" value={keyPointAdd} onChange={(e) => setKeyPointAdd(e.target.value)} />
              </Field>
            )}
          </div>
          <div className="mt-6 flex justify-end gap-2.5">
            <button className="btn" onClick={() => setPanel(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={saveInteraction}>
              <Icon name="check" size={16} /> {draft.source === "voice" ? "Approve & save" : "Save"}
            </button>
          </div>
        </Modal>
      )}

      {panel === "briefing" && <BriefingModal c={c} onClose={() => setPanel(null)} />}
      {panel === "email" && <EmailModal c={c} onClose={() => setPanel(null)} />}

      {panel === "delete" && (
        <Modal title={`Delete ${name}?`} onClose={() => setPanel(null)}>
          <p className="text-sm text-muted">
            This removes {c.firstName}, their photo and {c.interactions.length} {c.interactions.length === 1 ? "interaction" : "interactions"} from your portfolio. This cannot be undone.
          </p>
          <div className="mt-6 flex justify-end gap-2.5">
            <button className="btn" onClick={() => setPanel(null)}>Keep contact</button>
            <button
              className="btn btn-danger"
              onClick={() => { deleteContact(c.id); showToast(`${name} deleted`); router.push("/contacts"); }}
            >
              <Icon name="trash" size={15} /> Delete contact
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Stat({ label, value, sub, small }: { label: string; value: string; sub?: string; small?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-sunken p-4">
      <p className="text-xs text-dim">{label}</p>
      <p className={`mt-1 font-medium ${small ? "text-sm leading-snug" : "text-lg first-letter:uppercase"}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-dim">{sub}</p>}
    </div>
  );
}

function InfoRow({ icon, value, href, empty }: { icon: string; value: string; href: string; empty: string }) {
  return (
    <li className="flex items-center gap-3">
      <Icon name={icon} size={16} className={value ? "text-muted" : "text-dim"} />
      {value ? (
        <a href={href} target="_blank" rel="noreferrer" className="truncate hover:text-accent">{value}</a>
      ) : (
        <span className="text-dim">{empty}</span>
      )}
    </li>
  );
}

/* ---------- AI: briefing (OpenAI, from the user's own notes) ---------- */

type VoiceInteractionDraft = { date: string; type: InteractionType; place: string; notes: string; keyPointAdded: string };
type BriefingData = { whoTheyAre: string; whereYouLeftOff: string; goodToRemember: string[]; suggestedNextStep: string };
type EmailData = { subject: string; body: string };

/** Runs one AI request when the panel opens; `retry` runs it again. */
function useAi<T>(path: string, contactId: string) {
  const [state, setState] = useState<{ data?: T; error?: string }>({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let stop = false;
    askAi<T>(path, { contactId, today: localToday() }).then((r) => { if (!stop) setState(r); });
    return () => { stop = true; };
  }, [path, contactId, attempt]);
  const retry = () => { setState({}); setAttempt((a) => a + 1); };
  return { ...state, loading: !state.data && !state.error, retry };
}

function Generating({ label }: { label: string }) {
  return (
    <div className="py-4" role="status">
      <p className="mb-5 flex items-center gap-2 text-sm text-muted"><Icon name="sparkle" className="text-accent" /> {label}</p>
      <div className="space-y-3">
        <div className="shimmer h-4 w-3/4" /><div className="shimmer h-4 w-full" /><div className="shimmer h-4 w-5/6" /><div className="shimmer h-4 w-2/3" />
      </div>
    </div>
  );
}

function AiError({ message, onRetry, onClose }: { message: string; onRetry: () => void; onClose: () => void }) {
  return (
    <div className="py-4">
      <p className="flex gap-2.5 text-sm text-muted" role="alert"><Icon name="alert" size={16} className="mt-0.5 shrink-0 text-warn" /> {message}</p>
      <div className="mt-6 flex justify-end gap-2.5">
        <button className="btn" onClick={onClose}>Close</button>
        <button className="btn btn-primary" onClick={onRetry}>Try again</button>
      </div>
    </div>
  );
}

function BriefingModal({ c, onClose }: { c: Contact; onClose: () => void }) {
  const { data, error, loading, retry } = useAi<BriefingData>("/api/ai/briefing", c.id);
  return (
    <Modal title={`Briefing: ${fullName(c)}`} onClose={onClose} wide>
      {loading ? <Generating label="Reading your notes and past conversations…" />
        : error || !data ? <AiError message={error ?? "Something went wrong."} onRetry={retry} onClose={onClose} />
        : (
        <div className="space-y-5 text-[15px] leading-relaxed">
          {data.whoTheyAre && <Block title="Who they are">{data.whoTheyAre}</Block>}
          {data.whereYouLeftOff && <Block title="Where you left off">{data.whereYouLeftOff}</Block>}
          {data.goodToRemember.length > 0 && (
            <Block title="Good to remember">
              <ul className="space-y-1.5">{data.goodToRemember.map((p) => <li key={p} className="flex gap-2.5"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{p}</li>)}</ul>
            </Block>
          )}
          {data.suggestedNextStep && <Block title="Suggested next step">{data.suggestedNextStep}</Block>}
          <p className="border-t border-line pt-4 text-xs text-dim">Written by AI from your own notes. Double-check anything important.</p>
        </div>
      )}
    </Modal>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-1.5 text-xs font-semibold text-accent">{title}</h3>
      <div className="text-muted">{children}</div>
    </div>
  );
}

/* ---------- AI: email draft → open in Gmail ---------- */

function EmailModal({ c, onClose }: { c: Contact; onClose: () => void }) {
  const { data, error, loading, retry } = useAi<EmailData>("/api/ai/email", c.id);
  return (
    <Modal title="Draft a follow-up email" onClose={onClose} wide>
      {loading ? <Generating label={`Writing a personal note to ${c.firstName}…`} />
        : error || !data ? <AiError message={error ?? "Something went wrong."} onRetry={retry} onClose={onClose} />
        : <EmailEditor c={c} draft={data} />}
    </Modal>
  );
}

function EmailEditor({ c, draft }: { c: Contact; draft: EmailData }) {
  const [to, setTo] = useState(c.email);
  const [subject, setSubject] = useState(draft.subject);
  const [body, setBody] = useState(draft.body);
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return (
    <div className="space-y-4">
      <Field label="To" hint={!to ? "No email saved for this contact. Type one here or add it to the profile." : undefined}>
        <input className="input" type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="name@company.com" />
      </Field>
      <Field label="Subject"><input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
      <Field label="Message"><textarea className="input" rows={10} value={body} onChange={(e) => setBody(e.target.value)} /></Field>
      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-dim">Written by AI from your notes. Edit anything — Gmail opens with it filled in and you press send.</p>
        <a href={gmail} target="_blank" rel="noreferrer" className="btn btn-primary shrink-0">
          <Icon name="external" size={15} /> Open in Gmail
        </a>
      </div>
    </div>
  );
}
