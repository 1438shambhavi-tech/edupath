import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminContentClient } from "@/components/admin-content-client";
import { AdminNav } from "@/components/admin-nav";
import { getCurrentSession } from "@/lib/auth";
import { getSiteContent, getTestimonials } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Admin — Testimonials & Content Management",
};

export default async function AdminContentPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    redirect("/login");
  }

  const [testimonials, siteContent] = await Promise.all([
    getTestimonials(true),
    getSiteContent(),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#18181b] sm:text-3xl">
          Testimonials &amp; Homepage Content
        </h1>
      </div>

      <AdminNav />
      <AdminContentClient
        initialTestimonials={testimonials}
        initialContent={siteContent}
      />
    </div>
  );
}
