import { cookies } from "next/headers";
import { getDemoStore, persistDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/types/database";

export const DEMO_SESSION_COOKIE = "priorityacadamy_demo_session";

export interface AuthSession {
  userId: string;
  email: string;
  role: UserRole;
  profile: Profile;
  isDemoMode: boolean;
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return null;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profile) {
      return {
        userId: user.id,
        email: user.email ?? profile.email,
        role: profile.role as UserRole,
        profile: profile as Profile,
        isDemoMode: false,
      };
    }

    const fallbackProfile: Profile = {
      id: user.id,
      full_name:
        (user.user_metadata?.full_name as string) ||
        user.email?.split("@")[0] ||
        "Student",
      email: user.email ?? "",
      phone: null,
      state: null,
      city: null,
      role: (user.user_metadata?.role as UserRole) || "student",
      board_12th: null,
      physics_marks: null,
      chemistry_marks: null,
      math_marks: null,
      preferred_branch: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    return {
      userId: user.id,
      email: fallbackProfile.email,
      role: fallbackProfile.role,
      profile: fallbackProfile,
      isDemoMode: false,
    };
  }

  // Demo mode session backed by HTTP-only cookie
  const cookieStore = await cookies();
  const demoUserId = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
  if (!demoUserId) return null;

  const store = getDemoStore();
  const profile = store.profiles.find((p) => p.id === demoUserId);
  if (!profile) return null;

  return {
    userId: profile.id,
    email: profile.email,
    role: profile.role,
    profile,
    isDemoMode: true,
  };
}

export function registerDemoProfile(input: {
  full_name: string;
  email: string;
  phone?: string;
  state?: string;
  city?: string;
  board_12th?: string;
  preferred_branch?: string;
}): Profile {
  const store = getDemoStore();
  const existing = store.profiles.find(
    (p) => p.email.toLowerCase() === input.email.toLowerCase()
  );
  if (existing) {
    return existing;
  }

  const now = new Date().toISOString();
  const profile: Profile = {
    id: `demo-stu-${Date.now()}`,
    full_name: input.full_name,
    email: input.email,
    phone: input.phone ?? null,
    state: input.state ?? null,
    city: input.city ?? null,
    role: "student",
    board_12th: input.board_12th ?? "CBSE",
    physics_marks: null,
    chemistry_marks: null,
    math_marks: null,
    preferred_branch: input.preferred_branch ?? null,
    created_at: now,
    updated_at: now,
  };
  store.profiles.push(profile);
  persistDemoStore();
  return profile;
}
