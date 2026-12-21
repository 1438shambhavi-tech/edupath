import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { createEnquiry, getEnquiries } from "@/lib/data/repository";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const enquiries =
    session.role === "admin"
      ? await getEnquiries()
      : await getEnquiries(session.userId);
  return NextResponse.json({ enquiries });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const session = await getCurrentSession();

    if (!body.student_name || !body.mobile || !body.email || !body.state || !body.city) {
      return NextResponse.json(
        { error: "Please fill in all required student contact fields." },
        { status: 400 }
      );
    }

    const studentName = String(body.student_name).trim();
    if (!/^[A-Za-z\s.'-]{2,}$/.test(studentName) || !/[A-Za-z]{2,}/.test(studentName)) {
      return NextResponse.json(
        { error: "Student name must contain letters only and no numbers." },
        { status: 400 }
      );
    }

    const mobile = String(body.mobile).trim();
    const mobileDigits = mobile.replace(/\D/g, "");
    if (/[^0-9+\s-]/.test(mobile) || mobileDigits.length < 10 || mobileDigits.length > 15) {
      return NextResponse.json(
        { error: "Contact number must contain 10 to 15 digits and no letters." },
        { status: 400 }
      );
    }

    const email = String(body.email).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const state = String(body.state).trim();
    if (!/^[A-Za-z\s.'-]{2,}$/.test(state) || !/[A-Za-z]{2,}/.test(state)) {
      return NextResponse.json(
        { error: "State must contain letters only and no numbers." },
        { status: 400 }
      );
    }

    const city = String(body.city).trim();
    if (!/^[A-Za-z\s.'-]{2,}$/.test(city) || !/[A-Za-z]{2,}/.test(city)) {
      return NextResponse.json(
        { error: "City must contain letters only and no numbers." },
        { status: 400 }
      );
    }

    const markFields = [
      { key: "math_marks", label: "Mathematics marks" },
      { key: "physics_marks", label: "Physics marks" },
      { key: "chemistry_marks", label: "Chemistry marks" },
    ] as const;
    for (const { key, label } of markFields) {
      const raw = body[key];
      if (raw !== null && raw !== undefined && raw !== "") {
        const val = Number(raw);
        if (Number.isNaN(val) || val < 0 || val > 100) {
          return NextResponse.json(
            { error: `${label} must be a number between 0 and 100.` },
            { status: 400 }
          );
        }
      }
    }

    if (!body.consent_given) {
      return NextResponse.json(
        {
          error:
            "Explicit consent is mandatory before submitting an admission enquiry.",
        },
        { status: 400 }
      );
    }

    const enquiry = await createEnquiry({
      student_profile_id: session?.userId ?? null,
      student_name: studentName,
      mobile,
      email,
      state,
      city,
      board_12th: String(body.board_12th || "CBSE").trim(),
      puc_passout_year: body.puc_passout_year
        ? String(body.puc_passout_year).trim()
        : null,
      math_marks: body.math_marks !== null && body.math_marks !== undefined ? Number(body.math_marks) : null,
      physics_marks: body.physics_marks !== null && body.physics_marks !== undefined ? Number(body.physics_marks) : null,
      chemistry_marks: body.chemistry_marks !== null && body.chemistry_marks !== undefined ? Number(body.chemistry_marks) : null,
      preferred_branch: String(body.preferred_branch || "Computer Science Engineering"),
      preferred_college_id: body.preferred_college_id || null,
      preferred_college_name: body.preferred_college_name || null,
      admission_type: "Management Quota",
      message: body.message || null,
      consent_given: Boolean(body.consent_given),
    });

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to save admission enquiry.",
      },
      { status: 400 }
    );
  }
}
