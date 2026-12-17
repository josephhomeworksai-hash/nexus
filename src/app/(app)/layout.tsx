import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/shell";
import { getSessionUser } from "@/lib/auth";
import { SessionProvider } from "@/lib/session";

// Reading the session uses cookies, so it streams inside <Suspense> (Cache Components).
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <SignedInApp>{children}</SignedInApp>
    </Suspense>
  );
}

async function SignedInApp({ children }: { children: React.ReactNode }) {
  // The proxy already sends signed-out visitors away; this is the server-side check.
  const user = await getSessionUser();
  if (!user) redirect("/");

  return (
    <SessionProvider user={user}>
      <AppShell>{children}</AppShell>
    </SessionProvider>
  );
}
