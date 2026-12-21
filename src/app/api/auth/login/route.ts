import { NextResponse } from "next/server";
import { DEMO_SESSION_COOKIE } from "@/lib/auth";
import { getDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const demoRole = body.demoRole as "student" | "admin" | undefined;

    if (isSupabaseConfigured() && !demoRole) {
      const supabase = await createServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json(
          { error: "Supabase client unavailable." },
          { status: 500 }
        );
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || "Invalid email or password." },
          { status: 401 }
        );
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", data.user.id)
        .maybeSingle();

      return NextResponse.json({
        user: {
          id: data.user.id,
          email: data.user.email,
          role: profile?.role || "student",
          fullName: profile?.full_name || data.user.email,
        },
      });
    }

    // Demo Mode Auth
    const store = getDemoStore();
    let profile = store.profiles.find((p) => p.email.toLowerCase() === email);

    if (demoRole === "admin") {
      profile = store.profiles.find((p) => p.role === "admin");
    } else if (demoRole === "student") {
      profile = store.profiles.find((p) => p.role === "student");
    }

    if (!profile) {
      return NextResponse.json(
        {
          error:
            "Account not found in Demo Mode. Try student@priorityacadamybengaluru.in, admin@priorityacadamybengaluru.in, or register a new student account.",
        },
        { status: 401 }
      );
    }

    const res = NextResponse.json({
      user: {
        id: profile.id,
        email: profile.email,
        role: profile.role,
        fullName: profile.full_name,
      },
      isDemoMode: true,
    });

    res.cookies.set(DEMO_SESSION_COOKIE, profile.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 400 }
    );
  }
}
