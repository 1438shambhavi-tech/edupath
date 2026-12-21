"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Save } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { getWhatsAppUrl } from "@/lib/utils";
import type {
  AdmissionEnquiry,
  Counsellor,
  EnquiryFollowup,
  EnquiryStatus,
} from "@/types/database";

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  "New",
  "Contacted",
  "Counselling Scheduled",
  "In Progress",
  "Converted",
  "Closed",
];

export function AdminEnquiriesClient({
  initialEnquiries,
  counsellors,
  initialFollowups,
}: {
  initialEnquiries: AdmissionEnquiry[];
  counsellors: Counsellor[];
  initialFollowups: EnquiryFollowup[];
}) {
  const router = useRouter();
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [followups, setFollowups] = useState(initialFollowups);
  const [statusFilter, setStatusFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const branches = useMemo(
    () =>
      Array.from(new Set(enquiries.map((e) => e.preferred_branch))).sort(),
    [enquiries]
  );

  const filtered = useMemo(() => {
    return enquiries.filter((e) => {
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (branchFilter !== "all" && e.preferred_branch !== branchFilter)
        return false;
      return true;
    });
  }, [enquiries, statusFilter, branchFilter]);

  const handleSave = async (
    enq: AdmissionEnquiry,
    nextStatus: EnquiryStatus,
    nextCounsellorId: string
  ) => {
    setBusyId(enq.id);
    setNotice(null);
    const note = notesById[enq.id] || "";
    try {
      const res = await fetch(`/api/enquiries/${enq.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          assigned_counsellor_id: nextCounsellorId || null,
          followup_note: note,
        }),
      });
      if (res.ok) {
        setEnquiries((prev) =>
          prev.map((item) =>
            item.id === enq.id
              ? {
                  ...item,
                  status: nextStatus,
                  assigned_counsellor_id: nextCounsellorId || null,
                }
              : item
          )
        );
        if (note.trim()) {
          setFollowups((prev) => [
            {
              id: `fup-${Date.now()}`,
              enquiry_id: enq.id,
              author_id: null,
              author_name: "Admin Counsellor",
              note: note.trim(),
              status_at_note: nextStatus,
              created_at: new Date().toISOString(),
            },
            ...prev,
          ]);
          setNotesById((prev) => ({ ...prev, [enq.id]: "" }));
        }
        setNotice(`Updated enquiry ${enq.enquiry_code}.`);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {notice && <Alert variant="success">{notice}</Alert>}

      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-stone-200 bg-white p-4">
        <div className="space-y-1.5 w-48">
          <Label>Filter by Status</Label>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            {ENQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5 w-64">
          <Label>Filter by Branch</Label>
          <Select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
          >
            <option value="all">All Branches</option>
            {branches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </Select>
        </div>

        <p className="text-xs text-stone-500 ml-auto">
          Showing <strong>{filtered.length}</strong> of {enquiries.length}{" "}
          enquiries
        </p>
      </div>

      <div className="space-y-4">
        {filtered.map((enq) => {
          const enqNotes = followups.filter((f) => f.enquiry_id === enq.id);
          const waUrl = getWhatsAppUrl(
            `Hello ${enq.student_name}, regarding your EduPath Bengaluru enquiry (${enq.enquiry_code}) for ${enq.preferred_branch}.`
          );

          return (
            <EnquiryAdminRow
              key={enq.id}
              enq={enq}
              counsellors={counsellors}
              notes={enqNotes}
              noteDraft={notesById[enq.id] || ""}
              onNoteChange={(val) =>
                setNotesById((prev) => ({ ...prev, [enq.id]: val }))
              }
              busy={busyId === enq.id}
              onSave={(st, cid) => handleSave(enq, st, cid)}
              waUrl={waUrl}
            />
          );
        })}
      </div>
    </div>
  );
}

function EnquiryAdminRow({
  enq,
  counsellors,
  notes,
  noteDraft,
  onNoteChange,
  busy,
  onSave,
  waUrl,
}: {
  enq: AdmissionEnquiry;
  counsellors: Counsellor[];
  notes: EnquiryFollowup[];
  noteDraft: string;
  onNoteChange: (v: string) => void;
  busy: boolean;
  onSave: (status: EnquiryStatus, counsellorId: string) => void;
  waUrl: string;
}) {
  const [status, setStatus] = useState<EnquiryStatus>(enq.status);
  const [counsellorId, setCounsellorId] = useState(
    enq.assigned_counsellor_id || ""
  );

  return (
    <Card>
      <CardHeader className="border-b border-stone-100 bg-stone-50/60 rounded-t-2xl py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-sm font-extrabold text-[#be123c]">
              {enq.enquiry_code}
            </span>
            <CardTitle className="text-base">{enq.student_name}</CardTitle>
            <Badge variant="default">Direct Admission</Badge>
            <Badge variant={enq.consent_given ? "success" : "warning"}>
              {enq.consent_given ? "Consent Verified" : "No Consent"}
            </Badge>
          </div>
          <span className="text-xs text-stone-500">
            {new Date(enq.created_at).toLocaleString("en-IN")}
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-4">
        <div className="grid gap-3 text-xs text-stone-700 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="text-stone-500 block">Contact</span>
            <strong>{enq.mobile}</strong> · {enq.email}
          </div>
          <div>
            <span className="text-stone-500 block">Location &amp; Board</span>
            {enq.city}, {enq.state} ({enq.board_12th})
          </div>
          <div>
            <span className="text-stone-500 block">12th PCM Marks</span>
            M: {enq.math_marks ?? "—"} · P: {enq.physics_marks ?? "—"} · C:{" "}
            {enq.chemistry_marks ?? "—"}
          </div>
          <div>
            <span className="text-stone-500 block">Preference</span>
            <strong>{enq.preferred_branch}</strong>
            <br />
            {enq.preferred_college_name || "Open to suggestions"}
          </div>
        </div>

        {enq.message && (
          <p className="rounded-xl bg-stone-50 p-3 text-xs text-stone-700">
            <strong>Student Note:</strong> {enq.message}
          </p>
        )}

        <div className="grid gap-3 border-t border-stone-100 pt-4 sm:grid-cols-4 items-end">
          <div className="space-y-1">
            <Label>Enquiry Status</Label>
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as EnquiryStatus)}
            >
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1">
            <Label>Assign Counsellor</Label>
            <Select
              value={counsellorId}
              onChange={(e) => setCounsellorId(e.target.value)}
            >
              <option value="">Unassigned</option>
              {counsellors.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <Label>Add Follow-Up Note</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Log call summary or next step..."
                value={noteDraft}
                onChange={(e) => onNoteChange(e.target.value)}
              />
              <Button
                type="button"
                disabled={busy}
                onClick={() => onSave(status, counsellorId)}
              >
                <Save className="h-4 w-4" />
                Save
              </Button>
              <Button type="button" variant="outline" asChild>
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                </a>
              </Button>
            </div>
          </div>
        </div>

        {notes.length > 0 && (
          <div className="space-y-1.5 pt-2">
            {notes.map((n) => (
              <div
                key={n.id}
                className="rounded-lg bg-[#fff1f2]/65 px-3 py-2 text-xs text-stone-700"
              >
                <strong className="text-[#18181b]">{n.author_name}</strong> (
                {n.status_at_note}): {n.note}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
