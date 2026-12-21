import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { updateStudentProfile } from "@/lib/data/repository";

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updated = await updateStudentProfile(session.userId, {
      full_name: body.full_name,
      phone: body.phone || null,
      state: body.state || null,
      city: body.city || null,
      board_12th: body.board_12th || null,
      physics_marks:
        body.physics_marks !== "" && body.physics_marks !== null && body.physics_marks !== undefined
          ? Number(body.physics_marks)
          : null,
      chemistry_marks:
        body.chemistry_marks !== "" && body.chemistry_marks !== null && body.chemistry_marks !== undefined
          ? Number(body.chemistry_marks)
          : null,
      math_marks:
        body.math_marks !== "" && body.math_marks !== null && body.math_marks !== undefined
          ? Number(body.math_marks)
          : null,
      preferred_branch: body.preferred_branch || null,
    });

    if (!updated) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    return NextResponse.json({ profile: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 400 }
    );
  }
}
