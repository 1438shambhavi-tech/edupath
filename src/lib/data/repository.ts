import { getDemoStore, persistDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import { generateEnquiryCode } from "@/lib/utils";
import type {
  AdmissionEnquiry,
  AdmissionType,
  Branch,
  College,
  CollegeFee,
  Counsellor,
  Course,
  EnquiryFollowup,
  EnquiryStatus,
  EnrichedCollege,
  Profile,
  SavedCollege,
  SiteContent,
  Testimonial,
} from "@/types/database";

export interface CollegeFilterParams {
  search?: string;
  area?: string;
  branch?: string;
  feeRange?: string;
  affiliation?: string;
  accreditation?: string;
  featuredOnly?: boolean;
}

async function getDbReadClient() {
  if (!isSupabaseConfigured()) return null;
  return await createServerSupabaseClient();
}

export async function getBranches(): Promise<Branch[]> {
  const supabase = await getDbReadClient();
  if (supabase) {
    const { data, error } = await supabase.from("branches").select("*").order("name");
    if (!error && data && data.length > 0) return data as Branch[];
  }
  return getDemoStore().branches;
}

export async function getCollegesRaw(): Promise<College[]> {
  const supabase = await getDbReadClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("colleges")
      .select("*")
      .order("is_featured", { ascending: false })
      .order("name");
    if (!error && data && data.length > 0) return data as College[];
  }
  return getDemoStore().colleges;
}

export async function getEnrichedColleges(
  filters?: CollegeFilterParams
): Promise<EnrichedCollege[]> {
  const supabase = await getDbReadClient();
  let colleges: College[];
  let branches: Branch[];
  let courses: Course[];
  let fees: CollegeFee[];

  if (supabase) {
    const [colRes, brRes, crsRes, feeRes] = await Promise.all([
      supabase.from("colleges").select("*").order("is_featured", { ascending: false }).order("name"),
      supabase.from("branches").select("*"),
      supabase.from("courses").select("*"),
      supabase.from("college_fees").select("*"),
    ]);

    if (!colRes.error && colRes.data && colRes.data.length > 0) {
      colleges = colRes.data as College[];
      branches = (brRes.data as Branch[]) ?? getDemoStore().branches;
      courses = (crsRes.data as Course[]) ?? [];
      fees = (feeRes.data as CollegeFee[]) ?? [];
    } else {
      const store = getDemoStore();
      ({ colleges, branches, courses, fees } = store);
    }
  } else {
    const store = getDemoStore();
    ({ colleges, branches, courses, fees } = store);
  }

  const branchById = new Map(branches.map((b) => [b.id, b]));

  let enriched: EnrichedCollege[] = colleges.map((col) => {
    const colCourses = courses
      .filter((c) => c.college_id === col.id && c.is_active)
      .map((c) => ({ ...c, branch: branchById.get(c.branch_id) }));
    const colBranches = colCourses
      .map((c) => c.branch)
      .filter((b): b is Branch => Boolean(b));
    const colFees = fees
      .filter((f) => f.college_id === col.id)
      .map((f) => ({ ...f, branch: branchById.get(f.branch_id) }));

    return {
      ...col,
      branches: colBranches,
      courses: colCourses,
      fees: colFees,
    };
  });

  if (filters) {
    const q = filters.search?.trim().toLowerCase();
    if (q) {
      enriched = enriched.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.short_name.toLowerCase().includes(q) ||
          c.area.toLowerCase().includes(q) ||
          c.branches.some(
            (b) =>
              b.name.toLowerCase().includes(q) || b.code.toLowerCase().includes(q)
          )
      );
    }
    if (filters.area && filters.area !== "all") {
      enriched = enriched.filter(
        (c) => c.area.toLowerCase() === filters.area!.toLowerCase()
      );
    }
    if (filters.branch && filters.branch !== "all") {
      const target = filters.branch.toLowerCase();
      enriched = enriched.filter((c) =>
        c.branches.some(
          (b) =>
            b.code.toLowerCase() === target ||
            b.slug.toLowerCase() === target ||
            b.name.toLowerCase() === target
        )
      );
    }
    if (filters.affiliation && filters.affiliation !== "all") {
      enriched = enriched.filter((c) =>
        c.affiliation.toLowerCase().includes(filters.affiliation!.toLowerCase())
      );
    }
    if (filters.accreditation && filters.accreditation !== "all") {
      enriched = enriched.filter((c) =>
        c.accreditation
          .toLowerCase()
          .includes(filters.accreditation!.toLowerCase())
      );
    }
    if (filters.feeRange && filters.feeRange !== "all") {
      enriched = enriched.filter((c) => {
        const minMq = Math.min(
          ...c.fees
            .map((f) => f.management_annual_fee_min ?? Infinity)
            .filter(Number.isFinite)
        );
        if (!Number.isFinite(minMq)) return true;
        if (filters.feeRange === "under-4l") return minMq <= 400000;
        if (filters.feeRange === "4l-7l") return minMq > 400000 && minMq <= 700000;
        if (filters.feeRange === "above-7l") return minMq > 700000;
        return true;
      });
    }
    if (filters.featuredOnly) {
      enriched = enriched.filter((c) => c.is_featured);
    }
  }

  return enriched;
}

export async function getCollegeBySlug(slug: string): Promise<EnrichedCollege | null> {
  const all = await getEnrichedColleges();
  return all.find((c) => c.slug === slug) ?? null;
}

export async function getTestimonials(
  includeUnpublished = false
): Promise<Testimonial[]> {
  const supabase = await getDbReadClient();
  if (supabase) {
    let query = supabase.from("testimonials").select("*").order("created_at", { ascending: false });
    if (!includeUnpublished) query = query.eq("is_published", true);
    const { data, error } = await query;
    if (!error && data && data.length > 0) return data as Testimonial[];
  }
  const items = getDemoStore().testimonials;
  return includeUnpublished ? items : items.filter((t) => t.is_published);
}

export async function getSiteContent(): Promise<SiteContent[]> {
  const supabase = await getDbReadClient();
  if (supabase) {
    const { data, error } = await supabase.from("site_content").select("*");
    if (!error && data && data.length > 0) return data as SiteContent[];
  }
  return getDemoStore().siteContent;
}

export async function getCounsellors(): Promise<Counsellor[]> {
  const supabase = await getDbReadClient();
  if (supabase) {
    const { data, error } = await supabase.from("counsellors").select("*").order("full_name");
    if (!error && data && data.length > 0) return data as Counsellor[];
  }
  return getDemoStore().counsellors;
}

export async function getEnquiries(studentId?: string): Promise<AdmissionEnquiry[]> {
  const supabase = await getDbReadClient();
  if (supabase) {
    let query = supabase
      .from("admission_enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (studentId) {
      query = query.eq("student_profile_id", studentId);
    }
    const { data, error } = await query;
    if (!error && data) return data as AdmissionEnquiry[];
  }
  const list = getDemoStore().enquiries;
  const filtered = studentId
    ? list.filter((e) => e.student_profile_id === studentId)
    : list;
  return [...filtered].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getFollowups(enquiryId?: string): Promise<EnquiryFollowup[]> {
  const supabase = await getDbReadClient();
  if (supabase) {
    let query = supabase
      .from("enquiry_followups")
      .select("*")
      .order("created_at", { ascending: false });
    if (enquiryId) query = query.eq("enquiry_id", enquiryId);
    const { data, error } = await query;
    if (!error && data) return data as EnquiryFollowup[];
  }
  const list = getDemoStore().followups;
  return enquiryId ? list.filter((f) => f.enquiry_id === enquiryId) : list;
}

export async function createEnquiry(input: {
  student_profile_id?: string | null;
  student_name: string;
  mobile: string;
  email: string;
  state: string;
  city: string;
  board_12th: string;
  puc_passout_year?: string | null;
  math_marks?: number | null;
  physics_marks?: number | null;
  chemistry_marks?: number | null;
  preferred_branch: string;
  preferred_college_id?: string | null;
  preferred_college_name?: string | null;
  admission_type?: AdmissionType;
  message?: string | null;
  consent_given: boolean;
}): Promise<AdmissionEnquiry> {
  if (!input.consent_given) {
    throw new Error("Explicit consent is required before submitting an admission enquiry.");
  }

  const enquiry_code = generateEnquiryCode();
  const now = new Date().toISOString();

  const supabase = await getDbReadClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("admission_enquiries")
      .insert({
        enquiry_code,
        student_profile_id: input.student_profile_id ?? null,
        student_name: input.student_name,
        mobile: input.mobile,
        email: input.email,
        state: input.state,
        city: input.city,
        board_12th: input.puc_passout_year
          ? `${input.board_12th} (Passout: ${input.puc_passout_year})`
          : input.board_12th,
        math_marks: input.math_marks ?? null,
        physics_marks: input.physics_marks ?? null,
        chemistry_marks: input.chemistry_marks ?? null,
        preferred_branch: input.preferred_branch,
        preferred_college_id: input.preferred_college_id ?? null,
        preferred_college_name: input.preferred_college_name ?? null,
        admission_type: input.admission_type ?? "Management Quota",
        message: input.message ?? null,
        consent_given: true,
        status: "New",
      })
      .select()
      .single();

    if (!error && data) {
      return data as AdmissionEnquiry;
    }
  }

  const store = getDemoStore();
  const created: AdmissionEnquiry = {
    id: `enq-${Date.now()}`,
    enquiry_code,
    student_profile_id: input.student_profile_id ?? null,
    student_name: input.student_name,
    mobile: input.mobile,
    email: input.email,
    state: input.state,
    city: input.city,
    board_12th: input.board_12th,
    puc_passout_year: input.puc_passout_year ?? null,
    math_marks: input.math_marks ?? null,
    physics_marks: input.physics_marks ?? null,
    chemistry_marks: input.chemistry_marks ?? null,
    preferred_branch: input.preferred_branch,
    preferred_college_id: input.preferred_college_id ?? null,
    preferred_college_name: input.preferred_college_name ?? null,
    admission_type: input.admission_type ?? "Management Quota",
    message: input.message ?? null,
    consent_given: true,
    status: "New",
    assigned_counsellor_id: null,
    created_at: now,
    updated_at: now,
  };
  store.enquiries.unshift(created);
  persistDemoStore();
  return created;
}

export async function updateEnquiry(
  id: string,
  patch: {
    status?: EnquiryStatus;
    assigned_counsellor_id?: string | null;
    followup_note?: string;
    author_id?: string | null;
    author_name?: string;
  }
): Promise<AdmissionEnquiry | null> {
  const supabase = createAdminSupabaseClient() ?? (await getDbReadClient());
  if (supabase) {
    const updateData: Record<string, unknown> = {};
    if (patch.status) updateData.status = patch.status;
    if (patch.assigned_counsellor_id !== undefined) {
      updateData.assigned_counsellor_id = patch.assigned_counsellor_id;
    }

    const { data, error } = await supabase
      .from("admission_enquiries")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (!error && data) {
      if (patch.followup_note?.trim()) {
        await supabase.from("enquiry_followups").insert({
          enquiry_id: id,
          author_id: patch.author_id ?? null,
          author_name: patch.author_name ?? "Admin",
          note: patch.followup_note.trim(),
          status_at_note: patch.status ?? data.status,
        });
      }
      return data as AdmissionEnquiry;
    }
  }

  const store = getDemoStore();
  const item = store.enquiries.find((e) => e.id === id);
  if (!item) return null;

  if (patch.status) item.status = patch.status;
  if (patch.assigned_counsellor_id !== undefined) {
    item.assigned_counsellor_id = patch.assigned_counsellor_id;
  }
  item.updated_at = new Date().toISOString();

  if (patch.followup_note?.trim()) {
    store.followups.unshift({
      id: `fup-${Date.now()}`,
      enquiry_id: id,
      author_id: patch.author_id ?? null,
      author_name: patch.author_name ?? "Admin Counsellor",
      note: patch.followup_note.trim(),
      status_at_note: item.status,
      created_at: new Date().toISOString(),
    });
  }
  persistDemoStore();
  return item;
}

export async function getSavedColleges(studentId: string): Promise<SavedCollege[]> {
  const supabase = await getDbReadClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("saved_colleges")
      .select("*")
      .eq("student_id", studentId);
    if (!error && data) return data as SavedCollege[];
  }
  return getDemoStore().savedColleges.filter((s) => s.student_id === studentId);
}

export async function toggleSavedCollege(
  studentId: string,
  collegeId: string,
  mode: "save" | "shortlist" | "remove"
): Promise<{ saved: boolean; shortlisted: boolean }> {
  const supabase = await getDbReadClient();
  if (supabase) {
    if (mode === "remove") {
      await supabase
        .from("saved_colleges")
        .delete()
        .eq("student_id", studentId)
        .eq("college_id", collegeId);
      return { saved: false, shortlisted: false };
    }
    const { data: existing } = await supabase
      .from("saved_colleges")
      .select("*")
      .eq("student_id", studentId)
      .eq("college_id", collegeId)
      .maybeSingle();

    if (existing) {
      const nextShortlist =
        mode === "shortlist" ? !existing.is_shortlisted : existing.is_shortlisted;
      await supabase
        .from("saved_colleges")
        .update({ is_shortlisted: nextShortlist })
        .eq("id", existing.id);
      return { saved: true, shortlisted: nextShortlist };
    } else {
      const shortlisted = mode === "shortlist";
      await supabase.from("saved_colleges").insert({
        student_id: studentId,
        college_id: collegeId,
        is_shortlisted: shortlisted,
      });
      return { saved: true, shortlisted };
    }
  }

  const store = getDemoStore();
  const idx = store.savedColleges.findIndex(
    (s) => s.student_id === studentId && s.college_id === collegeId
  );

  if (mode === "remove") {
    if (idx !== -1) store.savedColleges.splice(idx, 1);
    persistDemoStore();
    return { saved: false, shortlisted: false };
  }

  if (idx !== -1) {
    if (mode === "shortlist") {
      store.savedColleges[idx].is_shortlisted =
        !store.savedColleges[idx].is_shortlisted;
    }
    persistDemoStore();
    return {
      saved: true,
      shortlisted: store.savedColleges[idx].is_shortlisted,
    };
  }

  const created: SavedCollege = {
    id: `sav-${Date.now()}`,
    student_id: studentId,
    college_id: collegeId,
    is_shortlisted: mode === "shortlist",
    notes: null,
    created_at: new Date().toISOString(),
  };
  store.savedColleges.push(created);
  persistDemoStore();
  return { saved: true, shortlisted: created.is_shortlisted };
}

export async function getStudents(): Promise<Profile[]> {
  const supabase = createAdminSupabaseClient() ?? (await getDbReadClient());
  if (supabase) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", "student")
      .order("created_at", { ascending: false });
    if (!error && data) return data as Profile[];
  }
  return getDemoStore().profiles.filter((p) => p.role === "student");
}

export async function updateStudentProfile(
  userId: string,
  patch: Partial<Profile>
): Promise<Profile | null> {
  const supabase = await getDbReadClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: patch.full_name,
        phone: patch.phone,
        state: patch.state,
        city: patch.city,
        board_12th: patch.board_12th,
        physics_marks: patch.physics_marks,
        chemistry_marks: patch.chemistry_marks,
        math_marks: patch.math_marks,
        preferred_branch: patch.preferred_branch,
      })
      .eq("id", userId)
      .select()
      .single();
    if (!error && data) return data as Profile;
  }

  const store = getDemoStore();
  const profile = store.profiles.find((p) => p.id === userId);
  if (!profile) return null;
  Object.assign(profile, patch, { updated_at: new Date().toISOString() });
  persistDemoStore();
  return profile;
}

export async function createCollegeRecord(
  input: Omit<College, "id" | "created_at" | "updated_at"> & {
    branch_ids?: string[];
  }
): Promise<College> {
  const now = new Date().toISOString();
  const { branch_ids, ...collegePayload } = input;
  const supabase = createAdminSupabaseClient() ?? (await getDbReadClient());
  if (supabase) {
    const { data, error } = await supabase
      .from("colleges")
      .insert(collegePayload)
      .select()
      .single();
    if (!error && data) {
      if (branch_ids && branch_ids.length > 0) {
        await supabase.from("courses").insert(
          branch_ids.map((branch_id) => ({
            college_id: data.id,
            branch_id,
          }))
        );
      }
      return data as College;
    }
  }

  const store = getDemoStore();
  const newCollege: College = {
    ...collegePayload,
    id: `col-${Date.now()}`,
    created_at: now,
    updated_at: now,
  };
  store.colleges.unshift(newCollege);

  const selectedBranches =
    branch_ids && branch_ids.length > 0
      ? branch_ids
      : ["br-cse", "br-ise", "br-ece"];
  for (const branchId of selectedBranches) {
    store.courses.push({
      id: `crs-${newCollege.id}-${branchId}`,
      college_id: newCollege.id,
      branch_id: branchId,
      degree_type: "B.E. / B.Tech",
      intake_seats: 60,
      management_seats: 15,
      eligibility_summary:
        "Passed 2nd PUC / Class 12 with Physics & Mathematics (min 45% aggregate).",
      is_active: true,
      created_at: now,
    });
    store.fees.push({
      id: `fee-${newCollege.id}-${branchId}`,
      college_id: newCollege.id,
      branch_id: branchId,
      academic_year: "2025-26",
      management_annual_fee_min: 300000,
      management_annual_fee_max: 500000,
      hostel_annual_fee: 110000,
      fee_notes: "Indicative fee entry added via Admin Dashboard.",
      data_source: "Admin Entry (Sample)",
      is_verified: false,
      created_at: now,
      updated_at: now,
    });
  }
  persistDemoStore();
  return newCollege;
}

export async function updateCollegeRecord(
  id: string,
  patch: Partial<College>
): Promise<College | null> {
  const supabase = createAdminSupabaseClient() ?? (await getDbReadClient());
  if (supabase) {
    const { data, error } = await supabase
      .from("colleges")
      .update(patch)
      .eq("id", id)
      .select()
      .single();
    if (!error && data) return data as College;
  }

  const store = getDemoStore();
  const col = store.colleges.find((c) => c.id === id);
  if (!col) return null;
  Object.assign(col, patch, { updated_at: new Date().toISOString() });
  persistDemoStore();
  return col;
}

export async function deleteCollegeRecord(id: string): Promise<boolean> {
  const supabase = createAdminSupabaseClient() ?? (await getDbReadClient());
  if (supabase) {
    const { error } = await supabase.from("colleges").delete().eq("id", id);
    if (!error) return true;
  }

  const store = getDemoStore();
  const idx = store.colleges.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  store.colleges.splice(idx, 1);
  store.courses = store.courses.filter((c) => c.college_id !== id);
  store.fees = store.fees.filter((f) => f.college_id !== id);
  persistDemoStore();
  return true;
}

export async function upsertFeeRecord(input: {
  college_id: string;
  branch_id: string;
  academic_year: string;
  management_annual_fee_min: number | null;
  management_annual_fee_max: number | null;
  hostel_annual_fee: number | null;
}): Promise<CollegeFee> {
  const now = new Date().toISOString();
  const supabase = createAdminSupabaseClient() ?? (await getDbReadClient());
  if (supabase) {
    const { data, error } = await supabase
      .from("college_fees")
      .upsert(
        {
          ...input,
          data_source: "Admin Updated Fee Record",
          is_verified: false,
        },
        { onConflict: "college_id,branch_id,academic_year" }
      )
      .select()
      .single();
    if (!error && data) return data as CollegeFee;
  }

  const store = getDemoStore();
  const existing = store.fees.find(
    (f) =>
      f.college_id === input.college_id &&
      f.branch_id === input.branch_id &&
      f.academic_year === input.academic_year
  );

  if (existing) {
    Object.assign(existing, input, { updated_at: now });
    persistDemoStore();
    return existing;
  }

  const created: CollegeFee = {
    id: `fee-${Date.now()}`,
    ...input,
    fee_notes: "Updated by Admin.",
    data_source: "Admin Updated Fee Record",
    is_verified: false,
    created_at: now,
    updated_at: now,
  };
  store.fees.unshift(created);
  persistDemoStore();
  return created;
}

export async function createTestimonialRecord(input: {
  student_name: string;
  college_name: string;
  branch_name: string;
  admission_pathway: string;
  batch_year: string;
  quote: string;
  rating: number;
  is_demo: boolean;
}): Promise<Testimonial> {
  const supabase = createAdminSupabaseClient() ?? (await getDbReadClient());
  if (supabase) {
    const { data, error } = await supabase
      .from("testimonials")
      .insert({ ...input, is_published: true })
      .select()
      .single();
    if (!error && data) return data as Testimonial;
  }

  const store = getDemoStore();
  const created: Testimonial = {
    id: `test-${Date.now()}`,
    ...input,
    is_published: true,
    created_at: new Date().toISOString(),
  };
  store.testimonials.unshift(created);
  persistDemoStore();
  return created;
}

export async function updateSiteContentRecord(
  key: string,
  title: string,
  subtitle: string
): Promise<SiteContent | null> {
  const supabase = createAdminSupabaseClient() ?? (await getDbReadClient());
  if (supabase) {
    const { data, error } = await supabase
      .from("site_content")
      .update({ title, subtitle, updated_at: new Date().toISOString() })
      .eq("key", key)
      .select()
      .single();
    if (!error && data) return data as SiteContent;
  }

  const store = getDemoStore();
  const item = store.siteContent.find((s) => s.key === key);
  if (!item) return null;
  item.title = title;
  item.subtitle = subtitle;
  item.updated_at = new Date().toISOString();
  persistDemoStore();
  return item;
}
