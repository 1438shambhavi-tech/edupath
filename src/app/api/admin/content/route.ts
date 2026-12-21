import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import {
  createTestimonialRecord,
  updateSiteContentRecord,
} from "@/lib/data/repository";

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const body = await request.json();
    if (body.type === "testimonial") {
      const testimonial = await createTestimonialRecord({
        student_name: String(body.student_name),
        college_name: String(body.college_name),
        branch_name: String(body.branch_name),
        admission_pathway: String(body.admission_pathway || "Management Quota"),
        batch_year: String(body.batch_year || "2025 Batch"),
        quote: String(body.quote),
        rating: Number(body.rating || 5),
        is_demo: body.is_demo !== false,
      });
      return NextResponse.json({ testimonial });
    }

    if (body.type === "site_content") {
      const updated = await updateSiteContentRecord(
        String(body.key),
        String(body.title),
        String(body.subtitle || "")
      );
      return NextResponse.json({ content: updated });
    }

    return NextResponse.json({ error: "Invalid content type" }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Failed to update content" },
      { status: 400 }
    );
  }
}
