import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Important disclaimers regarding engineering admission eligibility and sample platform records.",
};

export default function DisclaimerPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-8 lg:px-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-[#18181b]">Disclaimer</h1>
      <Card>
        <CardContent className="p-6 space-y-4 text-sm leading-relaxed text-stone-700">
          <h2 className="text-base font-bold text-[#18181b]">
            1. Admission Eligibility Disclaimer
          </h2>
          <p>
            Engineering admissions in Bengaluru colleges are strictly subject to
            institutional eligibility criteria (including minimum PCM marks),
            AICTE/VTU/University regulations, and official seat availability.
            EduPath Bengaluru makes no promise or guarantee of admission in any
            institution.
          </p>
          <h2 className="text-base font-bold text-[#18181b]">
            2. Sample &amp; Demonstration Data
          </h2>
          <p>
            College profiles, fee brackets, and student testimonials marked as
            &ldquo;Sample&rdquo; or &ldquo;Demonstration&rdquo; are development
            placeholders until verified institutional datasets are published for
            the active admission cycle.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
