import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  Award,
  CheckCircle2,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { EnquiryForm } from "@/components/enquiry-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  getBranches,
  getCollegesRaw,
  getEnrichedColleges,
} from "@/lib/data/repository";
import { formatLakhs, getWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Engineering Admissions in Bengaluru",
  description:
    "Explore Bengaluru engineering colleges offering B.E./B.Tech admissions for Class 12 & 2nd PUC students across India. View eligibility criteria, indicative fee ranges, and submit an enquiry.",
};

export default async function AdmissionsPage() {
  const [allEnriched, rawColleges, branches] = await Promise.all([
    getEnrichedColleges(),
    getCollegesRaw(),
    getBranches(),
  ]);
  const enrichedColleges = allEnriched.filter(
    (c) => c.management_quota_available
  );

  const waUrl = getWhatsAppUrl(
    "Hello EduPath Bengaluru, I would like assistance regarding B.E./B.Tech engineering admissions in Bengaluru."
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-10">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-forest-band p-8 text-white sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              B.E. / B.Tech Engineering Admissions in Bengaluru
            </h1>
            <p className="text-sm leading-relaxed text-[#f4f4f5]/90 sm:text-base">
              Open to eligible 2nd PUC, CBSE, ISC, and State Board Class 12
              students from Karnataka and across India. Review eligibility
              guidelines, compare indicative branch fee ranges, and request
              transparent counselling assistance.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="bg-white text-[#18181b] hover:bg-[#f4f4f5]"
            >
              <a href="#enquiry-form">
                Request Admission Assistance
                <ArrowDown className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="success">
              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                WhatsApp Enquiry
              </a>
            </Button>
          </div>
        </div>
      </div>

      {/* Verified Eligibility Criteria */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="p-6 space-y-2">
            <CheckCircle2 className="h-6 w-6 text-[#be123c]" />
            <h2 className="text-base font-bold text-[#18181b]">
              Qualifying Examination
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Passed Class 12 / 2nd PUC (CBSE, ISC, Karnataka PUC, or recognized
              State/IB Board) with Physics and Mathematics as compulsory subjects.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-2">
            <CheckCircle2 className="h-6 w-6 text-[#be123c]" />
            <h2 className="text-base font-bold text-[#18181b]">
              Minimum PCM Percentage
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Minimum 45% aggregate marks in Physics, Mathematics, and
              Chemistry/CS/Bio/Electronics (40% for eligible reserved categories
              where applicable; select autonomous colleges may specify 60%+).
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-2">
            <CheckCircle2 className="h-6 w-6 text-[#be123c]" />
            <h2 className="text-base font-bold text-[#18181b]">
              Documents Required
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              10th &amp; 12th Marks Cards, Transfer Certificate, Migration
              Certificate (for outside-Karnataka boards), Study/Conduct
              Certificate, and Photo ID.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Colleges List with Indicative Fee Ranges */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-[#18181b]">
              Bengaluru Engineering Colleges
            </h2>
            <p className="text-sm text-stone-600">
              Indicative annual tuition ranges vary by branch demand (CSE /
              AI-ML vs Core branches).
            </p>
          </div>
          <Badge variant="secondary">Indicative Fee Ranges</Badge>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {enrichedColleges.map((col) => {
            const feeMins = col.fees
              .map((f) => f.management_annual_fee_min)
              .filter((v): v is number => typeof v === "number");
            const feeMaxs = col.fees
              .map((f) => f.management_annual_fee_max)
              .filter((v): v is number => typeof v === "number");
            const minFee = feeMins.length ? Math.min(...feeMins) : null;
            const maxFee = feeMaxs.length ? Math.max(...feeMaxs) : null;

            return (
              <Card key={col.id} className="hover:border-[#be123c]/50">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-stone-500 flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#be123c]" />
                          {col.area}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#18181b]">
                        {col.name}
                      </h3>
                      <p className="text-xs text-stone-600 flex items-center gap-1 mt-0.5">
                        <Award className="h-3.5 w-3.5 text-[#be123c]" />
                        {col.affiliation} · {col.accreditation}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {col.branches.map((b) => (
                      <span
                        key={b.id}
                        className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-700"
                      >
                        {b.code}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-stone-50 p-3 text-xs">
                    <div>
                      <span className="text-stone-500 block">
                        Indicative Annual Fee Range
                      </span>
                      <span className="text-sm font-bold text-[#18181b]">
                        {minFee && maxFee
                          ? `${formatLakhs(minFee)} – ${formatLakhs(maxFee)} / yr`
                          : "On Official Request"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/colleges/${col.slug}`}>Details</Link>
                      </Button>
                      <Button asChild size="sm">
                        <a href="#enquiry-form">Enquire</a>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Full Admission Enquiry Form */}
      <EnquiryForm
        colleges={rawColleges}
        branches={branches}
        defaultAdmissionType="Management Quota"
        heading="Request Engineering Admission Assistance"
      />
    </div>
  );
}
