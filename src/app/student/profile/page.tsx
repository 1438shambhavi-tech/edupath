import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StudentNav } from "@/components/student-nav";
import { StudentProfileForm } from "@/components/student-profile-form";
import { getCurrentSession } from "@/lib/auth";
import { getBranches } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Edit Student Academic Profile",
};

export default async function StudentProfilePage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }
  const branches = await getBranches();

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#18181b] sm:text-3xl">
          Academic &amp; Personal Profile
        </h1>
        <p className="text-sm text-stone-600">
          Keep your 12th/2nd PUC marks and branch preference updated for
          accurate counselling guidance.
        </p>
      </div>

      <StudentNav />
      <StudentProfileForm profile={session.profile} branches={branches} />
    </div>
  );
}
