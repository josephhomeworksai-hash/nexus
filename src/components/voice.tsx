"use client";

// MOCKUP — simulates recording + AI. No microphone access, no audio, no OpenAI call.

import { useEffect, useState } from "react";
import { Icon } from "./icons";
import { Modal } from "./ui";

const MAX_SECONDS = 240;

export function VoiceRecorder({
  title,
  prompt,
  onDone,
  onClose,
}: {
  title: string;
  prompt: string;
  onDone: () => void;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<"recording" | "processing">("recording");
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (phase !== "recording") return;
    const t = setInterval(() => setSeconds((s) => Math.min(s + 1, MAX_SECONDS)), 1000);
    return () => clearInterval(t);
  }, [phase]);

  const stop = () => {
    setPhase("processing");
    setTimeout(onDone, 1900);
  };

  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <Modal title={title} onClose={onClose}>
      {phase === "recording" ? (
        <div className="flex flex-col items-center pb-2 pt-4 text-center">
          <p className="max-w-sm text-sm text-muted">{prompt}</p>
          <div className="my-9 flex items-center gap-6">
            <div className="flex items-center gap-[5px]">
              {[0.1, 0.45, 0.2, 0.6, 0.3].map((d, i) => (
                <span key={i} className="wave-bar" style={{ animationDelay: `${d}s` }} />
              ))}
            </div>
            <span
              className="breathe inline-flex h-20 w-20 items-center justify-center rounded-full text-on-accent"
              style={{ background: "var(--accent)", color: "var(--on-accent)" }}
            >
              <Icon name="mic" size={32} />
            </span>
            <div className="flex items-center gap-[5px]">
              {[0.35, 0.05, 0.5, 0.25, 0.4].map((d, i) => (
                <span key={i} className="wave-bar" style={{ animationDelay: `${d}s` }} />
              ))}
            </div>
          </div>
          <p className="font-mono text-2xl tabular-nums">
            {mm}:{ss} <span className="text-base text-dim">/ 4:00</span>
          </p>
          <p className="mt-1 text-xs text-dim">Recording… English, Spanish or both.</p>
          <button className="btn btn-primary btn-lg mt-7 w-full" onClick={stop}>
            <Icon name="check" /> Stop &amp; fill it in
          </button>
          <p className="mt-4 flex items-center gap-1.5 text-xs text-dim">
            <Icon name="shield" size={13} /> Your audio is never stored. Nothing is saved until you approve.
          </p>
        </div>
      ) : (
        <div className="py-6">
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
      )}
    </Modal>
  );
}
