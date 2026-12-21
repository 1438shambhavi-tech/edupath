import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentSession } from "@/lib/auth";
import { getStudents } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Admin — Student Management",
};

export default async function AdminStudentsPage() {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    redirect("/login");
  }

  const students = await getStudents();

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#18181b] sm:text-3xl">
          Registered Students
        </h1>
      </div>

      <AdminNav />

      <Card className="overflow-x-auto">
        <CardHeader>
          <CardTitle>Student Directory ({students.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-600">
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Email &amp; Phone</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">12th Board &amp; PCM</th>
                <th className="px-4 py-3">Preferred Branch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {students.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-stone-500"
                  >
                    No registered students found yet.
                  </td>
                </tr>
              ) : (
                students.map((st) => (
                  <tr key={st.id} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3.5 font-bold text-[#18181b]">
                      {st.full_name}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p>{st.email}</p>
                      <p className="text-stone-500">{st.phone || "—"}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {st.city || "—"}, {st.state || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p>{st.board_12th || "—"}</p>
                      <p className="text-stone-500">
                        P:{st.physics_marks ?? "—"} C:{st.chemistry_marks ?? "—"}{" "}
                        M:{st.math_marks ?? "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {st.preferred_branch || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
