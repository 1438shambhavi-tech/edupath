import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Building2,
  Bus,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Globe,
  Home,
  Mail,
  MapPin,
  Phone,
  TrendingUp,
} from "lucide-react";
import { CollegeDetailActions } from "@/components/college-detail-actions";
import { EnquiryForm } from "@/components/enquiry-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentSession } from "@/lib/auth";
import {
  getBranches,
  getCollegeBySlug,
  getCollegesRaw,
  getSavedColleges,
} from "@/lib/data/repository";
import { formatINR } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const college = await getCollegeBySlug(slug);
  if (!college) {
    return { title: "College Not Found" };
  }
  return {
    title: `${college.name} — Courses, Fees & Admissions`,
    description: `Explore ${college.name} in ${college.area}, Bengaluru: courses offered, branch-wise annual fees, placements, hostel & transport facilities.`,
  };
}

export default async function CollegeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [college, allColleges, branches, session] = await Promise.all([
    getCollegeBySlug(slug),
    getCollegesRaw(),
    getBranches(),
    getCurrentSession(),
  ]);

  if (!college) {
    notFound();
  }

  const savedEntries = session ? await getSavedColleges(session.userId) : [];
  const savedRecord = savedEntries.find((s) => s.college_id === college.id);

  return (
    <div className="pb-16">
      {/* Header Hero */}
      <section className="bg-forest-band text-white">
        <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12">
          <Link
            href="/colleges"
            className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#d4d4d8] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Bengaluru College Directory
          </Link>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-sm font-extrabold text-[#18181b] shadow">
                  {college.short_name.slice(0, 5)}
                </div>
                {college.data_status === "verified" && (
                  <Badge variant="success">Verified Institution Profile</Badge>
                )}
              </div>

              <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
                {college.name}
              </h1>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#f4f4f5]">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#fb7185]" />
                  {college.address}
                </span>
                {college.established_year && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-[#fb7185]" />
                    Est. {college.established_year}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-[#f4f4f5]">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5">
                  <Building2 className="h-3.5 w-3.5 text-[#fb7185]" />
                  {college.affiliation}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5">
                  <Award className="h-3.5 w-3.5 text-amber-300" />
                  {college.accreditation}
                </span>
                {college.nirf_rank && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5">
                    NIRF: {college.nirf_rank}
                  </span>
                )}
              </div>

              <div className="pt-2">
                <CollegeDetailActions
                  collegeId={college.id}
                  slug={college.slug}
                  shortName={college.short_name}
                  name={college.name}
                  canSave={Boolean(session)}
                  initialSaved={Boolean(savedRecord)}
                  initialShortlisted={Boolean(savedRecord?.is_shortlisted)}
                />
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/15 bg-white/10 p-2">
                <img
                  src={
                    college.campus_images[0] ||
                    "/images/colleges/campus-tech.jpg"
                  }
                  alt={`${college.name} primary campus`}
                  className="col-span-2 h-44 w-full rounded-xl object-cover"
                />
                {college.campus_images.slice(1, 3).map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${college.name} facility ${i + 2}`}
                    className="h-24 w-full rounded-xl object-cover"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 w-full max-w-7xl space-y-8 px-6 sm:px-8 lg:px-12">
        {/* Key Highlights & Quick Stats */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Campus Highlights &amp; Admission Pathways</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {college.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-start gap-2 rounded-xl bg-stone-50 p-3 text-sm text-stone-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#be123c]" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <div className="rounded-xl border border-[#e4e4e7] bg-[#fff1f2]/75 p-4">
                  <h4 className="text-sm font-bold text-[#18181b]">
                    Admission Information &amp; Eligibility
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    {college.management_quota_available
                      ? "Admissions are open to eligible 2nd PUC / Class 12 students from Karnataka and across India, subject to PCM aggregate criteria and seat availability."
                      : "Contact the college admission desk for admission policy."}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Placements & Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#be123c]" />
                Placements &amp; Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-stone-50 p-3 text-center">
                <div>
                  <p className="text-[11px] text-stone-500">Avg CTC</p>
                  <p className="text-base font-extrabold text-[#18181b]">
                    {college.placement_avg_lpa
                      ? `₹${college.placement_avg_lpa}L`
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-stone-500">Highest</p>
                  <p className="text-base font-extrabold text-[#be123c]">
                    {college.placement_highest_lpa
                      ? `₹${college.placement_highest_lpa}L`
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-stone-500">Placed</p>
                  <p className="text-base font-extrabold text-emerald-700">
                    {college.placement_rate_pct
                      ? `${college.placement_rate_pct}%`
                      : "N/A"}
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-stone-500">
                Source: {college.placement_source || "College Placement Cell"} (AY{" "}
                {college.placement_year || "2024-25"})
              </p>

              <div className="space-y-2.5 border-t border-stone-100 pt-3 text-xs text-stone-700">
                {college.contact_phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-[#be123c]" />
                    <span>{college.contact_phone}</span>
                  </div>
                )}
                {college.contact_email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#be123c]" />
                    <span>{college.contact_email}</span>
                  </div>
                )}
                {college.website_url && (
                  <a
                    href={college.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-semibold text-[#be123c] hover:underline"
                  >
                    <Globe className="h-4 w-4" />
                    Official Website
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {college.google_maps_url && (
                  <Button asChild variant="outline" size="sm" className="w-full mt-2">
                    <a
                      href={college.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MapPin className="h-4 w-4 text-[#be123c]" />
                      Open Location in Google Maps
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Courses & Branch-Wise Fee Structure */}
        <Card>
          <CardHeader>
            <CardTitle>
              Courses Offered &amp; Branch-Wise Fee Structure
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-600">
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Total Intake</th>
                  <th className="px-4 py-3">Available Seats (Est.)</th>
                  <th className="px-4 py-3">Annual Fee / Yr (Range)</th>
                  <th className="px-4 py-3">Hostel / Yr</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {college.courses.map((course) => {
                  const fee = college.fees.find(
                    (f) => f.branch_id === course.branch_id
                  );
                  return (
                    <tr key={course.id} className="hover:bg-stone-50/70">
                      <td className="px-4 py-3.5 font-semibold text-[#18181b]">
                        {course.branch?.name} ({course.branch?.code})
                      </td>
                      <td className="px-4 py-3.5 text-stone-600">
                        {course.intake_seats ?? "—"} seats
                      </td>
                      <td className="px-4 py-3.5 text-stone-700">
                        {course.management_seats ?? "—"} seats
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#9f1239]">
                        {fee?.management_annual_fee_min
                          ? `${formatINR(fee.management_annual_fee_min)} – ${formatINR(fee.management_annual_fee_max)}`
                          : "On Request"}
                      </td>
                      <td className="px-4 py-3.5 text-stone-600">
                        {formatINR(fee?.hostel_annual_fee)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Hostel & Transport Facilities */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Home className="h-5 w-5 text-[#be123c]" />
                Hostel Facilities
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-stone-600">
              <Badge variant={college.hostel_available ? "success" : "secondary"}>
                {college.hostel_available
                  ? "Hostel Available"
                  : "Off-Campus PG Nearby"}
              </Badge>
              <p className="leading-relaxed">
                {college.hostel_details ||
                  "Separate residential facilities available for boys and girls."}
              </p>
              <p className="text-xs text-stone-500">
                Approx. Hostel &amp; Mess Fee:{" "}
                {formatINR(college.fees[0]?.hostel_annual_fee || 115000)} / year
                (indicative)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bus className="h-5 w-5 text-[#be123c]" />
                Transportation &amp; Connectivity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-stone-600">
              <Badge
                variant={college.transport_available ? "success" : "secondary"}
              >
                {college.transport_available
                  ? "College & Public Transit Access"
                  : "Public Transit"}
              </Badge>
              <p className="leading-relaxed">
                {college.transport_details ||
                  "Connected via BMTC bus routes and Namma Metro corridors."}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Direct Enquiry Form pre-selected for this College */}
        <EnquiryForm
          colleges={allColleges}
          branches={branches}
          defaultCollegeId={college.id}
          defaultAdmissionType="Management Quota"
          heading={`Enquire About ${college.short_name} Admissions`}
        />
      </div>
    </div>
  );
}
