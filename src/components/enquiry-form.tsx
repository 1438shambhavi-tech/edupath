"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  MessageCircle,
  Send,
  ShieldAlert,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { getWhatsAppUrl } from "@/lib/utils";
import type { AdmissionType, Branch, College } from "@/types/database";

interface EnquiryFormProps {
  colleges: College[];
  branches: Branch[];
  defaultAdmissionType?: AdmissionType;
  defaultCollegeId?: string;
  defaultBranch?: string;
  heading?: string;
  showPassoutYear?: boolean;
}

const BOARDS = [
  "Karnataka 2nd PUC",
  "CBSE (Class 12)",
  "ISC (Class 12)",
  "State Board (Outside Karnataka)",
  "IB / Cambridge A-Levels",
  "NIOS",
];

const PASSOUT_YEARS = ["2026", "2025", "2024", "2023", "2022 or Earlier"];

type FieldKey =
  | "studentName"
  | "mobile"
  | "email"
  | "stateName"
  | "city"
  | "mathMarks"
  | "physicsMarks"
  | "chemistryMarks"
  | "consentGiven";

type FieldErrors = Partial<Record<FieldKey, string>>;

function validateAlphaField(
  value: string,
  label: string,
  checkRequiredAndLength: boolean
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return checkRequiredAndLength ? `${label} is required.` : undefined;
  }
  if (/[^A-Za-z\s.'-]/.test(trimmed)) {
    return `Only letters are allowed in ${label.toLowerCase()} (no numbers or symbols).`;
  }
  if (checkRequiredAndLength && (trimmed.match(/[A-Za-z]/g) || []).length < 2) {
    return `Please enter a valid ${label.toLowerCase()} (at least 2 letters).`;
  }
  return undefined;
}

function validateMobileField(
  value: string,
  checkRequiredAndLength: boolean
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return checkRequiredAndLength ? "Contact number is required." : undefined;
  }
  if (/[^0-9+\s-]/.test(trimmed)) {
    return "Only contact numbers (digits) are allowed here (no letters or symbols).";
  }
  if (checkRequiredAndLength) {
    const digits = trimmed.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      return "Please enter a valid 10 to 15 digit contact number.";
    }
  }
  return undefined;
}

function validateEmailField(
  value: string,
  checkFormat: boolean
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return checkFormat ? "Email address is required." : undefined;
  }
  if (checkFormat && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return "Please enter a valid email address (e.g. student@example.com).";
  }
  return undefined;
}

function validateMarksField(value: string, label: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return `Only numbers (0–100) are allowed for ${label}.`;
  }
  const num = Number(trimmed);
  if (num < 0 || num > 100) {
    return `${label} must be between 0 and 100.`;
  }
  return undefined;
}

export function EnquiryForm({
  colleges,
  branches,
  defaultAdmissionType = "Management Quota",
  defaultCollegeId = "",
  defaultBranch = "",
  heading = "Submit Engineering Admission Enquiry",
  showPassoutYear = false,
}: EnquiryFormProps) {
  const [studentName, setStudentName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [stateName, setStateName] = useState("");
  const [city, setCity] = useState("");
  const [board12th, setBoard12th] = useState(BOARDS[0]);
  const [pucPassoutYear, setPucPassoutYear] = useState(PASSOUT_YEARS[0]);
  const [mathMarks, setMathMarks] = useState("");
  const [physicsMarks, setPhysicsMarks] = useState("");
  const [chemistryMarks, setChemistryMarks] = useState("");
  const [preferredBranch, setPreferredBranch] = useState(
    defaultBranch || branches[0]?.name || "Computer Science Engineering"
  );
  const [preferredCollegeId, setPreferredCollegeId] = useState(defaultCollegeId);
  const admissionType: AdmissionType = defaultAdmissionType;
  const [consentGiven, setConsentGiven] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const setFieldError = (key: FieldKey, msg: string | undefined) => {
    setFieldErrors((prev) => {
      if (!msg) {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: msg };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const nextErrors: FieldErrors = {
      studentName: validateAlphaField(studentName, "Student name", true),
      mobile: validateMobileField(mobile, true),
      email: validateEmailField(email, true),
      stateName: validateAlphaField(stateName, "State", true),
      city: validateAlphaField(city, "City", true),
      mathMarks: validateMarksField(mathMarks, "Mathematics marks"),
      physicsMarks: validateMarksField(physicsMarks, "Physics marks"),
      chemistryMarks: validateMarksField(chemistryMarks, "Chemistry marks"),
      consentGiven: consentGiven
        ? undefined
        : "Please provide explicit consent before submitting your enquiry.",
    };

    const cleanedErrors: FieldErrors = {};
    for (const [k, v] of Object.entries(nextErrors)) {
      if (v) cleanedErrors[k as FieldKey] = v;
    }

    setFieldErrors(cleanedErrors);
    setTouched({
      studentName: true,
      mobile: true,
      email: true,
      stateName: true,
      city: true,
      mathMarks: true,
      physicsMarks: true,
      chemistryMarks: true,
      consentGiven: true,
    });

    if (Object.keys(cleanedErrors).length > 0) {
      setError("Please fix the highlighted fields below before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const selectedCollege = colleges.find((c) => c.id === preferredCollegeId);
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: studentName.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          state: stateName.trim(),
          city: city.trim(),
          board_12th: board12th,
          puc_passout_year: showPassoutYear ? pucPassoutYear : null,
          math_marks: mathMarks ? Number(mathMarks) : null,
          physics_marks: physicsMarks ? Number(physicsMarks) : null,
          chemistry_marks: chemistryMarks ? Number(chemistryMarks) : null,
          preferred_branch: preferredBranch,
          preferred_college_id: selectedCollege?.id ?? null,
          preferred_college_name: selectedCollege?.name ?? "Open to Suggestions",
          admission_type: admissionType,
          consent_given: consentGiven,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit enquiry.");
      }

      setSubmittedCode(data.enquiry.enquiry_code);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit enquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedCode) {
    const waUrl = getWhatsAppUrl(
      `Hi EduPath Bengaluru, I submitted admission enquiry ${submittedCode} for ${preferredBranch}. Student: ${studentName}.`
    );

    return (
      <Card className="border-emerald-200 bg-emerald-50/40">
        <CardContent className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-[#18181b]">
            Admission Enquiry Submitted Successfully
          </h3>
          <p className="mt-2 text-sm text-stone-600">
            Your unique enquiry reference ID is:
          </p>
          <div className="mt-3 inline-block rounded-xl border border-emerald-300 bg-white px-5 py-2.5 font-mono text-lg font-extrabold text-emerald-800 shadow-sm">
            {submittedCode}
          </div>
          <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-stone-600">
            An EduPath Bengaluru admission counsellor will review your eligibility
            details and reach out shortly. Note: All admissions are subject to
            college eligibility norms and seat availability.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="success">
              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                Share Reference on WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline">
              <Link href="/student/my-enquiries">Track in Dashboard</Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSubmittedCode(null);
                setStudentName("");
                setMobile("");
                setEmail("");
                setStateName("");
                setCity("");
                setMathMarks("");
                setPhysicsMarks("");
                setChemistryMarks("");
                setFieldErrors({});
                setTouched({});
                setConsentGiven(false);
              }}
            >
              Submit Another Enquiry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card id="enquiry-form" className="border-stone-200 shadow-md">
      <CardHeader className="border-b border-stone-100 bg-stone-50/70 rounded-t-2xl">
        <CardTitle className="text-xl">{heading}</CardTitle>
        <p className="text-sm text-stone-600">
          Complete the form below to receive transparent fee structures,
          eligibility checks, and counselling guidance.
        </p>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {error && <Alert variant="error">{error}</Alert>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="enq-name">Student Full Name *</Label>
              <Input
                id="enq-name"
                required
                aria-invalid={Boolean(fieldErrors.studentName)}
                className={
                  fieldErrors.studentName
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500"
                    : undefined
                }
                placeholder="e.g. Aarav Sharma"
                value={studentName}
                onChange={(e) => {
                  const val = e.target.value;
                  setStudentName(val);
                  setFieldError(
                    "studentName",
                    validateAlphaField(val, "Student name", Boolean(touched.studentName))
                  );
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, studentName: true }));
                  setFieldError(
                    "studentName",
                    validateAlphaField(studentName, "Student name", true)
                  );
                }}
              />
              {fieldErrors.studentName && (
                <p className="text-xs font-medium text-red-600">
                  {fieldErrors.studentName}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="enq-mobile">Mobile / WhatsApp Number *</Label>
              <Input
                id="enq-mobile"
                required
                type="tel"
                inputMode="tel"
                aria-invalid={Boolean(fieldErrors.mobile)}
                className={
                  fieldErrors.mobile
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500"
                    : undefined
                }
                placeholder="+91 98450 00000"
                value={mobile}
                onChange={(e) => {
                  const val = e.target.value;
                  setMobile(val);
                  setFieldError(
                    "mobile",
                    validateMobileField(val, Boolean(touched.mobile))
                  );
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, mobile: true }));
                  setFieldError("mobile", validateMobileField(mobile, true));
                }}
              />
              {fieldErrors.mobile && (
                <p className="text-xs font-medium text-red-600">
                  {fieldErrors.mobile}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="enq-email">Email Address *</Label>
              <Input
                id="enq-email"
                required
                type="email"
                aria-invalid={Boolean(fieldErrors.email)}
                className={
                  fieldErrors.email
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500"
                    : undefined
                }
                placeholder="student@example.com"
                value={email}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmail(val);
                  setFieldError(
                    "email",
                    validateEmailField(val, Boolean(touched.email))
                  );
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, email: true }));
                  setFieldError("email", validateEmailField(email, true));
                }}
              />
              {fieldErrors.email && (
                <p className="text-xs font-medium text-red-600">
                  {fieldErrors.email}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="enq-state">State *</Label>
              <Input
                id="enq-state"
                required
                aria-invalid={Boolean(fieldErrors.stateName)}
                className={
                  fieldErrors.stateName
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500"
                    : undefined
                }
                placeholder="e.g. Karnataka / Maharashtra"
                value={stateName}
                onChange={(e) => {
                  const val = e.target.value;
                  setStateName(val);
                  setFieldError(
                    "stateName",
                    validateAlphaField(val, "State", Boolean(touched.stateName))
                  );
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, stateName: true }));
                  setFieldError(
                    "stateName",
                    validateAlphaField(stateName, "State", true)
                  );
                }}
              />
              {fieldErrors.stateName && (
                <p className="text-xs font-medium text-red-600">
                  {fieldErrors.stateName}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="enq-city">City *</Label>
              <Input
                id="enq-city"
                required
                aria-invalid={Boolean(fieldErrors.city)}
                className={
                  fieldErrors.city
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500"
                    : undefined
                }
                placeholder="e.g. Bengaluru / Pune"
                value={city}
                onChange={(e) => {
                  const val = e.target.value;
                  setCity(val);
                  setFieldError(
                    "city",
                    validateAlphaField(val, "City", Boolean(touched.city))
                  );
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, city: true }));
                  setFieldError("city", validateAlphaField(city, "City", true));
                }}
              />
              {fieldErrors.city && (
                <p className="text-xs font-medium text-red-600">
                  {fieldErrors.city}
                </p>
              )}
            </div>
          </div>

          <div
            className={`grid gap-4 ${
              showPassoutYear ? "sm:grid-cols-5" : "sm:grid-cols-4"
            }`}
          >
            <div className="space-y-1.5 sm:col-span-1">
              <Label htmlFor="enq-board">12th / 2nd PUC Board *</Label>
              <Select
                id="enq-board"
                value={board12th}
                onChange={(e) => setBoard12th(e.target.value)}
              >
                {BOARDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </Select>
            </div>
            {showPassoutYear && (
              <div className="space-y-1.5">
                <Label htmlFor="enq-passout">PUC Passout Year *</Label>
                <Select
                  id="enq-passout"
                  value={pucPassoutYear}
                  onChange={(e) => setPucPassoutYear(e.target.value)}
                >
                  {PASSOUT_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </Select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="enq-math">Mathematics Marks (%)</Label>
              <Input
                id="enq-math"
                type="text"
                inputMode="decimal"
                aria-invalid={Boolean(fieldErrors.mathMarks)}
                className={
                  fieldErrors.mathMarks
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500"
                    : undefined
                }
                placeholder="0-100"
                value={mathMarks}
                onChange={(e) => {
                  const val = e.target.value;
                  setMathMarks(val);
                  setFieldError(
                    "mathMarks",
                    validateMarksField(val, "Mathematics marks")
                  );
                }}
              />
              {fieldErrors.mathMarks && (
                <p className="text-xs font-medium text-red-600">
                  {fieldErrors.mathMarks}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="enq-physics">Physics Marks (%)</Label>
              <Input
                id="enq-physics"
                type="text"
                inputMode="decimal"
                aria-invalid={Boolean(fieldErrors.physicsMarks)}
                className={
                  fieldErrors.physicsMarks
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500"
                    : undefined
                }
                placeholder="0-100"
                value={physicsMarks}
                onChange={(e) => {
                  const val = e.target.value;
                  setPhysicsMarks(val);
                  setFieldError(
                    "physicsMarks",
                    validateMarksField(val, "Physics marks")
                  );
                }}
              />
              {fieldErrors.physicsMarks && (
                <p className="text-xs font-medium text-red-600">
                  {fieldErrors.physicsMarks}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="enq-chem">Chemistry Marks (%)</Label>
              <Input
                id="enq-chem"
                type="text"
                inputMode="decimal"
                aria-invalid={Boolean(fieldErrors.chemistryMarks)}
                className={
                  fieldErrors.chemistryMarks
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500"
                    : undefined
                }
                placeholder="0-100"
                value={chemistryMarks}
                onChange={(e) => {
                  const val = e.target.value;
                  setChemistryMarks(val);
                  setFieldError(
                    "chemistryMarks",
                    validateMarksField(val, "Chemistry marks")
                  );
                }}
              />
              {fieldErrors.chemistryMarks && (
                <p className="text-xs font-medium text-red-600">
                  {fieldErrors.chemistryMarks}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="enq-branch">Preferred Engineering Branch *</Label>
              <Select
                id="enq-branch"
                value={preferredBranch}
                onChange={(e) => setPreferredBranch(e.target.value)}
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="enq-college">Preferred College</Label>
              <Select
                id="enq-college"
                value={preferredCollegeId}
                onChange={(e) => setPreferredCollegeId(e.target.value)}
              >
                <option value="">Open to Counsellor Suggestions</option>
                {colleges.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {/* Explicit Consent */}
          <div className="space-y-1.5">
            <div
              className={`rounded-xl border p-4 ${
                fieldErrors.consentGiven
                  ? "border-red-500 bg-red-50/40"
                  : "border-stone-200 bg-stone-50"
              }`}
            >
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setConsentGiven(checked);
                    setFieldError(
                      "consentGiven",
                      checked
                        ? undefined
                        : "Please provide explicit consent before submitting your enquiry."
                    );
                  }}
                  className="mt-1 h-4 w-4 rounded border-stone-300 text-[#be123c] focus:ring-[#be123c]"
                  required
                />
                <span className="text-xs leading-relaxed text-stone-700">
                  <strong>Explicit Consent:</strong> I authorize EduPath Bengaluru
                  to collect and process my academic and contact information, and
                  to share my enquiry with verified admission counsellors and
                  relevant engineering institutions solely for admission guidance.
                  I understand that submission of this enquiry does not guarantee
                  admission.
                </span>
              </label>
            </div>
            {fieldErrors.consentGiven && (
              <p className="text-xs font-medium text-red-600">
                {fieldErrors.consentGiven}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
              <span>
                Admissions are subject to institutional eligibility &amp; seat
                availability.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button type="button" variant="outline" asChild>
                <a
                  href={getWhatsAppUrl(
                    `Hello EduPath Bengaluru, I would like admission assistance for ${preferredBranch}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  WhatsApp Enquiry
                </a>
              </Button>
              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Admission Enquiry
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
