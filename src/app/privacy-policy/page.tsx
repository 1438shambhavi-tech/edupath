import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy and student data protection practices at Priority Acadamy.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-8 lg:px-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-[#18181b]">Privacy Policy</h1>
      <Card>
        <CardContent className="p-6 space-y-4 text-sm leading-relaxed text-stone-700">
          <p>
            Priority Acadamy respects the privacy of students, parents, and
            visitors. We collect personal and academic information—such as your
            name, phone number, email address, state, city, and Class 12 / 2nd
            PUC marks—only when voluntarily submitted through registration or
            admission enquiry forms.
          </p>
          <h2 className="text-base font-bold text-[#18181b]">
            1. Explicit Consent Before Sharing
          </h2>
          <p>
            We never share your enquiry details with engineering colleges or
            counsellors without your explicit consent checkbox confirmation at
            the time of submission.
          </p>
          <h2 className="text-base font-bold text-[#18181b]">
            2. Purpose of Data Collection
          </h2>
          <p>
            Submitted data is used strictly to evaluate admission eligibility,
            provide admission counselling updates, and let you track your
            enquiry status inside the Student Dashboard.
          </p>
          <h2 className="text-base font-bold text-[#18181b]">
            3. Data Retention &amp; Deletion
          </h2>
          <p>
            Students may update their profile details at any time or write to{" "}
            <strong>admissions@priorityacadamybengaluru.in</strong> to request enquiry
            or account deletion.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
