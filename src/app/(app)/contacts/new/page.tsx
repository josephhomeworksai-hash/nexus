"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";

function NewContact() {
  const params = useSearchParams();
  return <ContactForm startWithVoice={params.get("voice") === "1"} />;
}

export default function NewContactPage() {
  return (
    <Suspense>
      <NewContact />
    </Suspense>
  );
}
