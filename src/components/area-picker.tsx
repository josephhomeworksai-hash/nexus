"use client";

import { useEffect, useRef, useState } from "react";
import { AREA_GROUPS, MAX_LEN, clip } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Icon } from "./icons";

/** Multi-select for areas: full grouped list on focus, type to filter, and an always-visible "Other". */
export function AreaPicker({ value, onChange }: { value: string[]; onChange: (areas: string[]) => void }) {
  const { customAreas, addCustomArea } = useStore();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [otherOpen, setOtherOpen] = useState(false);
  const [other, setOther] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const otherInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      setOtherOpen(false);
      setOther("");
    };
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (otherOpen) otherInput.current?.focus();
  }, [otherOpen]);

  const add = (a: string) => {
    if (!value.includes(a)) onChange([...value, a]);
    setQuery("");
  };
  const remove = (a: string) => onChange(value.filter((x) => x !== a));

  const addOwn = (name: string) => {
    const clean = clip(name.trim(), MAX_LEN.area);
    if (!clean) return;
    const known = [...AREA_GROUPS.flatMap((g) => g.areas), ...customAreas].find((a) => a.toLowerCase() === clean.toLowerCase());
    if (!known) addCustomArea(clean);
    add(known ?? clean);
    setOther("");
    setOtherOpen(false);
  };

  const q = query.trim().toLowerCase();
  const groups = [...AREA_GROUPS, ...(customAreas.length ? [{ group: "Your areas", areas: customAreas }] : [])]
    .map((g) => ({ ...g, areas: g.areas.filter((a) => !value.includes(a) && (!q || a.toLowerCase().includes(q))) }))
    .filter((g) => g.areas.length > 0);
  const exact = [...AREA_GROUPS.flatMap((g) => g.areas), ...customAreas].some((a) => a.toLowerCase() === q);

  return (
    <div ref={box}>
      {value.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {value.map((a) => (
            <button key={a} type="button" className="chip cursor-pointer" onClick={() => remove(a)} aria-label={`Remove ${a}`}>
              {a} <Icon name="x" size={11} />
            </button>
          ))}
        </div>
      )}
      <div className="relative">
        <Icon name="search" size={16} className="pointer-events-none absolute left-3.5 top-[13px] text-dim" />
        <input
          className="input !pl-10"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          placeholder="Choose areas or type to search…"
          aria-label="Areas"
        />
        {open && (
          <div className="pop absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-xl border border-line2 bg-surface2 shadow-2xl">
            <div className="max-h-72 overflow-y-auto py-1">
              {groups.map((g) => (
                <div key={g.group}>
                  <p className="sticky top-0 bg-surface2 px-3.5 pb-1 pt-2.5 text-[11px] font-semibold text-dim">{g.group}</p>
                  {g.areas.map((a) => (
                    <button key={a} type="button" className="block w-full px-3.5 py-2 text-left text-sm hover:bg-ink/[0.06]" onClick={() => add(a)}>
                      {a}
                    </button>
                  ))}
                </div>
              ))}
              {groups.length === 0 && <p className="px-3.5 py-3 text-sm text-dim">No area matches “{query.trim()}”.</p>}
            </div>

            {/* "Other" is always visible at the bottom */}
            <div className="border-t border-line p-1.5">
              {q && !exact ? (
                <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-accent hover:bg-ink/[0.06]" onClick={() => addOwn(query)}>
                  <Icon name="plus" size={14} /> Other: add “{query.trim()}” as your own area
                </button>
              ) : otherOpen ? (
                <div className="flex gap-2 p-1">
                  <input
                    ref={otherInput}
                    className="input !min-h-9"
                    value={other}
                    maxLength={MAX_LEN.area}
                    onChange={(e) => setOther(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addOwn(other); } }}
                    placeholder="Write your own area"
                    aria-label="Your own area"
                  />
                  <button type="button" className="btn btn-primary btn-sm !h-9" onClick={() => addOwn(other)} disabled={!other.trim()}>
                    Add
                  </button>
                </div>
              ) : (
                <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-accent hover:bg-ink/[0.06]" onClick={() => setOtherOpen(true)}>
                  <Icon name="plus" size={14} /> Other — write your own area
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
