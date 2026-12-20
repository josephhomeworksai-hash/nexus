"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { GoogleG } from "./icons";

export function GoogleButton({
  className = "btn btn-google",
  iconSize,
  children = "Continue with Google",
}: {
  className?: string;
  iconSize?: number;
  children?: React.ReactNode;
}) {
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        // Always show Google's account chooser, so people with several accounts pick the right one.
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) setLoading(false);
  };

  return (
    <button type="button" className={className} onClick={signIn} disabled={loading}>
      <GoogleG size={iconSize} /> {loading ? "Opening Google…" : children}
    </button>
  );
}
