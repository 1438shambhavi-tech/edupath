export type UserRole = "student" | "admin" | "counsellor";

export type AdmissionType = "Management Quota";

export type EnquiryStatus =
  | "New"
  | "Contacted"
  | "Counselling Scheduled"
  | "In Progress"
  | "Converted"
  | "Closed";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  state: string | null;
  city: string | null;
  role: UserRole;
  board_12th: string | null;
  physics_marks: number | null;
  chemistry_marks: number | null;
  math_marks: number | null;
  preferred_branch: string | null;
  created_at: string;
  updated_at: string;
}

export interface College {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  logo_url: string | null;
  campus_images: string[];
  address: string;
  area: string;
  google_maps_url: string | null;
  established_year: number | null;
  affiliation: string;
  accreditation: string;
  nirf_rank: string | null;
  highlights: string[];
  placement_avg_lpa: number | null;
  placement_highest_lpa: number | null;
  placement_rate_pct: number | null;
  placement_source: string | null;
  placement_year: string | null;
  hostel_available: boolean;
  hostel_details: string | null;
  transport_available: boolean;
  transport_details: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  website_url: string | null;
  management_quota_available: boolean;
  data_status: "verified" | "sample";
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  slug: string;
  short_description: string;
  career_prospects: string[];
  duration_years: number;
  icon_name: string;
  is_popular: boolean;
  created_at: string;
}

export interface Course {
  id: string;
  college_id: string;
  branch_id: string;
  degree_type: string;
  intake_seats: number | null;
  management_seats: number | null;
  eligibility_summary: string;
  is_active: boolean;
  created_at: string;
}

export interface CollegeFee {
  id: string;
  college_id: string;
  branch_id: string;
  academic_year: string;
  management_annual_fee_min: number | null;
  management_annual_fee_max: number | null;
  hostel_annual_fee: number | null;
  fee_notes: string | null;
  data_source: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Counsellor {
  id: string;
  profile_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  specialization: string;
  is_active: boolean;
  created_at: string;
}

export interface AdmissionEnquiry {
  id: string;
  enquiry_code: string;
  student_profile_id: string | null;
  student_name: string;
  mobile: string;
  email: string;
  state: string;
  city: string;
  board_12th: string;
  puc_passout_year?: string | null;
  math_marks: number | null;
  physics_marks: number | null;
  chemistry_marks: number | null;
  preferred_branch: string;
  preferred_college_id: string | null;
  preferred_college_name: string | null;
  admission_type: AdmissionType;
  message: string | null;
  consent_given: boolean;
  status: EnquiryStatus;
  assigned_counsellor_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedCollege {
  id: string;
  student_id: string;
  college_id: string;
  is_shortlisted: boolean;
  notes: string | null;
  created_at: string;
}

export interface EnquiryFollowup {
  id: string;
  enquiry_id: string;
  author_id: string | null;
  author_name: string;
  note: string;
  status_at_note: string | null;
  created_at: string;
}

export interface Testimonial {
  id: string;
  student_name: string;
  college_name: string;
  branch_name: string;
  admission_pathway: string;
  batch_year: string;
  quote: string;
  rating: number;
  is_demo: boolean;
  is_published: boolean;
  created_at: string;
}

export interface SiteContent {
  id: string;
  key: string;
  title: string;
  subtitle: string | null;
  content: Record<string, unknown>;
  is_active: boolean;
  updated_at: string;
}

export interface EnrichedCollege extends College {
  branches: Branch[];
  courses: (Course & { branch?: Branch })[];
  fees: (CollegeFee & { branch?: Branch })[];
}
