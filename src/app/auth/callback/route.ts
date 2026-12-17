// Google sends the user back here (through Supabase) with a one-time code.
// We swap the code for a session cookie and open the portfolio.
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/contacts`);
  }

  return NextResponse.redirect(`${origin}/?error=signin`);
}
