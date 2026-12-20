"use client";

// Records a voice note with the microphone (up to 4 minutes), sends it to one of our AI routes
// and hands back the draft. The audio only lives in memory and is never stored.

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { Modal } from "./ui";
import { todayIso } from "@/lib/data";

const MAX_SECONDS = 240;
const TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

type Phase = "starting" | "recording" | "processing" | "error";

/** Today's date in the user's own time zone (YYYY-MM-DD), so "yesterday" means their yesterday. */
export const localToday = todayIso;

// Speech needs little quality: 32 kbps keeps a full 4-minute note under 1 MB, well below
// the 4.5 MB a request to our server can carry on Vercel (Safari records much larger by default).
const BITS_PER_SECOND = 32_000;

/** Calls one of our JSON AI routes and returns the data or a message to show. */
export async function askAi<T>(path: string, body: FormData | object): Promise<{ data?: T; error?: string }> {
  try {
    const res = await fetch(path, {
      method: "POST",
      ...(body instanceof FormData
        ? { body }
        : { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } }),
    });
    const json = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (res.status === 413) return { error: json.error ?? "That recording is too long. Keep it under 4 minutes." };
    if (!res.ok) return { error: json.error ?? "The AI couldn't finish this one. Try again." };
    return { data: json };
  } catch {
    return { error: "Couldn't reach the server. Check your connection and try again." };
  }
}

export function VoiceRecorder<T>({
  title,
  prompt,
  endpoint,
  fields,
  onResult,
  onClose,
}: {
  title: string;
  prompt: string;
  endpoint: string;
  fields?: Record<string, string>;
  onResult: (data: T) => void;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("starting");
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const cancelled = useRef(false);

  const stopTracks = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };

  // Ask for the microphone and start recording (again on "Try again").
  useEffect(() => {
    cancelled.current = false;
    chunks.current = [];
    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        setError("This browser can't record audio. Try Chrome or Safari, or type it in.");
        setPhase("error");
        return;
      }
      let s: MediaStream;
      try {
        s = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        setError("Microphone access was blocked. Allow the microphone for this site in your browser settings, or type it in.");
        setPhase("error");
        return;
      }
      if (cancelled.current) return s.getTracks().forEach((t) => t.stop());
      stream.current = s;
      try {
        const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
        const r = new MediaRecorder(s, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: BITS_PER_SECOND });
        r.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
        r.start(1000);
        recorder.current = r;
        setSeconds(0);
        setPhase("recording");
      } catch {
        stopTracks();
        setError("This browser couldn't start recording. Try Chrome or Safari, or type it in.");
        setPhase("error");
      }
    };
    void start();
    return () => {
      cancelled.current = true;
      if (recorder.current?.state === "recording") recorder.current.stop();
      stopTracks();
    };
  }, [attempt]);

  const finish = async () => {
    const r = recorder.current;
    if (!r || r.state !== "recording") return;
    setPhase("processing");
    await new Promise<void>((resolve) => { r.onstop = () => resolve(); r.stop(); });
    stopTracks();
    const type = r.mimeType || "audio/webm";
    const blob = new Blob(chunks.current, { type });
    chunks.current = [];
    if (blob.size < 2000) {
      setError("That was too short to understand. Try again and say a little more.");
      setPhase("error");
      return;
    }
    const form = new FormData();
    form.append("audio", blob, `note.${type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm"}`);
    form.append("today", localToday());
    for (const [k, v] of Object.entries(fields ?? {})) form.append(k, v);
    const { data, error: problem } = await askAi<T>(endpoint, form);
    if (cancelled.current) return;
    if (data) onResult(data);
    else {
      setError(problem ?? "Something went wrong.");
      setPhase("error");
    }
  };

  // Count the seconds and stop automatically at 4:00.
  const finishRef = useRef(finish);
  useEffect(() => { finishRef.current = finish; });
  useEffect(() => {
    if (phase !== "recording") return;
    const tick = setInterval(() => setSeconds((s) => s + 1), 1000);
    const limit = setTimeout(() => void finishRef.current(), MAX_SECONDS * 1000);
    return () => { clearInterval(tick); clearTimeout(limit); };
  }, [phase]);

  const mm = Math.floor(Math.min(seconds, MAX_SECONDS) / 60);
  const ss = String(Math.min(seconds, MAX_SECONDS) % 60).padStart(2, "0");

  return (
    <Modal title={title} onClose={onClose}>
      {phase === "error" ? (
        <div className="py-4">
          <p className="flex gap-2.5 text-sm text-muted" role="alert">
            <Icon name="alert" size={16} className="mt-0.5 shrink-0 text-warn" /> {error}
          </p>
          <div className="mt-6 flex justify-end gap-2.5">
            <button className="btn" onClick={onClose}>Type it instead</button>
            <button className="btn btn-primary" onClick={() => { setError(""); setPhase("starting"); setAttempt((a) => a + 1); }}>
              <Icon name="mic" size={15} /> Try again
            </button>
          </div>
        </div>
      ) : phase === "processing" ? (
        <div className="py-6" role="status">
          <p className="mb-5 flex items-center gap-2 text-sm text-muted">
            <Icon name="sparkle" className="text-accent" /> Transcribing and organizing your note…
          </p>
          <div className="space-y-3">
            <div className="shimmer h-4 w-2/3" />
            <div className="shimmer h-4 w-full" />
            <div className="shimmer h-4 w-5/6" />
            <div className="shimmer h-4 w-1/2" />
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center pb-2 pt-4 text-center">
          <p className="max-w-sm text-sm text-muted">{prompt}</p>
          <div className="my-9 flex items-center gap-6" aria-hidden>
            <div className="flex items-center gap-[5px]">
              {[0.1, 0.45, 0.2, 0.6, 0.3].map((d, i) => (
                <span key={i} className={phase === "recording" ? "wave-bar" : "wave-bar opacity-30"} style={{ animationDelay: `${d}s` }} />
              ))}
            </div>
            <span
              className={`${phase === "recording" ? "breathe " : ""}inline-flex h-20 w-20 items-center justify-center rounded-full`}
              style={{ background: "var(--accent)", color: "var(--on-accent)" }}
            >
              <Icon name="mic" size={32} />
            </span>
            <div className="flex items-center gap-[5px]">
              {[0.35, 0.05, 0.5, 0.25, 0.4].map((d, i) => (
                <span key={i} className={phase === "recording" ? "wave-bar" : "wave-bar opacity-30"} style={{ animationDelay: `${d}s` }} />
              ))}
            </div>
          </div>
          <p className="font-mono text-2xl tabular-nums" aria-live="off">
            {mm}:{ss} <span className="text-base text-dim">/ 4:00</span>
          </p>
          <p className="mt-1 text-xs text-dim">
            {phase === "starting" ? "Waiting for the microphone…" : "Recording… English, Spanish or both."}
          </p>
          <button className="btn btn-primary btn-lg mt-7 w-full" onClick={() => void finish()} disabled={phase !== "recording"}>
            <Icon name="check" /> Stop &amp; fill it in
          </button>
          <p className="mt-4 flex items-center gap-1.5 text-xs text-dim">
            <Icon name="shield" size={13} /> Your audio is never stored. Nothing is saved until you approve.
          </p>
        </div>
      )}
    </Modal>
  );
}
