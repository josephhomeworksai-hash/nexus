"use client";

import { useEffect, type ReactNode } from "react";
import { Icon } from "./icons";

const GRADIENTS = [
  ["#7c5cff", "#4f8cff"],
  ["#ff7eb3", "#7c5cff"],
  ["#34d1bf", "#4f8cff"],
  ["#ffb86b", "#ff5d8f"],
  ["#5ee7a0", "#2bb3c0"],
  ["#a78bfa", "#ec4899"],
];

export function Avatar({ name, photo, size = 48 }: { name: string; photo?: string; size?: number }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  const hash = [...name].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const [a, b] = GRADIENTS[hash % GRADIENTS.length];
  const style = { width: size, height: size, fontSize: size * 0.36 };
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt={name} style={style} className="shrink-0 rounded-full object-cover" />;
  }
  return (
    <span
      style={{ ...style, background: `linear-gradient(135deg, ${a}, ${b})` }}
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
    >
      {initials || "?"}
    </span>
  );
}

export function Modal({
  title,
  onClose,
  children,
  wide,
}: {
  title?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`pop max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-line2 bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-7 ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"}`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <button className="btn btn-ghost btn-sm !px-2" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PremiumTag() {
  return (
    <span className="chip !h-5 !px-2 !text-[10.5px] font-semibold uppercase tracking-wide">
      <Icon name="sparkle" size={11} /> Premium
    </span>
  );
}

export function Field({ label, children, hint }: { label: ReactNode; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-dim">{hint}</span>}
    </label>
  );
}
