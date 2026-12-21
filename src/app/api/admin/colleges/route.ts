import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { createCollegeRecord, getEnrichedColleges } from "@/lib/data/repository";

export async function GET() {
  const colleges = await getEnrichedColleges();
  return NextResponse.json({ colleges });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const short_name = String(body.short_name || "").trim() || name.slice(0, 12);
    const area = String(body.area || "").trim();
    const address = String(body.address || "").trim();

    if (!name || !area || !address) {
      return NextResponse.json(
        { error: "College name, area, and address are required." },
        { status: 400 }
      );
    }

    const slug =
      String(body.slug || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-") ||
      `${name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

    const college = await createCollegeRecord({
      slug,
      name,
      short_name,
      logo_url: null,
      campus_images: [
        body.campus_image || "/images/colleges/campus-tech.jpg",
        "/images/colleges/campus-library.jpg",
      ],
      address,
      area,
      google_maps_url:
        body.google_maps_url ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${name} ${area} Bengaluru`
        )}`,
      established_year: body.established_year ? Number(body.established_year) : 2000,
      affiliation: String(body.affiliation || "VTU, Belagavi"),
      accreditation: String(body.accreditation || "NAAC Accredited"),
      nirf_rank: body.nirf_rank || null,
      highlights: Array.isArray(body.highlights)
        ? body.highlights
        : ["Engineering Campus in Bengaluru", "B.E. / B.Tech Admissions"],
      placement_avg_lpa: body.placement_avg_lpa ? Number(body.placement_avg_lpa) : 6.5,
      placement_highest_lpa: body.placement_highest_lpa ? Number(body.placement_highest_lpa) : 24,
      placement_rate_pct: body.placement_rate_pct ? Number(body.placement_rate_pct) : 82,
      placement_source: body.placement_source || "Admin Entry (Sample)",
      placement_year: "2024-25",
      hostel_available: body.hostel_available !== false,
      hostel_details: body.hostel_details || "On-campus / nearby student hostel options.",
      transport_available: body.transport_available !== false,
      transport_details: body.transport_details || "Bengaluru bus & metro connectivity.",
      contact_phone: body.contact_phone || "+91-80-4120-1100",
      contact_email: body.contact_email || "admissions@priorityacadamybengaluru.in",
      website_url: body.website_url || "https://example.edu.in",
      management_quota_available: body.management_quota_available !== false,
      data_status: body.data_status === "verified" ? "verified" : "sample",
      is_featured: Boolean(body.is_featured),
      branch_ids: Array.isArray(body.branch_ids) ? body.branch_ids : undefined,
    });

    return NextResponse.json({ college }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create college." },
      { status: 400 }
    );
  }
}
