"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HeroSearch() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/colleges?${new URLSearchParams({ search: trimmed }).toString()}`);
    } else {
      router.push("/colleges");
    }
  };

  return (
    <form
      onSubmit={handleSearch}
      className="rounded-xl border border-[#d4d4d8] bg-white p-3.5 shadow-sm sm:p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            id="hero-search"
            type="text"
            aria-label="Search colleges"
            placeholder="Search colleges by name, short code (RVCE, BMSCE, DSCE), area, or branch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <Button type="submit" size="lg" className="sm:w-auto">
          <Search className="h-4 w-4" />
          Search Colleges
        </Button>
      </div>
    </form>
  );
}
