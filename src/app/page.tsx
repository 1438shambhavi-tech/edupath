import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CollegeHorizontalCarousel } from "@/components/college-horizontal-carousel";
import { HeroSearch } from "@/components/hero-search";
import { Button } from "@/components/ui/button";
import { getCurrentSession } from "@/lib/auth";
import {
  getBranches,
  getEnrichedColleges,
  getSavedColleges,
  getSiteContent,
} from "@/lib/data/repository";

const ADMISSION_STEPS = [
  {
    step: "1",
    title: "Register on the website",
    desc: "Set up a student account in under a minute to shortlist colleges and keep track of your notes.",
  },
  {
    step: "2",
    title: "Enter academic details",
    desc: "Add your 2nd PUC or Class 12 PCM scores along with your board and branch preference.",
  },
  {
    step: "3",
    title: "Review admission options",
    desc: "Explore eligible Bengaluru colleges offering B.E./B.Tech seats across top engineering branches.",
  },
  {
    step: "4",
    title: "Explore suitable colleges",
    desc: "Compare Bengaluru campuses by branch intake, accreditation, hostel life, and approximate fees.",
  },
  {
    step: "5",
    title: "Submit an admission enquiry",
    desc: "Send your verified enquiry with explicit consent and receive an individual tracking reference ID.",
  },
  {
    step: "6",
    title: "Receive counselling assistance",
    desc: "Speak directly with a Bengaluru counsellor for document checklists and campus timelines.",
  },
];

const WHY_CHOOSE_US = [
  {
    title: "Honest college comparison",
    desc: "Place up to four Bengaluru colleges next to each other across fees, accreditation, and hostel options.",
  },
  {
    title: "Eligibility & document readiness",
    desc: "Clear PCM aggregate checks and migration/document checklists for CBSE, ISC, and State Board students.",
  },
  {
    title: "Guided admission assistance",
    desc: "Clear eligibility checks and direct enquiry routing—without exaggerated or guaranteed-seat claims.",
  },
  {
    title: "Transparent fee information",
    desc: "See indicative annual tuition ranges and hostel fees upfront by branch.",
  },
  {
    title: "Personalized counselling",
    desc: "Dedicated enquiry tracking and follow-up notes tailored to your PCM score and branch preference.",
  },
  {
    title: "Support for students across India",
    desc: "Designed for CBSE, ISC, and State Board students moving to Bengaluru from outside Karnataka.",
  },
];

export default async function HomePage() {
  const [branches, featuredColleges, siteContent, session] =
    await Promise.all([
      getBranches(),
      getEnrichedColleges({ featuredOnly: true }),
      getSiteContent(),
      getCurrentSession(),
    ]);

  const savedIds = session
    ? (await getSavedColleges(session.userId)).map((s) => s.college_id)
    : [];

  const heroContent = siteContent.find((s) => s.key === "hero_banner");

  return (
    <div className="flex flex-col">
      {/* EDITORIAL HERO SECTION */}
      <section className="border-b border-[#e4e4e7] bg-[#fafafa]">
        <div className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <h1 className="font-display text-4xl font-bold tracking-tight text-[#18181b] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
                {heroContent?.title ||
                  "Find Your Dream Engineering College in Bengaluru"}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
                {heroContent?.subtitle ||
                  "Your complete guide to engineering admissions in Bengaluru. Explore colleges, compare courses and take the next step towards your engineering career."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg">
                  <Link href="/admissions">
                    Explore Admissions
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/colleges">Browse Bengaluru Colleges</Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-stone-600 sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#059669]" />
                  VTU &amp; Autonomous Campuses
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#059669]" />
                  2nd PUC &amp; Class 12 Eligible
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#059669]" />
                  Transparent Guidance
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#d4d4d8] bg-white p-2.5 shadow-sm">
                <img
                  src="/images/hero-campus.jpg"
                  alt="Students walking across a modern engineering campus in Bengaluru"
                  className="h-64 w-full rounded-xl object-cover sm:h-80"
                />
              </div>
            </div>
          </div>

          {/* Search Component */}
          <div className="mt-10">
            <HeroSearch />
          </div>
        </div>
      </section>

      {/* FEATURED ENGINEERING COLLEGES */}
      <section className="border-b border-[#e4e4e7] bg-[#fff1f2]/65 py-16">
        <div className="mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#18181b] sm:text-3xl">
                Featured Engineering Colleges
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-stone-600">
                Explore leading Bengaluru engineering campuses—locations,
                accreditations, branches, and indicative annual fee ranges.
              </p>
            </div>
            <Button asChild variant="navy">
              <Link href="/colleges">
                Browse All Colleges
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8">
            <CollegeHorizontalCarousel
              colleges={featuredColleges.slice(0, 6)}
              savedIds={savedIds}
              canSave={Boolean(session)}
            />
          </div>
        </div>
      </section>

      {/* POPULAR ENGINEERING BRANCHES — CLEAN ARCHITECTURAL INDEX */}
      <section className="border-b border-[#e4e4e7] py-16">
        <div className="mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#18181b] sm:text-3xl">
                Popular Engineering Branches
              </h2>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#be123c] hover:underline"
            >
              View all courses &amp; career paths
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid overflow-hidden rounded-xl border border-[#e4e4e7] bg-white sm:grid-cols-2 lg:grid-cols-4">
            {branches.map((branch) => (
              <Link
                key={branch.id}
                href={`/colleges?branch=${branch.code}`}
                className="group flex flex-col justify-between border-b border-r border-[#f4f4f5] p-5 transition-colors hover:bg-[#fafafa]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#be123c]">
                      {branch.code}
                    </span>
                    <ArrowRight className="h-4 w-4 text-stone-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#be123c]" />
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-[#18181b]">
                    {branch.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600">
                    {branch.short_description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ADMISSION PROCESS — CLEAN TIMELINE */}
      <section className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#be123c]">
              How It Works
            </p>
            <h2 className="font-display text-2xl font-bold text-[#18181b] sm:text-3xl">
              Six Clear Steps to Your Bengaluru Seat
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              Whether you are applying after 2nd PUC in Karnataka or Class 12
              from another state, our engineering admission process stays
              organized from start to finish.
            </p>
            <div className="pt-2">
              <Button asChild variant="outline">
                <Link href="/register">Create Student Account</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {ADMISSION_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="border-t border-[#d4d4d8] pt-4"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-xl font-bold text-[#be123c]">
                      0{item.step}
                    </span>
                    <h3 className="text-base font-bold text-[#18181b]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 pl-8 text-sm leading-relaxed text-stone-600">
                    {item.desc}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US — WARM FOREST & EDITORIAL SPLIT */}
      <section className="bg-[#18181b] py-16 text-[#fafafa]">
        <div className="mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#fb7185]">
                Why EduPath Bengaluru
              </p>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Straightforward Advice for Students &amp; Parents
              </h2>
              <p className="text-sm leading-relaxed text-[#d4d4d8]">
                Families shouldn&apos;t have to piece together outdated forums
                or aggressive sales calls to choose an engineering college.
                Everything here is structured around clarity and verification.
              </p>
              <figure className="overflow-hidden rounded-xl border border-white/15 bg-black/20 p-2">
                <img
                  src="/images/ai-lab.jpg"
                  alt="Engineering students collaborating in a Bengaluru computer science and robotics lab"
                  className="h-56 w-full rounded-lg object-cover"
                />
                <figcaption className="px-2 pt-2 text-[11px] text-[#a1a1aa]">
                  Collaborative computer science &amp; robotics lab environment
                </figcaption>
              </figure>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              {WHY_CHOOSE_US.map((benefit) => (
                <div
                  key={benefit.title}
                  className="border-l-2 border-[#be123c] pl-4"
                >
                  <h3 className="text-base font-bold text-[#fafafa]">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#d4d4d8]">
                    {benefit.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SIMPLE CLOSING CTA */}
      <section className="border-t border-[#e4e4e7] bg-[#f4f4f5] py-14">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-6 sm:px-8 lg:flex-row lg:items-center lg:px-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-[#18181b] sm:text-3xl">
              Ready to build your Bengaluru engineering shortlist?
            </h2>
            <p className="mt-1.5 text-sm text-stone-600 sm:text-base">
              Compare indicative annual fee ranges or send an enquiry to our
              counselling desk.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="navy">
              <Link href="/colleges">Browse Colleges</Link>
            </Button>
            <Button asChild size="lg">
              <Link href="/admissions#enquiry-form">
                Submit Admission Enquiry
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
