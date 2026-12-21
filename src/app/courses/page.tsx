import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Building2,
  Cog,
  Cpu,
  Database,
  Laptop,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getBranches, getEnrichedColleges } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Engineering Courses & B.E. / B.Tech Branches in Bengaluru",
  description:
    "Explore Computer Science, Information Science, AI & ML, Data Science, ECE, EEE, Mechanical, and Civil Engineering courses offered by Bengaluru colleges.",
};

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Laptop,
  Database,
  BrainCircuit,
  Cpu,
  Zap,
  Cog,
  Building2,
  BarChart3,
};

export default async function CoursesPage() {
  const [branches, colleges] = await Promise.all([
    getBranches(),
    getEnrichedColleges(),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#18181b] sm:text-4xl">
          Engineering Courses &amp; Branches in Bengaluru
        </h1>
        <p className="max-w-3xl text-sm text-stone-600 sm:text-base">
          Compare core and emerging 4-year undergraduate engineering branches,
          typical career paths, and Bengaluru campuses offering each program.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {branches.map((branch) => {
          const Icon = ICONS[branch.icon_name] ?? Cpu;
          const offering = colleges.filter((c) =>
            c.branches.some((b) => b.id === branch.id)
          );
          return (
            <Card key={branch.id} className="flex flex-col justify-between">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f4f4f5] text-[#be123c]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <Badge variant="navy" className="mb-1">
                        {branch.code} · {branch.duration_years} Years
                      </Badge>
                      <h2 className="text-lg font-bold text-[#18181b]">
                        {branch.name}
                      </h2>
                    </div>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-stone-600">
                  {branch.short_description}
                </p>

                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Career Pathways
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {branch.career_prospects.map((role) => (
                      <span
                        key={role}
                        className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
                  <span className="text-xs font-medium text-stone-600">
                    Offered at{" "}
                    <strong className="text-[#18181b]">{offering.length}</strong>{" "}
                    listed Bengaluru colleges
                  </span>
                  <div className="flex gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href="/admissions#enquiry-form">
                        Enquire
                      </Link>
                    </Button>
                    <Button asChild size="sm">
                      <Link href={`/colleges?branch=${branch.code}`}>
                        View Colleges <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
