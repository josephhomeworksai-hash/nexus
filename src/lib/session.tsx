"use client";

// The signed-in person, read on the server in (app)/layout.tsx and shared with the client pages.
import { createContext, useContext, type ReactNode } from "react";

export type SessionUser = { name: string; email: string; avatarUrl: string | null; isAdmin: boolean };

const SessionContext = createContext<SessionUser | null>(null);

export function SessionProvider({ user, children }: { user: SessionUser; children: ReactNode }) {
  return <SessionContext.Provider value={user}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const user = useContext(SessionContext);
  if (!user) throw new Error("useSession must be used inside the private app");
  return user;
}
