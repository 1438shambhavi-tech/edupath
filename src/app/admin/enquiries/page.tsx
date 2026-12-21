import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminEnquiriesClient } from "@/components/admin-enquiries-client";
import { AdminNav } from "@/components/admin-nav";
import { getCurrentSession } from "@/lib/auth";
import {
  getCounsellors,
  getEnquiries,
  getFollowups,
} from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Admin — Admission Enquiry Management",
};

export default async function AdminEnquiriesPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    redirect("/login");
  }

  const [enquiries, counsellors, followups] = await Promise.all([
    getEnquiries(),
    getCounsellors(),
    getFollowups(),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#18181b] sm:text-3xl">
          Admission Enquiries &amp; Counsellor Assignment
        </h1>
      </div>

      <AdminNav />
      <AdminEnquiriesClient
        initialEnquiries={enquiries}
        counsellors={counsellors}
        initialFollowups={followups}
      />
    </div>
  );
}
