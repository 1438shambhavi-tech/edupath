"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SiteContent, Testimonial } from "@/types/database";

export function AdminContentClient({
  initialTestimonials,
  initialContent,
}: {
  initialTestimonials: Testimonial[];
  initialContent: SiteContent[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Testimonials state
  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [tName, setTName] = useState("");
  const [tCollege, setTCollege] = useState("");
  const [tBranch, setTBranch] = useState("Computer Science Engineering");
  const [tQuote, setTQuote] = useState("");
  const [tIsDemo, setTIsDemo] = useState(true);

  // Banner CMS state
  const hero = initialContent.find((s) => s.key === "hero_banner");
  const [heroTitle, setHeroTitle] = useState(
    hero?.title || "Find Your Dream Engineering College in Bengaluru"
  );
  const [heroSubtitle, setHeroSubtitle] = useState(hero?.subtitle || "");

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "testimonial",
          student_name: tName,
          college_name: tCollege,
          branch_name: tBranch,
          admission_pathway: "Management Quota",
          quote: tQuote,
          is_demo: tIsDemo,
        }),
      });
      const data = await res.json();
      if (res.ok && data.testimonial) {
        setTestimonials((prev) => [data.testimonial, ...prev]);
        setTName("");
        setTCollege("");
        setTQuote("");
        setNotice("Testimonial added.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "site_content",
          key: "hero_banner",
          title: heroTitle,
          subtitle: heroSubtitle,
        }),
      });
      if (res.ok) {
        setNotice("Homepage hero banner content updated.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      {notice && <Alert variant="success">{notice}</Alert>}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Homepage Banner & Content CMS */}
        <Card>
          <CardHeader>
            <CardTitle>Manage Homepage Hero Banner &amp; Content</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveHero} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Hero Main Heading</Label>
                <Input
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Hero Subtitle</Label>
                <Textarea
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={busy}>
                <Save className="h-4 w-4" />
                Update Homepage Content
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Testimonials Manager */}
        <Card>
          <CardHeader>
            <CardTitle>Manage Testimonials ({testimonials.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={handleAddTestimonial} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  required
                  placeholder="Student Name"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                />
                <Input
                  required
                  placeholder="College Name"
                  value={tCollege}
                  onChange={(e) => setTCollege(e.target.value)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  required
                  placeholder="Branch"
                  value={tBranch}
                  onChange={(e) => setTBranch(e.target.value)}
                />
                <label className="flex items-center gap-2 text-xs text-stone-700">
                  <input
                    type="checkbox"
                    checked={tIsDemo}
                    onChange={(e) => setTIsDemo(e.target.checked)}
                  />
                  Mark as Demonstration Content
                </label>
              </div>
              <Textarea
                required
                placeholder="Student quote..."
                value={tQuote}
                onChange={(e) => setTQuote(e.target.value)}
              />
              <Button type="submit" size="sm" disabled={busy}>
                <Plus className="h-4 w-4" />
                Add Testimonial
              </Button>
            </form>

            <div className="space-y-2 border-t border-stone-100 pt-4 max-h-64 overflow-y-auto">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-stone-200 bg-stone-50/60 p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#18181b]">
                      {t.student_name} · {t.college_name}
                    </span>
                    <Badge variant={t.is_demo ? "warning" : "success"}>
                      {t.is_demo ? "Demo" : "Verified"}
                    </Badge>
                  </div>
                  <p className="text-stone-600">{t.quote}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
