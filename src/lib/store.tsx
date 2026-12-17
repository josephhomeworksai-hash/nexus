"use client";

// App data, saved in Supabase for the signed-in user. Row Level Security makes sure
// each person only ever reads and writes their own rows.
// The screen updates right away; if Supabase refuses a change, we reload from the database.
// The plan (Free/Premium) is read from the profile; Stripe will change it later.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createClient } from "./supabase/client";
import type { Contact, Interaction, Plan } from "./data";
import {
  CONTACT_COLUMNS, INTERACTION_COLUMNS, toContact, toContactColumns, toInteraction,
  type AreaRow, type ContactAreaRow, type ContactRow, type InteractionRow,
} from "./db";

interface Store {
  loaded: boolean;
  contacts: Contact[];
  plan: Plan;
  customAreas: string[];
  setPlan: (p: Plan) => void;
  addContact: (c: Omit<Contact, "id">) => string;
  updateContact: (id: string, patch: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  addInteraction: (contactId: string, i: Omit<Interaction, "id">) => void;
  addCustomArea: (name: string) => void;
  upgradeOpen: boolean;
  openUpgrade: () => void;
  closeUpgrade: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const Ctx = createContext<Store | null>(null);

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside <StoreProvider>");
  return s;
}

const key = (name: string) => name.trim().toLowerCase();

export function StoreProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [plan, setPlan] = useState<Plan>("free");
  const [areaRows, setAreaRows] = useState<AreaRow[]>([]);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Area name -> id, kept in a ref so saves always see areas created a moment ago.
  const areaIds = useRef(new Map<string, string>());

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const load = useCallback(async () => {
    const [profile, areas, rows, links, interactions] = await Promise.all([
      supabase.from("profiles").select("plan").maybeSingle(),
      supabase.from("areas").select("id, name, group_name, sort_order, user_id").order("sort_order"),
      supabase.from("contacts").select(CONTACT_COLUMNS).order("created_at", { ascending: false }),
      supabase.from("contact_areas").select("contact_id, area_id"),
      supabase.from("interactions").select(INTERACTION_COLUMNS),
    ]);
    const failed = [profile, areas, rows, links, interactions].find((r) => r.error);
    if (failed) {
      showToast("Couldn't load your portfolio. Check your connection and reload.");
      setLoaded(true);
      return;
    }

    const areaList = (areas.data ?? []) as AreaRow[];
    const nameById = new Map(areaList.map((a) => [a.id, a.name]));
    areaIds.current = new Map(areaList.map((a) => [key(a.name), a.id]));

    const areasByContact = new Map<string, string[]>();
    for (const l of (links.data ?? []) as ContactAreaRow[]) {
      const name = nameById.get(l.area_id);
      if (name) areasByContact.set(l.contact_id, [...(areasByContact.get(l.contact_id) ?? []), name]);
    }
    const interactionsByContact = new Map<string, Interaction[]>();
    for (const r of (interactions.data ?? []) as InteractionRow[]) {
      interactionsByContact.set(r.contact_id, [...(interactionsByContact.get(r.contact_id) ?? []), toInteraction(r)]);
    }

    setAreaRows(areaList);
    setPlan(profile.data?.plan === "premium" ? "premium" : "free");
    setContacts(
      ((rows.data ?? []) as ContactRow[]).map((r) =>
        toContact(r, areasByContact.get(r.id) ?? [], interactionsByContact.get(r.id) ?? []),
      ),
    );
    setLoaded(true);
  }, [supabase, showToast]);

  // Load when someone signs in; clear everything when they sign out.
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id ?? null;
      setUserId((prev) => {
        if (id && id !== prev) {
          setLoaded(false);
          // Outside the auth callback, as Supabase recommends.
          setTimeout(() => void load(), 0);
        }
        if (!id && prev) {
          setContacts([]);
          setAreaRows([]);
          setPlan("free");
          setLoaded(false);
          areaIds.current = new Map();
        }
        return id;
      });
    });
    return () => sub.subscription.unsubscribe();
  }, [supabase, load]);

  // Any refused write: tell the user and go back to what the database has.
  const saveFailed = useCallback(
    (what: string) => {
      showToast(`Couldn't save ${what}. Please try again.`);
      void load();
    },
    [showToast, load],
  );

  // Returns the ids for these area names, creating the user's own areas that don't exist yet.
  const ensureAreaIds = useCallback(
    async (names: string[]) => {
      const missing = [...new Set(names.map((n) => n.trim()).filter((n) => n && !areaIds.current.has(key(n))))];
      if (missing.length && userId) {
        const { data, error } = await supabase
          .from("areas")
          .insert(missing.map((name) => ({ name, user_id: userId })))
          .select("id, name, group_name, sort_order, user_id");
        if (error) throw error;
        const created = (data ?? []) as AreaRow[];
        for (const a of created) areaIds.current.set(key(a.name), a.id);
        setAreaRows((prev) => [...prev, ...created]);
      }
      return names.map((n) => areaIds.current.get(key(n))).filter((id): id is string => Boolean(id));
    },
    [supabase, userId],
  );

  const saveAreas = useCallback(
    async (contactId: string, names: string[], replace: boolean) => {
      if (replace) {
        const { error } = await supabase.from("contact_areas").delete().eq("contact_id", contactId);
        if (error) throw error;
      }
      const ids = await ensureAreaIds(names);
      if (ids.length) {
        const { error } = await supabase
          .from("contact_areas")
          .insert(ids.map((area_id) => ({ contact_id: contactId, area_id })));
        if (error) throw error;
      }
    },
    [supabase, ensureAreaIds],
  );

  const customAreas = useMemo(() => areaRows.filter((a) => a.user_id).map((a) => a.name), [areaRows]);

  const value = useMemo<Store>(
    () => ({
      loaded,
      contacts,
      plan,
      customAreas,
      setPlan,
      addContact: (c) => {
        const id = crypto.randomUUID();
        const interactions = c.interactions.map((i) => ({ ...i, id: crypto.randomUUID() }));
        setContacts((prev) => [{ ...c, id, interactions }, ...prev]);
        void (async () => {
          try {
            const { error } = await supabase.from("contacts").insert({ id, ...toContactColumns(c) });
            if (error) throw error;
            await saveAreas(id, c.areas, false);
            if (interactions.length) {
              const { error: e } = await supabase.from("interactions").insert(
                interactions.map((i) => ({
                  id: i.id, contact_id: id, date: i.date, type: i.type, place: i.place, notes: i.notes, source: i.source,
                })),
              );
              if (e) throw e;
            }
          } catch {
            saveFailed("this contact");
          }
        })();
        return id;
      },
      updateContact: (id, patch) => {
        setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
        void (async () => {
          try {
            const columns = toContactColumns(patch);
            if (Object.keys(columns).length) {
              const { error } = await supabase.from("contacts").update(columns).eq("id", id);
              if (error) throw error;
            }
            if (patch.areas) await saveAreas(id, patch.areas, true);
          } catch {
            saveFailed("your changes");
          }
        })();
      },
      deleteContact: (id) => {
        setContacts((prev) => prev.filter((c) => c.id !== id));
        void (async () => {
          // Its areas and interactions go with it (on delete cascade).
          const { error } = await supabase.from("contacts").delete().eq("id", id);
          if (error) saveFailed("the deletion");
        })();
      },
      addInteraction: (contactId, i) => {
        const id = crypto.randomUUID();
        setContacts((prev) =>
          prev.map((c) => (c.id === contactId ? { ...c, interactions: [...c.interactions, { ...i, id }] } : c)),
        );
        void (async () => {
          const { error } = await supabase.from("interactions").insert({
            id, contact_id: contactId, date: i.date, type: i.type, place: i.place, notes: i.notes, source: i.source,
          });
          if (error) saveFailed("this interaction");
        })();
      },
      addCustomArea: (name) => {
        void ensureAreaIds([name]).catch(() => saveFailed("this area"));
      },
      upgradeOpen,
      openUpgrade: () => setUpgradeOpen(true),
      closeUpgrade: () => setUpgradeOpen(false),
      toast,
      showToast,
    }),
    [loaded, contacts, plan, customAreas, upgradeOpen, toast, showToast, supabase, saveAreas, ensureAreaIds, saveFailed],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
