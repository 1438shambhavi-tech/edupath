import fs from "fs";
import os from "os";
import path from "path";
import type {
  AdmissionEnquiry,
  Branch,
  College,
  CollegeFee,
  Counsellor,
  Course,
  EnquiryFollowup,
  Profile,
  SavedCollege,
  SiteContent,
  Testimonial,
} from "@/types/database";
import {
  SEED_BRANCHES,
  SEED_COLLEGES,
  SEED_COUNSELLORS,
  SEED_COURSES,
  SEED_DEMO_PROFILES,
  SEED_ENQUIRIES,
  SEED_FEES,
  SEED_FOLLOWUPS,
  SEED_SAVED_COLLEGES,
  SEED_SITE_CONTENT,
  SEED_TESTIMONIALS,
} from "./seed-data";

export interface DemoDatabase {
  colleges: College[];
  branches: Branch[];
  courses: Course[];
  fees: CollegeFee[];
  counsellors: Counsellor[];
  enquiries: AdmissionEnquiry[];
  followups: EnquiryFollowup[];
  profiles: Profile[];
  savedColleges: SavedCollege[];
  testimonials: Testimonial[];
  siteContent: SiteContent[];
}

const STORE_VERSION = 8;
const STORE_FILE = path.join(
  os.tmpdir(),
  `priorityacadamy-bengaluru-demo-store-v${STORE_VERSION}.json`
);

function createInitialStore(): DemoDatabase {
  return {
    colleges: structuredClone(SEED_COLLEGES),
    branches: structuredClone(SEED_BRANCHES),
    courses: structuredClone(SEED_COURSES),
    fees: structuredClone(SEED_FEES),
    counsellors: structuredClone(SEED_COUNSELLORS),
    enquiries: structuredClone(SEED_ENQUIRIES),
    followups: structuredClone(SEED_FOLLOWUPS),
    profiles: structuredClone(SEED_DEMO_PROFILES),
    savedColleges: structuredClone(SEED_SAVED_COLLEGES),
    testimonials: structuredClone(SEED_TESTIMONIALS),
    siteContent: structuredClone(SEED_SITE_CONTENT),
  };
}

declare global {
  var __priorityacadamyDemoStore: DemoDatabase | undefined;
  var __priorityacadamyDemoStoreVersion: number | undefined;
}

export function getDemoStore(): DemoDatabase {
  if (
    !globalThis.__priorityacadamyDemoStore ||
    globalThis.__priorityacadamyDemoStoreVersion !== STORE_VERSION
  ) {
    try {
      if (fs.existsSync(STORE_FILE)) {
        const raw = fs.readFileSync(STORE_FILE, "utf8");
        const parsed = JSON.parse(raw) as DemoDatabase;
        if (
          parsed &&
          Array.isArray(parsed.colleges) &&
          parsed.colleges.length >= SEED_COLLEGES.length
        ) {
          globalThis.__priorityacadamyDemoStore = parsed;
          globalThis.__priorityacadamyDemoStoreVersion = STORE_VERSION;
          return globalThis.__priorityacadamyDemoStore;
        }
      }
    } catch {
      // Fallback to fresh seed store
    }
    globalThis.__priorityacadamyDemoStore = createInitialStore();
    globalThis.__priorityacadamyDemoStoreVersion = STORE_VERSION;
  }
  return globalThis.__priorityacadamyDemoStore;
}

export function persistDemoStore(): void {
  if (!globalThis.__priorityacadamyDemoStore) return;
  try {
    fs.writeFileSync(
      STORE_FILE,
      JSON.stringify(globalThis.__priorityacadamyDemoStore),
      "utf8"
    );
  } catch {
    // Ignore read-only filesystem errors (e.g., some serverless edge environments)
  }
}
