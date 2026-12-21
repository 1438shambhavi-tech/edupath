import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getEnrichedColleges } from "@/lib/data/repository";
import { formatINR } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Bengaluru Engineering Fee Structure Explorer",
  description:
    "Compare indicative annual tuition ranges and hostel annual fees across Bengaluru engineering colleges.",
};

export default async function FeesPage() {
  const colleges = await getEnrichedColleges();

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#18181b] sm:text-4xl">
            Bengaluru Engineering Fee Structures
          </h1>
          <p className="max-w-3xl text-sm text-stone-600 sm:text-base">
            Compare indicative annual tuition ranges by branch alongside
            approximate hostel expenses across Bengaluru campuses.
          </p>
        </div>
        <Button asChild>
          <Link href="/admissions#enquiry-form">
            Request Branch-Wise Fee Sheet <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            College-Wise Indicative Annual Fee Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-600">
                <th className="px-4 py-3">College</th>
                <th className="px-4 py-3">CSE Fee / Yr</th>
                <th className="px-4 py-3">AIML Fee / Yr</th>
                <th className="px-4 py-3">ECE Fee / Yr</th>
                <th className="px-4 py-3">Hostel / Yr</th>
                <th className="px-4 py-3">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {colleges.map((col) => {
                const cse =
                  col.fees.find((f) => f.branch?.code === "CSE") || col.fees[0];
                const aiml =
                  col.fees.find((f) => f.branch?.code === "AIML") || col.fees[0];
                const ece =
                  col.fees.find((f) => f.branch?.code === "ECE") || col.fees[0];
                return (
                  <tr key={col.id} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3.5 font-semibold text-[#18181b]">
                      {col.short_name} — {col.area}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#9f1239]">
                      {cse?.management_annual_fee_min
                        ? `${formatINR(cse.management_annual_fee_min)} – ${formatINR(cse.management_annual_fee_max)}`
                        : "On Request"}
                    </td>
                    <td className="px-4 py-3.5 text-stone-700">
                      {aiml?.management_annual_fee_min
                        ? `${formatINR(aiml.management_annual_fee_min)} – ${formatINR(aiml.management_annual_fee_max)}`
                        : "On Request"}
                    </td>
                    <td className="px-4 py-3.5 text-stone-700">
                      {ece?.management_annual_fee_min
                        ? `${formatINR(ece.management_annual_fee_min)} – ${formatINR(ece.management_annual_fee_max)}`
                        : "On Request"}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">
                      {formatINR(cse?.hostel_annual_fee)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/colleges/${col.slug}`}
                        className="text-xs font-semibold text-[#be123c] hover:underline"
                      >
                        Full Breakdown →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
