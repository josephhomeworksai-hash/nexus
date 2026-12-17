"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ContactForm } from "@/components/contact-form";
import { useStore } from "@/lib/store";

export default function EditContactPage() {
  const { id } = useParams<{ id: string }>();
  const contact = useStore().contacts.find((c) => c.id === id);
  if (!contact) {
    return (
      <div className="py-20 text-center text-muted">
        This contact no longer exists. <Link href="/contacts" className="text-accent hover:underline">Back to your portfolio</Link>
      </div>
    );
  }
  return <ContactForm existing={contact} />;
}
