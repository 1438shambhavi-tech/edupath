import type { Metadata } from "next";
import Link from "next/link";
import { Award, CheckCircle2, Globe2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About EduPath Bengaluru",
  description:
    "Learn how EduPath Bengaluru supports Class 12 & 2nd PUC students across India with transparent engineering admission guidance.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-8 lg:px-12 space-y-10">
      <div className="space-y-4">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#18181b] sm:text-4xl">
          Empowering Future Engineers Across India to Navigate Bengaluru Admissions
        </h1>
        <p className="text-base leading-relaxed text-stone-600">
          EduPath Bengaluru is a student-first education guidance platform built
          for 2nd PUC and Class 12 graduates (CBSE, ISC, and State Boards) who
          aspire to study engineering in India&apos;s technology capital.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <img
          src="/images/colleges/campus-library.jpg"
          alt="Bengaluru Engineering Library Atrium"
          className="h-72 w-full object-cover"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="p-6 space-y-3">
            <Award className="h-6 w-6 text-[#be123c]" />
            <h2 className="text-lg font-bold text-[#18181b]">
              Dedicated Admission Guidance
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              For students exploring B.E./B.Tech engineering admissions across
              Karnataka and outside the state, we present structured campus
              profiles, accreditation info, and branch-wise fee comparisons side
              by side.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-3">
            <ShieldCheck className="h-6 w-6 text-[#be123c]" />
            <h2 className="text-lg font-bold text-[#18181b]">
              Verification &amp; Zero-Hype Commitment
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              We never promise guaranteed seats or make exaggerated claims.
              Sample records used during development are clearly labelled, and
              every enquiry requires explicit student consent.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-3">
            <Globe2 className="h-6 w-6 text-[#be123c]" />
            <h2 className="text-lg font-bold text-[#18181b]">
              Outstation &amp; Parent Support
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              Students relocating from across India need clarity on hostels,
              Namma Metro access, autonomous vs VTU curricula, and migration
              documents. Our profiles highlight practical campus-life details.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-3">
            <CheckCircle2 className="h-6 w-6 text-[#be123c]" />
            <h2 className="text-lg font-bold text-[#18181b]">
              Trackable Counselling Workflow
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              Every admission enquiry generates a unique tracking ID visible in
              your Student Dashboard alongside counsellor notes and status
              milestones.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/colleges">Explore Bengaluru Colleges</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/contact">Contact Counselling Desk</Link>
        </Button>
      </div>
    </div>
  );
}
