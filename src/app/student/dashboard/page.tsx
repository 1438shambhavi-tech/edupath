import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Award,
  BookmarkCheck,
  Building2,
  ClipboardList,
  GraduationCap,
  Pencil,
} from "lucide-react";
import { StudentNav } from "@/components/student-nav";
import { StudentSavedList } from "@/components/student-saved-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentSession } from "@/lib/auth";
import {
  getEnquiries,
  getEnrichedColleges,
  getSavedColleges,
} from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Student Dashboard",
};

export default async function StudentDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }

  const [savedRecords, allColleges, enquiries] = await Promise.all([
    getSavedColleges(session.userId),
    getEnrichedColleges(),
    getEnquiries(session.userId),
  ]);

  const collegeMap = new Map(allColleges.map((c) => [c.id, c]));
  const savedItems = savedRecords
    .map((record) => {
      const college = collegeMap.get(record.college_id);
      return college ? { record, college } : null;
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const shortlistedCount = savedItems.filter(
    (s) => s.record.is_shortlisted
  ).length;

  const p = session.profile;
  const pcmScores = [p.physics_marks, p.chemistry_marks, p.math_marks].filter(
    (m): m is number => typeof m === "number"
  );
  const pcmAvg =
    pcmScores.length === 3
      ? ((pcmScores[0] + pcmScores[1] + pcmScores[2]) / 3).toFixed(1)
      : null;

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#18181b] sm:text-3xl">
            Welcome, {p.full_name}
          </h1>
          <p className="text-sm text-stone-600">
            Manage your academic profile, saved Bengaluru colleges, and
            admission enquiries.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/colleges">
              <Building2 className="h-4 w-4" />
              Browse Colleges
            </Link>
          </Button>
          <Button asChild>
            <Link href="/student/my-enquiries#new-request">
              Request Counselling
            </Link>
          </Button>
        </div>
      </div>

      <StudentNav />

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f4f4f5] text-[#be123c]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-stone-500">Admission Focus</p>
              <p className="text-lg font-extrabold text-[#18181b]">
                Direct B.E. / B.Tech
              </p>
              <p className="text-xs font-medium text-[#be123c] truncate">
                {p.preferred_branch || "Branch not set"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-stone-500">12th / 2nd PUC PCM Avg</p>
              <p className="text-lg font-extrabold text-[#18181b]">
                {pcmAvg ? `${pcmAvg}%` : "Update Marks"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <BookmarkCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-stone-500">Saved / Shortlisted</p>
              <p className="text-lg font-extrabold text-[#18181b]">
                {savedItems.length} saved · {shortlistedCount} shortlisted
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone-100 text-[#18181b]">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-stone-500">Active Enquiries</p>
              <p className="text-lg font-extrabold text-[#18181b]">
                {enquiries.length} submitted
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Saved & Shortlisted */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Saved &amp; Shortlisted Colleges</CardTitle>
            <Button asChild size="sm" variant="outline">
              <Link href="/colleges">Add More</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <StudentSavedList initialItems={savedItems} />
          </CardContent>
        </Card>

        {/* Personal Profile Snapshot + Recent Enquiries */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Profile Summary</CardTitle>
              <Button asChild size="sm" variant="ghost">
                <Link href="/student/profile">
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Email</span>
                <span className="font-medium">{p.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Location</span>
                <span className="font-medium">
                  {p.city || "—"}, {p.state || "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Board</span>
                <span className="font-medium">{p.board_12th || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Preferred Branch</span>
                <span className="font-medium text-right">
                  {p.preferred_branch || "—"}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Enquiries</CardTitle>
              <Button asChild size="sm" variant="ghost">
                <Link href="/student/my-enquiries">View All</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {enquiries.length === 0 ? (
                <p className="text-xs text-stone-500">
                  No enquiries submitted yet.
                </p>
              ) : (
                enquiries.slice(0, 3).map((e) => (
                  <div
                    key={e.id}
                    className="rounded-xl border border-stone-200 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#18181b]">
                        {e.enquiry_code}
                      </span>
                      <Badge variant="default">{e.status}</Badge>
                    </div>
                    <p className="font-medium text-stone-700">
                      {e.preferred_branch}
                    </p>
                    <p className="text-stone-500">
                      {e.preferred_college_name || "General Counselling"}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
