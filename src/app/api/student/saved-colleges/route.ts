import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { getSavedColleges, toggleSavedCollege } from "@/lib/data/repository";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const saved = await getSavedColleges(session.userId);
  return NextResponse.json({ saved });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please login as a student to save colleges." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const collegeId = String(body.collegeId || "");
    const mode = (body.mode as "save" | "shortlist" | "remove") || "save";
    if (!collegeId) {
      return NextResponse.json(
        { error: "College ID is required." },
        { status: 400 }
      );
    }

    const result = await toggleSavedCollege(session.userId, collegeId, mode);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to update saved college." },
      { status: 400 }
    );
  }
}
