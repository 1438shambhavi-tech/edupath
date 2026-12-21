import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms of use for the EduPath Bengaluru engineering admission platform.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-8 lg:px-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-[#18181b]">
        Terms and Conditions
      </h1>
      <Card>
        <CardContent className="p-6 space-y-4 text-sm leading-relaxed text-stone-700">
          <p>
            By accessing EduPath Bengaluru, you agree to use this platform for
            legitimate educational research and admission enquiry purposes.
          </p>
          <h2 className="text-base font-bold text-[#18181b]">
            1. Advisory Nature of Platform
          </h2>
          <p>
            EduPath Bengaluru provides informational guidance on engineering
            admissions. Final admission decisions, fee structures, and seat
            allotments rest solely with the respective universities or colleges.
          </p>
          <h2 className="text-base font-bold text-[#18181b]">
            2. Accuracy of Student Submissions
          </h2>
          <p>
            Applicants are responsible for providing accurate 2nd PUC / Class 12
            marks and board details when requesting counselling.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
