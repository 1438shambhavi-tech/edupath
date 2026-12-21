"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { Branch, Profile } from "@/types/database";

export function StudentProfileForm({
  profile,
  branches,
}: {
  profile: Profile;
  branches: Branch[];
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [stateName, setStateName] = useState(profile.state || "");
  const [city, setCity] = useState(profile.city || "");
  const [board12th, setBoard12th] = useState(profile.board_12th || "CBSE");
  const [physics, setPhysics] = useState(
    profile.physics_marks !== null ? String(profile.physics_marks) : ""
  );
  const [chemistry, setChemistry] = useState(
    profile.chemistry_marks !== null ? String(profile.chemistry_marks) : ""
  );
  const [math, setMath] = useState(
    profile.math_marks !== null ? String(profile.math_marks) : ""
  );
  const [preferredBranch, setPreferredBranch] = useState(
    profile.preferred_branch || branches[0]?.name || ""
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          state: stateName,
          city,
          board_12th: board12th,
          physics_marks: physics,
          chemistry_marks: chemistry,
          math_marks: math,
          preferred_branch: preferredBranch,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update profile.");
      setMessage("Profile and academic information updated successfully.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal &amp; Academic Information</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-5">
          {message && (
            <Alert variant="success" className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {message}
            </Alert>
          )}
          {error && <Alert variant="error">{error}</Alert>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prof-name">Full Name</Label>
              <Input
                id="prof-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-email">Email (Read-only)</Label>
              <Input id="prof-email" value={profile.email} disabled />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="prof-phone">Mobile Number</Label>
              <Input
                id="prof-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-state">State</Label>
              <Input
                id="prof-state"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-city">City</Label>
              <Input
                id="prof-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="prof-board">12th / 2nd PUC Board</Label>
              <Select
                id="prof-board"
                value={board12th}
                onChange={(e) => setBoard12th(e.target.value)}
              >
                <option value="Karnataka 2nd PUC">Karnataka 2nd PUC</option>
                <option value="CBSE">CBSE</option>
                <option value="ISC">ISC</option>
                <option value="State Board">State Board</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-phy">Physics Marks (%)</Label>
              <Input
                id="prof-phy"
                type="number"
                min={0}
                max={100}
                value={physics}
                onChange={(e) => setPhysics(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-chem">Chemistry Marks (%)</Label>
              <Input
                id="prof-chem"
                type="number"
                min={0}
                max={100}
                value={chemistry}
                onChange={(e) => setChemistry(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-math">Mathematics Marks (%)</Label>
              <Input
                id="prof-math"
                type="number"
                min={0}
                max={100}
                value={math}
                onChange={(e) => setMath(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-branch">Preferred Engineering Branch</Label>
            <Select
              id="prof-branch"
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

          <Button type="submit" size="lg" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving Profile...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Profile Changes
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
