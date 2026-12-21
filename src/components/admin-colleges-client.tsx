"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Edit3, Loader2, Plus, Trash2, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { formatINR } from "@/lib/utils";
import type { Branch, EnrichedCollege } from "@/types/database";

export function AdminCollegesClient({
  initialColleges,
  branches,
}: {
  initialColleges: EnrichedCollege[];
  branches: Branch[];
}) {
  const router = useRouter();
  const [colleges, setColleges] = useState(initialColleges);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editArea, setEditArea] = useState("");
  const [editAffiliation, setEditAffiliation] = useState("");
  const [editAccreditation, setEditAccreditation] = useState("");
  const [editStatus, setEditStatus] = useState<"sample" | "verified">("sample");

  // Fee update modal/inline state
  const [feeCollegeId, setFeeCollegeId] = useState<string | null>(null);
  const [feeBranchId, setFeeBranchId] = useState(branches[0]?.id || "");
  const [feeMqMin, setFeeMqMin] = useState("350000");
  const [feeMqMax, setFeeMqMax] = useState("650000");
  const [feeHostel, setFeeHostel] = useState("115000");

  // Add form state
  const [newName, setNewName] = useState("");
  const [newShortName, setNewShortName] = useState("");
  const [newArea, setNewArea] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newAffiliation, setNewAffiliation] = useState("VTU, Belagavi");
  const [newAccreditation, setNewAccreditation] = useState("NAAC A+");
  const [newStatus, setNewStatus] = useState<"sample" | "verified">("sample");

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/colleges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          short_name: newShortName,
          area: newArea,
          address: newAddress,
          affiliation: newAffiliation,
          accreditation: newAccreditation,
          data_status: newStatus,
          is_featured: true,
          branch_ids: branches.slice(0, 5).map((b) => b.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add college.");
      setFeedback(`Added "${data.college.name}".`);
      setNewName("");
      setNewShortName("");
      setNewArea("");
      setNewAddress("");
      setShowAdd(false);
      router.refresh();
      // Optimistically show until refresh completes
      setColleges((prev) => [
        {
          ...data.college,
          branches: branches.slice(0, 5),
          courses: [],
          fees: [],
        },
        ...prev,
      ]);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Error creating college.");
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (c: EnrichedCollege) => {
    setEditingId(c.id);
    setEditName(c.name);
    setEditArea(c.area);
    setEditAffiliation(c.affiliation);
    setEditAccreditation(c.accreditation);
    setEditStatus(c.data_status);
  };

  const saveEdit = async (id: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/colleges/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          area: editArea,
          affiliation: editAffiliation,
          accreditation: editAccreditation,
          data_status: editStatus,
        }),
      });
      if (res.ok) {
        setColleges((prev) =>
          prev.map((c) =>
            c.id === id
              ? {
                  ...c,
                  name: editName,
                  area: editArea,
                  affiliation: editAffiliation,
                  accreditation: editAccreditation,
                  data_status: editStatus,
                }
              : c
          )
        );
        setEditingId(null);
        setFeedback("College record updated.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feeCollegeId) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/colleges/${feeCollegeId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feeUpdate: {
            branch_id: feeBranchId,
            academic_year: "2025-26",
            management_annual_fee_min: Number(feeMqMin),
            management_annual_fee_max: Number(feeMqMax),
            hostel_annual_fee: Number(feeHostel),
          },
        }),
      });
      if (res.ok) {
        setFeedback("Branch fee record saved.");
        setFeeCollegeId(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/colleges/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setColleges((prev) => prev.filter((c) => c.id !== id));
        setFeedback(`Deleted "${name}".`);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && <Alert variant="info">{feedback}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-600">
          Managing <strong>{colleges.length}</strong> Bengaluru engineering
          colleges, courses, and branch fee records.
        </p>
        <Button onClick={() => setShowAdd((p) => !p)}>
          <Plus className="h-4 w-4" />
          {showAdd ? "Close Form" : "Add New College"}
        </Button>
      </div>

      {showAdd && (
        <Card className="border-[#d4d4d8]">
          <CardHeader>
            <CardTitle>Add Engineering College</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>College Full Name *</Label>
                  <Input
                    required
                    placeholder="e.g. Cambridge Institute of Technology"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Short Name *</Label>
                  <Input
                    required
                    placeholder="e.g. CIT"
                    value={newShortName}
                    onChange={(e) => setNewShortName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Bengaluru Area *</Label>
                  <Input
                    required
                    placeholder="e.g. KR Puram"
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Full Address *</Label>
                  <Input
                    required
                    placeholder="Campus Street, Bengaluru, Karnataka"
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Affiliation</Label>
                  <Input
                    value={newAffiliation}
                    onChange={(e) => setNewAffiliation(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Accreditation</Label>
                  <Input
                    value={newAccreditation}
                    onChange={(e) => setNewAccreditation(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Record Status</Label>
                  <Select
                    value={newStatus}
                    onChange={(e) =>
                      setNewStatus(e.target.value as "sample" | "verified")
                    }
                  >
                    <option value="sample">Sample Record</option>
                    <option value="verified">Verified Record</option>
                  </Select>
                </div>
              </div>

              <Button type="submit" disabled={busy}>
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Save New College
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {feeCollegeId && (
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">
              Update Branch Fee Structure
            </CardTitle>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setFeeCollegeId(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSaveFee}
              className="grid gap-4 sm:grid-cols-5 items-end"
            >
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Branch</Label>
                <Select
                  value={feeBranchId}
                  onChange={(e) => setFeeBranchId(e.target.value)}
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.code})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Tuition Min (₹)</Label>
                <Input
                  type="number"
                  value={feeMqMin}
                  onChange={(e) => setFeeMqMin(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Tuition Max (₹)</Label>
                <Input
                  type="number"
                  value={feeMqMax}
                  onChange={(e) => setFeeMqMax(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Hostel / Yr (₹)</Label>
                <Input
                  type="number"
                  value={feeHostel}
                  onChange={(e) => setFeeHostel(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={busy}>
                Save Fee
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-x-auto">
        <CardContent className="p-0">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-600">
                <th className="px-4 py-3">College</th>
                <th className="px-4 py-3">Area</th>
                <th className="px-4 py-3">Affiliation &amp; Accr.</th>
                <th className="px-4 py-3">Fee Range (CSE/Base)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {colleges.map((col) => {
                const isEditing = editingId === col.id;
                const firstFee = col.fees[0];
                return (
                  <tr key={col.id} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                        />
                      ) : (
                        <div>
                          <p className="font-bold text-[#18181b]">
                            {col.name}
                          </p>
                          <p className="text-xs text-stone-500">
                            {col.branches.length} branches · B.E. / B.Tech
                          </p>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <Input
                          value={editArea}
                          onChange={(e) => setEditArea(e.target.value)}
                        />
                      ) : (
                        col.area
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {isEditing ? (
                        <div className="space-y-1">
                          <Input
                            value={editAffiliation}
                            onChange={(e) => setEditAffiliation(e.target.value)}
                          />
                          <Input
                            value={editAccreditation}
                            onChange={(e) =>
                              setEditAccreditation(e.target.value)
                            }
                          />
                        </div>
                      ) : (
                        <>
                          <p className="font-medium">{col.affiliation}</p>
                          <p className="text-stone-500">{col.accreditation}</p>
                        </>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="text-[#be123c] font-semibold">
                        Tuition: {formatINR(firstFee?.management_annual_fee_min)} –{" "}
                        {formatINR(firstFee?.management_annual_fee_max)}
                      </p>
                      <p className="text-stone-500">
                        Hostel: {formatINR(firstFee?.hostel_annual_fee)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <Select
                          value={editStatus}
                          onChange={(e) =>
                            setEditStatus(
                              e.target.value as "sample" | "verified"
                            )
                          }
                        >
                          <option value="sample">Sample</option>
                          <option value="verified">Verified</option>
                        </Select>
                      ) : (
                        <Badge
                          variant={
                            col.data_status === "verified"
                              ? "success"
                              : "warning"
                          }
                        >
                          {col.data_status}
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        {isEditing ? (
                          <>
                            <Button
                              size="sm"
                              onClick={() => saveEdit(col.id)}
                              disabled={busy}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingId(null)}
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => startEdit(col)}
                              title="Edit college"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setFeeCollegeId(col.id)}
                            >
                              Fees
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={busy}
                              onClick={() => handleDelete(col.id, col.name)}
                              title="Delete college"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-red-600" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
