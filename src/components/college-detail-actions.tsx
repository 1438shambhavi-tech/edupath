"use client";

import React, { useState } from "react";
import { Bookmark, Check, GitCompare, Star } from "lucide-react";
import { useCompare } from "@/components/compare-provider";
import { Button } from "@/components/ui/button";

interface DetailActionsProps {
  collegeId: string;
  slug: string;
  shortName: string;
  name: string;
  canSave: boolean;
  initialSaved: boolean;
  initialShortlisted: boolean;
}

export function CollegeDetailActions({
  collegeId,
  slug,
  shortName,
  name,
  canSave,
  initialSaved,
  initialShortlisted,
}: DetailActionsProps) {
  const { isCompared, toggleCompare } = useCompare();
  const [saved, setSaved] = useState(initialSaved);
  const [shortlisted, setShortlisted] = useState(initialShortlisted);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const compared = isCompared(collegeId);

  const handleAction = async (mode: "save" | "shortlist" | "remove") => {
    if (!canSave) {
      setNotice("Please login as a student to save or shortlist colleges.");
      setTimeout(() => setNotice(null), 3000);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/student/saved-colleges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collegeId, mode }),
      });
      if (res.ok) {
        const data = await res.json();
        setSaved(Boolean(data.saved));
        setShortlisted(Boolean(data.shortlisted));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          variant={saved ? "navy" : "outline"}
          disabled={loading}
          onClick={() => handleAction(saved ? "remove" : "save")}
        >
          {saved ? (
            <Check className="h-4 w-4" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
          {saved ? "Saved" : "Save College"}
        </Button>

        <Button
          type="button"
          variant={shortlisted ? "default" : "outline"}
          disabled={loading}
          onClick={() => handleAction("shortlist")}
        >
          <Star
            className={`h-4 w-4 ${shortlisted ? "fill-white" : ""}`}
          />
          {shortlisted ? "Shortlisted" : "Shortlist"}
        </Button>

        <Button
          type="button"
          variant={compared ? "navy" : "outline"}
          onClick={() =>
            toggleCompare({ id: collegeId, slug, shortName, name })
          }
        >
          <GitCompare className="h-4 w-4" />
          {compared ? "In Comparison" : "Add to Compare"}
        </Button>
      </div>
      {notice && (
        <p className="text-xs font-medium text-amber-200 bg-amber-900/50 rounded-lg px-3 py-1.5 inline-block">
          {notice}
        </p>
      )}
    </div>
  );
}
