"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Bookmark,
  Building2,
  GitCompare,
  MapPin,
} from "lucide-react";
import { useCompare } from "@/components/compare-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatLakhs } from "@/lib/utils";
import type { EnrichedCollege } from "@/types/database";

interface CollegeCardProps {
  college: EnrichedCollege;
  initialSaved?: boolean;
  canSave?: boolean;
  layout?: "grid" | "row";
}

export function CollegeCard({
  college,
  initialSaved = false,
  canSave = false,
  layout = "grid",
}: CollegeCardProps) {
  const { isCompared, toggleCompare } = useCompare();
  const [saved, setSaved] = useState(initialSaved);
  const [saving, setSaving] = useState(false);
  const [saveHint, setSaveHint] = useState<string | null>(null);

  const compared = isCompared(college.id);
  const mqMinFees = college.fees
    .map((f) => f.management_annual_fee_min)
    .filter((v): v is number => typeof v === "number");
  const mqMin = mqMinFees.length > 0 ? Math.min(...mqMinFees) : null;

  const handleSave = async () => {
    if (!canSave) {
      setSaveHint("Sign in to save");
      setTimeout(() => setSaveHint(null), 2500);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/student/saved-colleges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collegeId: college.id,
          mode: saved ? "remove" : "save",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSaved(Boolean(data.saved));
      }
    } finally {
      setSaving(false);
    }
  };

  const isRow = layout === "row";

  return (
    <Card
      className={`group flex overflow-hidden border-[#e4e4e7] hover:border-[#be123c]/60 transition-all duration-200 ${
        isRow ? "flex-col md:flex-row" : "flex-col"
      }`}
    >
      {/* Campus Photo */}
      <div
        className={`relative overflow-hidden bg-[#f4f4f5] ${
          isRow
            ? "h-52 w-full md:h-auto md:w-72 md:shrink-0"
            : "h-48 w-full"
        }`}
      >
        <img
          src={college.campus_images[0] || "/images/colleges/campus-tech.jpg"}
          alt={`${college.name} campus`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

        {college.data_status === "verified" && (
          <div className="absolute top-3 left-3">
            <Badge variant="success" className="shadow-sm">
              Verified
            </Badge>
          </div>
        )}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          title={canSave ? "Save college to dashboard" : "Sign in to save"}
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#18181b] shadow transition hover:bg-white cursor-pointer"
        >
          <Bookmark
            className={`h-4 w-4 ${
              saved ? "fill-[#be123c] text-[#be123c]" : "text-stone-600"
            }`}
          />
        </button>

        {saveHint && (
          <div className="absolute top-12 right-3 rounded-md bg-[#18181b] px-2.5 py-1 text-[11px] font-medium text-white shadow">
            {saveHint}
          </div>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
          <span className="flex items-center gap-1 text-xs font-medium">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {college.area}, Bengaluru
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-base font-bold text-[#18181b]">
          {college.name}
        </h3>

        <div className="mt-2 space-y-1 text-xs text-stone-600">
          <div className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#be123c]" />
            <span className="truncate">{college.affiliation}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 shrink-0 text-[#059669]" />
            <span className="truncate">{college.accreditation}</span>
          </div>
        </div>

        {/* Courses */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {college.branches.slice(0, 5).map((branch) => (
            <span
              key={branch.id}
              className="rounded-md border border-[#e4e4e7] bg-[#fafafa] px-2 py-0.5 text-[11px] font-semibold text-[#18181b]"
            >
              {branch.code}
            </span>
          ))}
          {college.branches.length > 5 && (
            <span className="rounded-md bg-[#f4f4f5] px-2 py-0.5 text-[11px] font-semibold text-[#be123c]">
              +{college.branches.length - 5}
            </span>
          )}
        </div>

        {/* Placement & Fee Metrics */}
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#f4f4f5] pt-3.5 text-xs">
          <div>
            <span className="text-[11px] text-stone-500">Avg CTC</span>
            <p className="mt-0.5 font-bold text-[#18181b]">
              {college.placement_avg_lpa
                ? `₹${college.placement_avg_lpa} LPA`
                : "N/A"}
              {college.placement_rate_pct
                ? ` · ${college.placement_rate_pct}%`
                : ""}
            </p>
          </div>
          <div>
            <span className="text-[11px] text-stone-500">Annual Fee / Yr</span>
            <p className="mt-0.5 font-bold text-[#18181b]">
              {mqMin ? `${formatLakhs(mqMin)}+ / yr` : "On Request"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div
          className={`mt-5 flex items-center gap-2 ${
            isRow ? "md:max-w-xs" : ""
          }`}
        >
          <Button asChild variant="navy" className="flex-1" size="sm">
            <Link href={`/colleges/${college.slug}`}>
              View Details
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            type="button"
            variant={compared ? "default" : "outline"}
            size="sm"
            onClick={() =>
              toggleCompare({
                id: college.id,
                slug: college.slug,
                shortName: college.short_name,
                name: college.name,
              })
            }
          >
            <GitCompare className="h-3.5 w-3.5" />
            {compared ? "Added" : "Compare"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
