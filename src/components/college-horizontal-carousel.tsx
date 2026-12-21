"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CollegeCard } from "@/components/college-card";
import { Button } from "@/components/ui/button";
import type { EnrichedCollege } from "@/types/database";

interface CollegeHorizontalCarouselProps {
  colleges: EnrichedCollege[];
  savedIds: string[];
  canSave: boolean;
}

export function CollegeHorizontalCarousel({
  colleges,
  savedIds,
  canSave,
}: CollegeHorizontalCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const programmaticTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isProgrammaticRef = useRef(false);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const safeIndex = Math.min(activeIndex, Math.max(0, colleges.length - 1));
  const progressPct =
    colleges.length > 0 ? ((safeIndex + 1) / colleges.length) * 100 : 0;

  useEffect(() => {
    return () => {
      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
    };
  }, []);

  const scrollToCollege = (index: number) => {
    const clamped = Math.max(0, Math.min(colleges.length - 1, index));
    setActiveIndex(clamped);
    const container = listRef.current;
    const target = itemRefs.current[clamped];
    if (container && target) {
      isProgrammaticRef.current = true;
      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
      programmaticTimerRef.current = setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 450);

      const left =
        container.scrollLeft +
        (target.getBoundingClientRect().left -
          container.getBoundingClientRect().left);
      container.scrollTo({
        left,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    if (isProgrammaticRef.current) return;
    const container = listRef.current;
    if (!container) return;
    const containerLeft = container.getBoundingClientRect().left;
    let closestIdx = 0;
    let minDist = Infinity;
    itemRefs.current.forEach((el, idx) => {
      if (!el || idx >= colleges.length) return;
      const dist = Math.abs(el.getBoundingClientRect().left - containerLeft);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setActiveIndex(closestIdx);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollToCollege(safeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollToCollege(safeIndex - 1);
    }
  };

  return (
    <div className="space-y-4" onKeyDown={handleKeyDown}>
      <div className="overflow-hidden rounded-xl border border-[#e4e4e7] bg-white shadow-sm">
        <div className="flex items-center justify-between px-4 py-2.5">
          <span className="text-xs font-semibold text-stone-600">
            College <strong className="text-[#18181b]">{safeIndex + 1}</strong>{" "}
            of {colleges.length}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={safeIndex <= 0}
              onClick={() => scrollToCollege(safeIndex - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={safeIndex >= colleges.length - 1}
              onClick={() => scrollToCollege(safeIndex + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="h-1 w-full bg-[#f4f4f5]">
          <div
            className="h-full bg-[#be123c] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div
        ref={listRef}
        onScroll={handleScroll}
        tabIndex={0}
        aria-label="Colleges horizontal list"
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 focus:outline-none"
      >
        {colleges.map((college, idx) => (
          <div
            key={college.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            className="w-[86vw] sm:w-[390px] lg:w-[410px] shrink-0 snap-start snap-always"
          >
            <CollegeCard
              college={college}
              initialSaved={savedSet.has(college.id)}
              canSave={canSave}
              layout="grid"
            />
          </div>
        ))}
        {colleges.length > 1 && (
          <div
            aria-hidden="true"
            className="hidden sm:block sm:w-[calc(100%-410px)] lg:w-[calc(100%-430px)] shrink-0"
          />
        )}
      </div>
    </div>
  );
}
