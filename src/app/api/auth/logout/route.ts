import { NextResponse } from "next/server";
import { DEMO_SESSION_COOKIE } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(DEMO_SESSION_COOKIE);
  return res;
}
