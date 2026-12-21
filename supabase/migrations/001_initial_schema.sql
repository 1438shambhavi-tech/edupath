-- EduPath Bengaluru - Initial PostgreSQL Schema for Supabase
-- Includes all 11 core tables + site_content, indexes, triggers, and Row Level Security (RLS)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper function for updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  state TEXT,
  city TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin', 'counsellor')),
  board_12th TEXT,
  physics_marks NUMERIC(5,2),
  chemistry_marks NUMERIC(5,2),
  math_marks NUMERIC(5,2),
  kcet_rank INTEGER,
  kcet_category TEXT DEFAULT 'GM',
  preferred_branch TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Helper function to check admin role safely in RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 2. COLLEGES
CREATE TABLE IF NOT EXISTS public.colleges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  logo_url TEXT,
  campus_images TEXT[] NOT NULL DEFAULT '{}',
  address TEXT NOT NULL,
  area TEXT NOT NULL,
  google_maps_url TEXT,
  established_year INTEGER,
  affiliation TEXT NOT NULL,
  accreditation TEXT NOT NULL,
  nirf_rank TEXT,
  highlights TEXT[] NOT NULL DEFAULT '{}',
  placement_avg_lpa NUMERIC(4,2),
  placement_highest_lpa NUMERIC(5,2),
  placement_rate_pct INTEGER,
  placement_source TEXT,
  placement_year TEXT,
  hostel_available BOOLEAN NOT NULL DEFAULT TRUE,
  hostel_details TEXT,
  transport_available BOOLEAN NOT NULL DEFAULT TRUE,
  transport_details TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  website_url TEXT,
  kcet_available BOOLEAN NOT NULL DEFAULT TRUE,
  management_quota_available BOOLEAN NOT NULL DEFAULT TRUE,
  kcet_code TEXT,
  data_status TEXT NOT NULL DEFAULT 'sample' CHECK (data_status IN ('verified', 'sample')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_colleges_slug ON public.colleges(slug);
CREATE INDEX IF NOT EXISTS idx_colleges_area ON public.colleges(area);
CREATE INDEX IF NOT EXISTS idx_colleges_featured ON public.colleges(is_featured);

CREATE TRIGGER set_colleges_updated_at
  BEFORE UPDATE ON public.colleges
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 3. BRANCHES
CREATE TABLE IF NOT EXISTS public.branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  short_description TEXT NOT NULL,
  career_prospects TEXT[] NOT NULL DEFAULT '{}',
  duration_years INTEGER NOT NULL DEFAULT 4,
  icon_name TEXT NOT NULL DEFAULT 'Cpu',
  is_popular BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. COURSES (College x Branch mapping)
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id UUID NOT NULL REFERENCES public.colleges(id) ON DELETE CASCADE,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  degree_type TEXT NOT NULL DEFAULT 'B.E. / B.Tech',
  intake_seats INTEGER,
  kcet_seats INTEGER,
  management_seats INTEGER,
  eligibility_summary TEXT NOT NULL DEFAULT '10+2 / 2nd PUC with Physics, Mathematics & Chemistry/CS/Bio (min 45% aggregate, 40% for eligible reserved categories as per VTU/University norms)',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(college_id, branch_id)
);

CREATE INDEX IF NOT EXISTS idx_courses_college ON public.courses(college_id);
CREATE INDEX IF NOT EXISTS idx_courses_branch ON public.courses(branch_id);

-- 5. COLLEGE FEES
CREATE TABLE IF NOT EXISTS public.college_fees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id UUID NOT NULL REFERENCES public.colleges(id) ON DELETE CASCADE,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  academic_year TEXT NOT NULL DEFAULT '2025-26',
  kcet_annual_fee INTEGER,
  comedk_annual_fee INTEGER,
  management_annual_fee_min INTEGER,
  management_annual_fee_max INTEGER,
  hostel_annual_fee INTEGER,
  fee_notes TEXT,
  data_source TEXT NOT NULL DEFAULT 'Indicative Sample Record',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(college_id, branch_id, academic_year)
);

CREATE INDEX IF NOT EXISTS idx_fees_college ON public.college_fees(college_id);
CREATE INDEX IF NOT EXISTS idx_fees_branch ON public.college_fees(branch_id);

CREATE TRIGGER set_college_fees_updated_at
  BEFORE UPDATE ON public.college_fees
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 6. KCET CUTOFFS
CREATE TABLE IF NOT EXISTS public.kcet_cutoffs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id UUID NOT NULL REFERENCES public.colleges(id) ON DELETE CASCADE,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  academic_year TEXT NOT NULL,
  round TEXT NOT NULL DEFAULT 'Round 2',
  category TEXT NOT NULL DEFAULT 'GM',
  closing_rank INTEGER NOT NULL,
  data_source TEXT NOT NULL DEFAULT 'Sample Historical Reference (Indicative Only)',
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(college_id, branch_id, academic_year, round, category)
);

CREATE INDEX IF NOT EXISTS idx_cutoffs_lookup ON public.kcet_cutoffs(academic_year, category, closing_rank);
CREATE INDEX IF NOT EXISTS idx_cutoffs_college_branch ON public.kcet_cutoffs(college_id, branch_id);

-- 7. COUNSELLORS
CREATE TABLE IF NOT EXISTS public.counsellors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  specialization TEXT NOT NULL DEFAULT 'Management Quota',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. ADMISSION ENQUIRIES
CREATE TABLE IF NOT EXISTS public.admission_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_code TEXT UNIQUE NOT NULL,
  student_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  state TEXT NOT NULL,
  city TEXT NOT NULL,
  board_12th TEXT NOT NULL,
  puc_passout_year TEXT,
  math_marks NUMERIC(5,2),
  physics_marks NUMERIC(5,2),
  chemistry_marks NUMERIC(5,2),
  preferred_branch TEXT NOT NULL,
  preferred_college_id UUID REFERENCES public.colleges(id) ON DELETE SET NULL,
  preferred_college_name TEXT,
  admission_type TEXT NOT NULL CHECK (admission_type IN ('KCET', 'Management Quota', 'Both')),
  kcet_rank INTEGER,
  kcet_category TEXT,
  message TEXT,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Counselling Scheduled', 'In Progress', 'Converted', 'Closed')),
  assigned_counsellor_id UUID REFERENCES public.counsellors(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.admission_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_student ON public.admission_enquiries(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_created ON public.admission_enquiries(created_at DESC);

CREATE TRIGGER set_enquiries_updated_at
  BEFORE UPDATE ON public.admission_enquiries
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 9. SAVED COLLEGES
CREATE TABLE IF NOT EXISTS public.saved_colleges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  college_id UUID NOT NULL REFERENCES public.colleges(id) ON DELETE CASCADE,
  is_shortlisted BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, college_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_colleges_student ON public.saved_colleges(student_id);

-- 10. ENQUIRY FOLLOWUPS
CREATE TABLE IF NOT EXISTS public.enquiry_followups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES public.admission_enquiries(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  note TEXT NOT NULL,
  status_at_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_followups_enquiry ON public.enquiry_followups(enquiry_id);

-- 11. TESTIMONIALS
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL,
  college_name TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  admission_pathway TEXT NOT NULL,
  batch_year TEXT NOT NULL,
  quote TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. SITE CONTENT & BANNERS (for Admin CMS requirements)
CREATE TABLE IF NOT EXISTS public.site_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.college_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kcet_cutoffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counsellors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;

-- Public read tables (Colleges, Branches, Courses, Fees, Cutoffs, Published Testimonials, Site Content)
CREATE POLICY "Public read colleges" ON public.colleges FOR SELECT USING (true);
CREATE POLICY "Admin write colleges" ON public.colleges FOR ALL USING (public.is_admin());

CREATE POLICY "Public read branches" ON public.branches FOR SELECT USING (true);
CREATE POLICY "Admin write branches" ON public.branches FOR ALL USING (public.is_admin());

CREATE POLICY "Public read courses" ON public.courses FOR SELECT USING (true);
CREATE POLICY "Admin write courses" ON public.courses FOR ALL USING (public.is_admin());

CREATE POLICY "Public read college_fees" ON public.college_fees FOR SELECT USING (true);
CREATE POLICY "Admin write college_fees" ON public.college_fees FOR ALL USING (public.is_admin());

CREATE POLICY "Public read kcet_cutoffs" ON public.kcet_cutoffs FOR SELECT USING (true);
CREATE POLICY "Admin write kcet_cutoffs" ON public.kcet_cutoffs FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published testimonials" ON public.testimonials FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "Admin write testimonials" ON public.testimonials FOR ALL USING (public.is_admin());

CREATE POLICY "Public read site_content" ON public.site_content FOR SELECT USING (true);
CREATE POLICY "Admin write site_content" ON public.site_content FOR ALL USING (public.is_admin());

-- Profiles
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- Counsellors (Admin only write, authenticated read)
CREATE POLICY "Admin manage counsellors" ON public.counsellors FOR ALL USING (public.is_admin());
CREATE POLICY "Authenticated read counsellors" ON public.counsellors FOR SELECT USING (auth.role() = 'authenticated');

-- Admission Enquiries (Anyone can submit with consent; students view own; admins manage all)
CREATE POLICY "Anyone can submit enquiry with consent" ON public.admission_enquiries
  FOR INSERT WITH CHECK (consent_given = true);
CREATE POLICY "Students view own enquiries" ON public.admission_enquiries
  FOR SELECT USING (student_profile_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admin update delete enquiries" ON public.admission_enquiries
  FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin delete enquiries" ON public.admission_enquiries
  FOR DELETE USING (public.is_admin());

-- Saved Colleges (Students manage own)
CREATE POLICY "Students manage own saved colleges" ON public.saved_colleges
  FOR ALL USING (student_id = auth.uid() OR public.is_admin());

-- Enquiry Followups (Students read own enquiry followups; admins manage all)
CREATE POLICY "Students read own followups" ON public.enquiry_followups
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.admission_enquiries e
      WHERE e.id = enquiry_id AND e.student_profile_id = auth.uid()
    )
  );
CREATE POLICY "Admin write followups" ON public.enquiry_followups
  FOR ALL USING (public.is_admin());

-- Trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
