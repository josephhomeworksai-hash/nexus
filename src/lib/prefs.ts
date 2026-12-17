"use client";

// Appearance preferences (theme, accent, portfolio view). Kept in the browser's localStorage:
// they are per-device display settings, not account data.

import { useMemo, useSyncExternalStore } from "react";

export type Theme = "dark" | "light" | "system";
export type Accent = "violet" | "blue" | "teal" | "graphite";
export type View = "cards" | "list";
export interface Prefs {
  theme: Theme;
  accent: Accent;
  view: View;
}

export const DEFAULT_PREFS: Prefs = { theme: "dark", accent: "violet", view: "cards" };
export const STORAGE_KEY = "nexus-prefs";
const EVENT = "nexus-prefs";

export const ACCENTS: { id: Accent; label: string; swatch: string }[] = [
  { id: "violet", label: "Violet", swatch: "#7b5cf5" },
  { id: "blue", label: "Blue", swatch: "#3a78ec" },
  { id: "teal", label: "Teal", swatch: "#1d9a96" },
  { id: "graphite", label: "Graphite", swatch: "#6b6f7a" },
];

function read() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function parse(raw: string): Prefs {
  try {
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function applyPrefs(p: Prefs) {
  const el = document.documentElement;
  const dark = p.theme === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : p.theme === "dark";
  el.dataset.theme = dark ? "dark" : "light";
  el.dataset.accent = p.accent;
}

export function setPrefs(patch: Partial<Prefs>) {
  const next = { ...parse(read()), ...patch };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  applyPrefs(next);
  window.dispatchEvent(new Event(EVENT));
}

export function usePrefs(): Prefs {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parse(raw), [raw]);
}

/** Runs in <head> before first paint so the page never flashes the wrong theme. */
export const PREFS_BOOT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem("${STORAGE_KEY}")||"{}");var t=p.theme||"dark";if(t==="system")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var e=document.documentElement;e.dataset.theme=t;e.dataset.accent=p.accent||"violet";}catch(_){}})();`;
