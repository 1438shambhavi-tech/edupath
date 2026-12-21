import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { updateEnquiry } from "@/lib/data/repository";
import type { EnquiryStatus } from "@/types/database";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const updated = await updateEnquiry(id, {
      status: body.status as EnquiryStatus | undefined,
      assigned_counsellor_id:
        body.assigned_counsellor_id === undefined
          ? undefined
          : body.assigned_counsellor_id || null,
      followup_note: body.followup_note,
      author_id: session.userId,
      author_name: session.profile.full_name,
    });

    if (!updated) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    return NextResponse.json({ enquiry: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update enquiry" },
      { status: 400 }
    );
  }
}
