import type { Metadata } from "next";
import { CollegesDirectoryClient } from "@/components/colleges-directory-client";
import { getCurrentSession } from "@/lib/auth";
import { getEnrichedColleges, getSavedColleges } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Bengaluru Engineering College Directory",
  description:
    "Search Bengaluru engineering colleges by name, location, or engineering branch and compare up to 4 institutions side by side.",
};

export default async function CollegesPage({
  searchParams,
}: {
  searchParams: Promise<{
    branch?: string;
    search?: string;
  }>;
}) {
  const params = await searchParams;
  const [colleges, session] = await Promise.all([
    getEnrichedColleges(),
    getCurrentSession(),
  ]);

  const savedIds = session
    ? (await getSavedColleges(session.userId)).map((s) => s.college_id)
    : [];

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12">
      <div className="mb-8 space-y-3">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#18181b] sm:text-4xl">
          Explore Engineering Colleges in Bengaluru
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-stone-600 sm:text-base">
          Search Bengaluru engineering institutions by name, area, or branch.
          Select up to 4 colleges to compare side by side.
        </p>
      </div>

      <CollegesDirectoryClient
        colleges={colleges}
        savedIds={savedIds}
        canSave={Boolean(session)}
        initialBranch={params.branch || "all"}
        initialSearch={params.search || ""}
      />
    </div>
  );
}
