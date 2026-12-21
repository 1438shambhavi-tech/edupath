"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight, LayoutGrid, RotateCcw, Search } from "lucide-react";
import { CollegeCard } from "@/components/college-card";
import { CollegeHorizontalCarousel } from "@/components/college-horizontal-carousel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { EnrichedCollege } from "@/types/database";

interface DirectoryClientProps {
  colleges: EnrichedCollege[];
  savedIds: string[];
  canSave: boolean;
  initialBranch?: string;
  initialSearch?: string;
}

export function CollegesDirectoryClient({
  colleges,
  savedIds,
  canSave,
  initialBranch = "all",
  initialSearch = "",
}: DirectoryClientProps) {
  const [search, setSearch] = useState(
    initialSearch || (initialBranch !== "all" ? initialBranch : "")
  );
  const [viewMode, setViewMode] = useState<"horizontal" | "grid">("horizontal");
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return colleges;
    return colleges.filter(
      (col) =>
        col.name.toLowerCase().includes(q) ||
        col.short_name.toLowerCase().includes(q) ||
        col.area.toLowerCase().includes(q) ||
        col.affiliation.toLowerCase().includes(q) ||
        col.accreditation.toLowerCase().includes(q) ||
        col.branches.some(
          (b) =>
            b.name.toLowerCase().includes(q) || b.code.toLowerCase().includes(q)
        )
    );
  }, [colleges, search]);

  return (
    <div className="space-y-6">
      {/* Search Colleges Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            aria-label="Search colleges"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by college name, short code (RVCE, BMSCE, DSCE), area, or branch..."
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          {search && (
            <Button type="button" variant="ghost" onClick={() => setSearch("")}>
              <RotateCcw className="h-4 w-4" />
              Clear
            </Button>
          )}
          <div className="inline-flex rounded-lg border border-[#d4d4d8] bg-[#fafafa] p-1">
            <button
              type="button"
              onClick={() => setViewMode("horizontal")}
              aria-label="Left to right scroll view"
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                viewMode === "horizontal"
                  ? "bg-[#18181b] text-white"
                  : "text-stone-600 hover:text-[#18181b]"
              }`}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Left–Right Scroll
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#18181b] text-white"
                  : "text-stone-600 hover:text-[#18181b]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              All Grid
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-medium text-stone-600 sm:text-sm">
        <span>
          Showing <strong className="text-[#18181b]">{filtered.length}</strong>{" "}
          of <strong className="text-[#18181b]">{colleges.length}</strong>{" "}
          Bengaluru engineering colleges
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="text-lg font-bold text-[#18181b]">
            No matching Bengaluru engineering colleges found
          </p>
          <p className="mt-1 text-sm text-stone-600">
            Try searching with another college name, Bengaluru area, or branch
            code.
          </p>
          <Button onClick={() => setSearch("")} className="mt-4">
            Show All Colleges
          </Button>
        </div>
      ) : viewMode === "horizontal" ? (
        <CollegeHorizontalCarousel
          colleges={filtered}
          savedIds={savedIds}
          canSave={canSave}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((college) => (
            <CollegeCard
              key={college.id}
              college={college}
              initialSaved={savedSet.has(college.id)}
              canSave={canSave}
              layout="grid"
            />
          ))}
        </div>
      )}
    </div>
  );
}
