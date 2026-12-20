"use client";

// App data, saved in Supabase for the signed-in user. Row Level Security makes sure
// each person only ever reads and writes their own rows.
// The screen updates right away; if Supabase refuses a change, we reload from the database.
// The plan (Free/Premium) is read from the profile. Only the Stripe webhook changes it (server side).
// Photos live in the private Storage bucket "contact-photos", one folder per user,
// and are shown through temporary signed links.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createClient } from "./supabase/client";
import { MAX_LEN, clip, todayIso, type Contact, type Interaction, type Plan } from "./data";
import {
  CONTACT_COLUMNS, INTERACTION_COLUMNS, toContact, toContactColumns, toInteraction,
  type AreaRow, type ContactAreaRow, type ContactRow, type InteractionRow,
} from "./db";

interface Store {
  loaded: boolean;
  /** The first load failed: show a retry instead of an empty portfolio. */
  loadError: boolean;
  reload: () => void;
  contacts: Contact[];
  plan: Plan;
  customAreas: string[];
  refreshPlan: () => Promise<Plan>;
  addContact: (c: Omit<Contact, "id">, photo?: Blob) => string;
  updateContact: (id: string, patch: Partial<Contact>, photo?: Blob) => void;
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

// An interaction as the database stores it: a date is required, and text stays within its limits.
const toInteractionColumns = (i: Omit<Interaction, "id">) => ({
  date: i.date || todayIso(), type: i.type, place: clip(i.place, MAX_LEN.place), notes: clip(i.notes, MAX_LEN.notes),
  source: i.source,
});
const BUCKET = "contact-photos";
const LINK_SECONDS = 60 * 60;

export function StoreProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [plan, setPlan] = useState<Plan>("free");
  const [areaRows, setAreaRows] = useState<AreaRow[]>([]);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Area name -> id, kept in a ref so saves always see areas created a moment ago.
  const areaIds = useRef(new Map<string, string>());
  // Contact id -> its photo's path in Storage, to replace or delete the file later.
  const photoPaths = useRef(new Map<string, string>());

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
      setLoadError(true);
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

    const contactRows = (rows.data ?? []) as ContactRow[];
    photoPaths.current = new Map(contactRows.filter((r) => r.photo_path).map((r) => [r.id, r.photo_path]));
    const photoUrls = new Map<string, string>();
    const paths = [...photoPaths.current.values()];
    if (paths.length) {
      const { data: links } = await supabase.storage.from(BUCKET).createSignedUrls(paths, LINK_SECONDS);
      for (const l of links ?? []) if (l.path && l.signedUrl) photoUrls.set(l.path, l.signedUrl);
    }

    setLoadError(false);
    setAreaRows(areaList);
    setPlan(profile.data?.plan === "premium" ? "premium" : "free");
    setContacts(
      contactRows.map((r) =>
        toContact(r, areasByContact.get(r.id) ?? [], interactionsByContact.get(r.id) ?? [], photoUrls.get(r.photo_path) ?? ""),
      ),
    );
    setLoaded(true);
  }, [supabase]);

  // Re-reads only the plan, e.g. after returning from Stripe Checkout or the portal.
  const refreshPlan = useCallback(async (): Promise<Plan> => {
    const { data } = await supabase.from("profiles").select("plan").maybeSingle();
    const next: Plan = data?.plan === "premium" ? "premium" : "free";
    setPlan(next);
    return next;
  }, [supabase]);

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
          setLoadError(false);
          areaIds.current = new Map();
          photoPaths.current = new Map();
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

  // Links a contact to its areas, touching only what changed: new ones are added first and removed ones
  // deleted after, so a failed save never leaves the contact with no areas at all.
  const saveAreas = useCallback(
    async (contactId: string, names: string[], before: string[] = []) => {
      const had = new Set(before.map(key));
      const keep = new Set(names.map(key));
      const added = names.filter((n) => !had.has(key(n)));
      const removed = before.filter((n) => !keep.has(key(n)));
      const ids = await ensureAreaIds(added);
      if (ids.length) {
        const { error } = await supabase
          .from("contact_areas")
          .insert(ids.map((area_id) => ({ contact_id: contactId, area_id })));
        if (error) throw error;
      }
      const removedIds = removed.map((n) => areaIds.current.get(key(n))).filter((id): id is string => Boolean(id));
      if (removedIds.length) {
        const { error } = await supabase
          .from("contact_areas")
          .delete()
          .eq("contact_id", contactId)
          .in("area_id", removedIds);
        if (error) throw error;
      }
    },
    [supabase, ensureAreaIds],
  );

  // Uploads a prepared photo into the user's folder, points the contact at it and removes the old file.
  const savePhoto = useCallback(
    async (contactId: string, photo: Blob) => {
      if (!userId) throw new Error("Not signed in");
      const path = `${userId}/${contactId}/${crypto.randomUUID()}.webp`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, photo, { contentType: "image/webp" });
      if (upErr) throw upErr;
      const { error } = await supabase.from("contacts").update({ photo_path: path }).eq("id", contactId);
      if (error) {
        await supabase.storage.from(BUCKET).remove([path]);
        throw error;
      }
      const old = photoPaths.current.get(contactId);
      photoPaths.current.set(contactId, path);
      if (old) await supabase.storage.from(BUCKET).remove([old]);
    },
    [supabase, userId],
  );

  const customAreas = useMemo(() => areaRows.filter((a) => a.user_id).map((a) => a.name), [areaRows]);

  const value = useMemo<Store>(
    () => ({
      loaded,
      loadError,
      reload: () => {
        setLoaded(false);
        void load();
      },
      contacts,
      plan,
      customAreas,
      refreshPlan,
      addContact: (c, photo) => {
        const id = crypto.randomUUID();
        const interactions = c.interactions.map((i) => ({ ...i, date: i.date || todayIso(), id: crypto.randomUUID() }));
        setContacts((prev) => [{ ...c, id, interactions }, ...prev]);
        void (async () => {
          try {
            const { error } = await supabase.from("contacts").insert({ id, ...toContactColumns(c) });
            if (error) throw error;
            await saveAreas(id, c.areas);
            if (interactions.length) {
              const { error: e } = await supabase.from("interactions").insert(
                interactions.map((i) => ({ id: i.id, contact_id: id, ...toInteractionColumns(i) })),
              );
              if (e) throw e;
            }
            if (photo) await savePhoto(id, photo);
          } catch {
            saveFailed("this contact");
          }
        })();
        return id;
      },
      updateContact: (id, patch, photo) => {
        const before = contacts.find((c) => c.id === id)?.areas ?? [];
        setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
        void (async () => {
          try {
            const columns = toContactColumns(patch);
            if (Object.keys(columns).length) {
              const { error } = await supabase.from("contacts").update(columns).eq("id", id);
              if (error) throw error;
            }
            if (patch.areas) await saveAreas(id, patch.areas, before);
            if (photo) await savePhoto(id, photo);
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
          if (error) return saveFailed("the deletion");
          // Storage files are not removed by the database, so delete the photo too.
          const path = photoPaths.current.get(id);
          if (path) {
            photoPaths.current.delete(id);
            await supabase.storage.from(BUCKET).remove([path]);
          }
        })();
      },
      addInteraction: (contactId, i) => {
        const id = crypto.randomUUID();
        setContacts((prev) =>
          prev.map((c) => (c.id === contactId ? { ...c, interactions: [...c.interactions, { ...i, date: i.date || todayIso(), id }] } : c)),
        );
        void (async () => {
          const { error } = await supabase.from("interactions").insert({ id, contact_id: contactId, ...toInteractionColumns(i) });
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
    [loaded, loadError, load, contacts, plan, customAreas, upgradeOpen, toast, showToast, supabase, saveAreas, ensureAreaIds, saveFailed, savePhoto, refreshPlan],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
