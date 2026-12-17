"use client";

// MOCKUP STORE — everything lives in memory and resets on reload.
// Later this is replaced by Supabase (data + auth) and Stripe (plan).

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { SEED_CONTACTS, type Contact, type Interaction, type Plan } from "./data";

interface Store {
  contacts: Contact[];
  plan: Plan;
  customAreas: string[];
  setPlan: (p: Plan) => void;
  addContact: (c: Omit<Contact, "id">) => string;
  updateContact: (id: string, patch: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  addInteraction: (contactId: string, i: Omit<Interaction, "id">) => void;
  addCustomArea: (name: string) => void;
  resetData: () => void;
  clearData: () => void;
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

export function StoreProvider({ children }: { children: ReactNode }) {
  const [contacts, setContacts] = useState<Contact[]>(SEED_CONTACTS);
  const [plan, setPlan] = useState<Plan>("free");
  const [customAreas, setCustomAreas] = useState<string[]>([]);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const value = useMemo<Store>(
    () => ({
      contacts,
      plan,
      customAreas,
      setPlan,
      addContact: (c) => {
        const id = `c-${Date.now()}`;
        setContacts((prev) => [{ ...c, id }, ...prev]);
        return id;
      },
      updateContact: (id, patch) => setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c))),
      deleteContact: (id) => setContacts((prev) => prev.filter((c) => c.id !== id)),
      addInteraction: (contactId, i) =>
        setContacts((prev) =>
          prev.map((c) =>
            c.id === contactId ? { ...c, interactions: [...c.interactions, { ...i, id: `i-${Date.now()}` }] } : c,
          ),
        ),
      addCustomArea: (name) => setCustomAreas((prev) => (prev.includes(name) ? prev : [...prev, name])),
      resetData: () => setContacts(SEED_CONTACTS),
      clearData: () => setContacts([]),
      upgradeOpen,
      openUpgrade: () => setUpgradeOpen(true),
      closeUpgrade: () => setUpgradeOpen(false),
      toast,
      showToast,
    }),
    [contacts, plan, customAreas, upgradeOpen, toast, showToast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
