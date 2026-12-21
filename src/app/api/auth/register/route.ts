import { NextResponse } from "next/server";
import { DEMO_SESSION_COOKIE, registerDemoProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const phone = String(body.phone || "").trim();
    const state = String(body.state || "").trim();
    const city = String(body.city || "").trim();
    const board12th = String(body.board12th || "CBSE").trim();
    const preferredBranch = String(body.preferredBranch || "").trim();

    if (!fullName || !email || password.length < 6) {
      return NextResponse.json(
        {
          error:
            "Full name, valid email, and password (min 6 characters) are required.",
        },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json(
          { error: "Supabase client unavailable." },
          { status: 500 }
        );
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: "student",
          },
        },
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || "Registration failed." },
          { status: 400 }
        );
      }

      await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          phone: phone || null,
          state: state || null,
          city: city || null,
          board_12th: board12th,
          preferred_branch: preferredBranch || null,
        })
        .eq("id", data.user.id);

      return NextResponse.json({
        user: {
          id: data.user.id,
          email: data.user.email,
          role: "student",
          fullName,
        },
        needsEmailConfirmation: !data.session,
      });
    }

    // Demo Mode Registration
    const profile = registerDemoProfile({
      full_name: fullName,
      email,
      phone,
      state,
      city,
      board_12th: board12th,
      preferred_branch: preferredBranch,
    });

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
      { error: "Unable to complete registration." },
      { status: 400 }
    );
  }
}
