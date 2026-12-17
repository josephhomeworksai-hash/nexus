import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";

// /admin is only for the team (emails in ADMIN_EMAILS). Everyone else gets a 404.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user?.isAdmin) notFound();
  return children;
}
