import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminCollegesClient } from "@/components/admin-colleges-client";
import { AdminNav } from "@/components/admin-nav";
import { getCurrentSession } from "@/lib/auth";
import { getBranches, getEnrichedColleges } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Admin — College & Fee Management",
};

export default async function AdminCollegesPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    redirect("/login");
  }

  const [colleges, branches] = await Promise.all([
    getEnrichedColleges(),
    getBranches(),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#18181b] sm:text-3xl">
          College, Course &amp; Fee Management
        </h1>
      </div>

      <AdminNav />
      <AdminCollegesClient initialColleges={colleges} branches={branches} />
    </div>
  );
}
