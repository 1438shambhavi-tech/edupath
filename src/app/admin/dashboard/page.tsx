import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Users,
} from "lucide-react";
import { AdminAnalyticsCharts } from "@/components/admin-charts";
import { AdminNav } from "@/components/admin-nav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentSession } from "@/lib/auth";
import {
  getCollegesRaw,
  getEnquiries,
  getStudents,
} from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

const STATUSES = [
  "New",
  "Contacted",
  "Counselling Scheduled",
  "In Progress",
  "Converted",
  "Closed",
];

export default async function AdminDashboardPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    redirect("/login");
  }

  const [students, enquiries, colleges] = await Promise.all([
    getStudents(),
    getEnquiries(),
    getCollegesRaw(),
  ]);

  const activeCount = enquiries.filter(
    (e) =>
      e.status === "Counselling Scheduled" || e.status === "In Progress"
  ).length;
  const convertedCount = enquiries.filter((e) => e.status === "Converted").length;

  const statusData = STATUSES.map((st) => ({
    name: st.replace("Counselling Scheduled", "Scheduled"),
    count: enquiries.filter((e) => e.status === st).length,
  }));

  const branchCounts = new Map<string, number>();
  for (const enq of enquiries) {
    const label = enq.preferred_branch || "Other";
    branchCounts.set(label, (branchCounts.get(label) || 0) + 1);
  }
  const branchData = Array.from(branchCounts.entries()).map(([name, value]) => ({
    name: name
      .replace("Computer Science Engineering", "CSE")
      .replace("Artificial Intelligence and Machine Learning", "AI & ML")
      .replace("Electronics and Communication Engineering", "ECE")
      .replace("Information Science Engineering", "ISE"),
    value,
  }));

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#18181b] sm:text-3xl">
            EduPath Bengaluru — Admin Analytics
          </h1>
          <p className="text-sm text-stone-600">
            Signed in as {session.profile.full_name}. Manage colleges, tuition
            fees, students, and admission enquiries.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/enquiries">
            Manage Enquiries <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <AdminNav />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-xs font-semibold uppercase">
                Registered Students
              </span>
              <Users className="h-4 w-4 text-[#be123c]" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-[#18181b]">
              {students.length}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-xs font-semibold uppercase">
                Total Enquiries
              </span>
              <ClipboardList className="h-4 w-4 text-[#be123c]" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-[#18181b]">
              {enquiries.length}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-xs font-semibold uppercase">
                Active Counselling
              </span>
              <ClipboardList className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-[#be123c]">
              {activeCount}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-xs font-semibold uppercase">
                Converted Admissions
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-emerald-700">
              {convertedCount}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-xs font-semibold uppercase">
                Listed Colleges
              </span>
              <Building2 className="h-4 w-4 text-[#be123c]" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-[#18181b]">
              {colleges.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <AdminAnalyticsCharts statusData={statusData} branchData={branchData} />

      {/* Recent Enquiries Preview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Latest Admission Enquiries</CardTitle>
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/enquiries">Open Enquiry Manager</Link>
          </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-600">
                <th className="px-4 py-3">Ref ID</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Pathway</th>
                <th className="px-4 py-3">Branch</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {enquiries.slice(0, 5).map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-[#be123c]">
                    {e.enquiry_code}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {e.student_name}{" "}
                    <span className="text-xs text-stone-500">
                      ({e.city}, {e.state})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">Direct Admission</td>
                  <td className="px-4 py-3 text-xs">{e.preferred_branch}</td>
                  <td className="px-4 py-3">
                    <Badge variant="default">{e.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
