import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import {
  deleteCollegeRecord,
  updateCollegeRecord,
  upsertFeeRecord,
} from "@/lib/data/repository";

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

    if (body.feeUpdate) {
      const fee = await upsertFeeRecord({
        college_id: id,
        branch_id: body.feeUpdate.branch_id,
        academic_year: body.feeUpdate.academic_year || "2025-26",
        management_annual_fee_min: body.feeUpdate.management_annual_fee_min
          ? Number(body.feeUpdate.management_annual_fee_min)
          : null,
        management_annual_fee_max: body.feeUpdate.management_annual_fee_max
          ? Number(body.feeUpdate.management_annual_fee_max)
          : null,
        hostel_annual_fee: body.feeUpdate.hostel_annual_fee
          ? Number(body.feeUpdate.hostel_annual_fee)
          : null,
      });
      return NextResponse.json({ fee });
    }

    const updated = await updateCollegeRecord(id, body);
    if (!updated) {
      return NextResponse.json({ error: "College not found" }, { status: 404 });
    }
    return NextResponse.json({ college: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update college." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const deleted = await deleteCollegeRecord(id);
  if (!deleted) {
    return NextResponse.json({ error: "College not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
