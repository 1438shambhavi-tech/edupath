import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CalendarClock, MessageSquare } from "lucide-react";
import { EnquiryForm } from "@/components/enquiry-form";
import { StudentNav } from "@/components/student-nav";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentSession } from "@/lib/auth";
import {
  getBranches,
  getCollegesRaw,
  getEnquiries,
  getFollowups,
} from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "My Enquiries & Counselling Requests",
};

const STATUS_BADGE: Record<string, "default" | "warning" | "success" | "secondary"> = {
  New: "default",
  Contacted: "warning",
  "Counselling Scheduled": "success",
  "In Progress": "default",
  Converted: "success",
  Closed: "secondary",
};

export default async function StudentMyEnquiriesPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }

  const [enquiries, followups, colleges, branches] = await Promise.all([
    getEnquiries(session.userId),
    getFollowups(),
    getCollegesRaw(),
    getBranches(),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#18181b] sm:text-3xl">
          My Admission Enquiries &amp; Counselling Requests
        </h1>
        <p className="text-sm text-stone-600">
          Track real-time status updates, counsellor notes, or submit a new
          counselling request below.
        </p>
      </div>

      <StudentNav />

      <div className="space-y-4">
        {enquiries.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-stone-500">
              You have not submitted any admission enquiries yet. Use the form
              below to request personalized counselling.
            </CardContent>
          </Card>
        ) : (
          enquiries.map((enq) => {
            const notes = followups.filter((f) => f.enquiry_id === enq.id);
            return (
              <Card key={enq.id}>
                <CardHeader className="border-b border-stone-100 bg-stone-50/60 rounded-t-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-sm font-extrabold text-[#be123c]">
                        {enq.enquiry_code}
                      </span>
                      <CardTitle className="mt-0.5 text-base">
                        {enq.preferred_branch}
                      </CardTitle>
                    </div>
                    <Badge variant={STATUS_BADGE[enq.status] || "default"}>
                      {enq.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-5 space-y-3 text-sm">
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-stone-600">
                    <span>
                      <strong>Preferred College:</strong>{" "}
                      {enq.preferred_college_name || "Open to Suggestions"}
                    </span>
                    <span>
                      <strong>Submitted:</strong>{" "}
                      {new Date(enq.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  {enq.message && (
                    <p className="rounded-xl bg-stone-50 p-3 text-xs text-stone-700">
                      <strong>Your Note:</strong> {enq.message}
                    </p>
                  )}

                  {notes.length > 0 && (
                    <div className="space-y-2 border-t border-stone-100 pt-3">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-[#18181b]">
                        <MessageSquare className="h-3.5 w-3.5 text-[#be123c]" />
                        Counsellor Follow-Up Updates
                      </p>
                      {notes.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl border border-[#e4e4e7] bg-[#fff1f2]/55 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between text-stone-500 mb-1">
                            <span className="font-semibold text-[#18181b]">
                              {n.author_name}
                            </span>
                            <span className="flex items-center gap-1">
                              <CalendarClock className="h-3 w-3" />
                              {new Date(n.created_at).toLocaleDateString(
                                "en-IN"
                              )}
                            </span>
                          </div>
                          <p className="text-stone-700">{n.note}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <div id="new-request">
        <EnquiryForm
          colleges={colleges}
          branches={branches}
          defaultAdmissionType="Management Quota"
          heading="Submit a New Counselling Request"
        />
      </div>
    </div>
  );
}
