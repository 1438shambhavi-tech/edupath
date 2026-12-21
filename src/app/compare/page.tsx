import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getEnrichedColleges } from "@/lib/data/repository";
import { formatINR } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Compare Bengaluru Engineering Colleges",
  description:
    "Side-by-side comparison of Bengaluru engineering colleges on affiliation, accreditation, indicative annual fees, placements, and hostel facilities.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ colleges?: string }>;
}) {
  const params = await searchParams;
  const all = await getEnrichedColleges();

  const slugs = (params.colleges || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const selected =
    slugs.length > 0
      ? all.filter((c) => slugs.includes(c.slug)).slice(0, 4)
      : all.slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#18181b]">
            Compare Bengaluru Engineering Colleges
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Comparing {selected.length} institutions. Add or swap colleges from
            the directory using the &ldquo;Compare&rdquo; button on any card.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/colleges">
            Pick Different Colleges <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <Card className="overflow-x-auto">
        <CardContent className="p-0">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-[#18181b] text-white">
                <th className="w-48 px-5 py-4 font-semibold">Parameter</th>
                {selected.map((col) => (
                  <th key={col.id} className="px-5 py-4">
                    <Link
                      href={`/colleges/${col.slug}`}
                      className="block font-bold hover:underline"
                    >
                      {col.short_name}
                    </Link>
                    <span className="text-xs font-normal text-[#d4d4d8]">
                      {col.area}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              <tr>
                <td className="bg-stone-50 px-5 py-3.5 font-semibold">Full Name</td>
                {selected.map((col) => (
                  <td key={col.id} className="px-5 py-3.5 font-medium">
                    {col.name}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-stone-50 px-5 py-3.5 font-semibold">
                  Affiliation
                </td>
                {selected.map((col) => (
                  <td key={col.id} className="px-5 py-3.5 text-stone-700">
                    {col.affiliation}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-stone-50 px-5 py-3.5 font-semibold">
                  Accreditation
                </td>
                {selected.map((col) => (
                  <td key={col.id} className="px-5 py-3.5">
                    <Badge variant="default">{col.accreditation}</Badge>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-stone-50 px-5 py-3.5 font-semibold">
                  Established
                </td>
                {selected.map((col) => (
                  <td key={col.id} className="px-5 py-3.5">
                    {col.established_year || "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-stone-50 px-5 py-3.5 font-semibold">
                  Branches Offered
                </td>
                {selected.map((col) => (
                  <td key={col.id} className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {col.branches.map((b) => (
                        <span
                          key={b.id}
                          className="rounded bg-stone-100 px-1.5 py-0.5 text-xs font-semibold"
                        >
                          {b.code}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-stone-50 px-5 py-3.5 font-semibold">
                  Avg / Highest CTC
                </td>
                {selected.map((col) => (
                  <td key={col.id} className="px-5 py-3.5 font-semibold">
                    ₹{col.placement_avg_lpa ?? "—"} LPA / ₹
                    {col.placement_highest_lpa ?? "—"} LPA
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-stone-50 px-5 py-3.5 font-semibold">
                  CSE Annual Fee Range
                </td>
                {selected.map((col) => {
                  const cseFee =
                    col.fees.find((f) => f.branch?.code === "CSE") ||
                    col.fees[0];
                  return (
                    <td key={col.id} className="px-5 py-3.5 text-[#9f1239] font-semibold">
                      {cseFee
                        ? `${formatINR(cseFee.management_annual_fee_min)} – ${formatINR(cseFee.management_annual_fee_max)}`
                        : "On Request"}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="bg-stone-50 px-5 py-3.5 font-semibold">
                  Hostel Fee / Yr
                </td>
                {selected.map((col) => (
                  <td key={col.id} className="px-5 py-3.5 text-stone-700 font-medium">
                    {formatINR(col.fees[0]?.hostel_annual_fee)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-stone-50 px-5 py-3.5 font-semibold">
                  Hostel Available
                </td>
                {selected.map((col) => (
                  <td key={col.id} className="px-5 py-3.5">
                    {col.hostel_available ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle2 className="h-4 w-4" /> Yes
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-stone-500">
                        <XCircle className="h-4 w-4" /> No
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-stone-50 px-5 py-3.5 font-semibold">Action</td>
                {selected.map((col) => (
                  <td key={col.id} className="px-5 py-3.5">
                    <Button asChild size="sm">
                      <Link href={`/colleges/${col.slug}`}>View Profile</Link>
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
