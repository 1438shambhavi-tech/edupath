"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { EnrichedCollege, SavedCollege } from "@/types/database";

interface SavedItem {
  record: SavedCollege;
  college: EnrichedCollege;
}

export function StudentSavedList({ initialItems }: { initialItems: SavedItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);

  const toggleShortlist = async (collegeId: string) => {
    setBusyId(collegeId);
    try {
      const res = await fetch("/api/student/saved-colleges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collegeId, mode: "shortlist" }),
      });
      if (res.ok) {
        const data = await res.json();
        setItems((prev) =>
          prev.map((i) =>
            i.college.id === collegeId
              ? {
                  ...i,
                  record: { ...i.record, is_shortlisted: Boolean(data.shortlisted) },
                }
              : i
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const removeSaved = async (collegeId: string) => {
    setBusyId(collegeId);
    try {
      const res = await fetch("/api/student/saved-colleges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collegeId, mode: "remove" }),
      });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.college.id !== collegeId));
      }
    } finally {
      setBusyId(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-stone-300 p-8 text-center">
        <p className="font-semibold text-[#18181b]">
          No saved or shortlisted colleges yet
        </p>
        <p className="mt-1 text-xs text-stone-500">
          Browse the Bengaluru college directory and click the bookmark icon to
          save colleges here.
        </p>
        <Button asChild size="sm" className="mt-4">
          <Link href="/colleges">Browse Colleges</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map(({ record, college }) => (
        <div
          key={college.id}
          className="flex flex-col justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/60 p-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/colleges/${college.slug}`}
                className="text-sm font-bold text-[#18181b] hover:text-[#be123c] hover:underline"
              >
                {college.name}
              </Link>
              {record.is_shortlisted && (
                <Badge variant="success">Shortlisted</Badge>
              )}
            </div>
            <p className="mt-0.5 text-xs text-stone-600">
              {college.area}, Bengaluru · {college.affiliation}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={record.is_shortlisted ? "default" : "outline"}
              disabled={busyId === college.id}
              onClick={() => toggleShortlist(college.id)}
            >
              <Star
                className={`h-3.5 w-3.5 ${
                  record.is_shortlisted ? "fill-white" : ""
                }`}
              />
              {record.is_shortlisted ? "Shortlisted" : "Shortlist"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={busyId === college.id}
              onClick={() => removeSaved(college.id)}
              aria-label={`Remove ${college.short_name}`}
            >
              <Trash2 className="h-4 w-4 text-red-600" />
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href={`/colleges/${college.slug}`}>
                View <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
