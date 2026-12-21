"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [stateName, setStateName] = useState("");
  const [city, setCity] = useState("");
  const [board12th, setBoard12th] = useState("CBSE");
  const [preferredBranch, setPreferredBranch] = useState(
    "Computer Science Engineering"
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          phone,
          state: stateName,
          city,
          board12th,
          preferredBranch,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed.");
      }
      if (data.needsEmailConfirmation) {
        setInfo(
          "Registration successful! Please check your email inbox to confirm your account before signing in."
        );
        return;
      }
      router.push("/student/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-12 sm:px-8">
      <Card className="border-stone-200 shadow-lg">
        <CardHeader className="border-b border-stone-100 bg-stone-50/70 rounded-t-2xl">
          <CardTitle className="text-2xl">
            Student Registration — EduPath Bengaluru
          </CardTitle>
          <p className="text-sm text-stone-600">
            Create your account to shortlist Bengaluru engineering colleges, save
            preferences, and track admission enquiries.
          </p>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <Alert variant="error">{error}</Alert>}
            {info && <Alert variant="success">{info}</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">Student Full Name *</Label>
                <Input
                  id="reg-name"
                  required
                  placeholder="e.g. Rohan Kulkarni"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-phone">Mobile Number</Label>
                <Input
                  id="reg-phone"
                  type="tel"
                  placeholder="+91 98450 00000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email Address *</Label>
                <Input
                  id="reg-email"
                  type="email"
                  required
                  placeholder="student@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-pass">Password (min 6 chars) *</Label>
                <Input
                  id="reg-pass"
                  type="password"
                  minLength={6}
                  required
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="reg-state">State</Label>
                <Input
                  id="reg-state"
                  placeholder="Karnataka / Delhi"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-city">City</Label>
                <Input
                  id="reg-city"
                  placeholder="Bengaluru / Patna"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-board">12th / 2nd PUC Board</Label>
                <Select
                  id="reg-board"
                  value={board12th}
                  onChange={(e) => setBoard12th(e.target.value)}
                >
                  <option value="Karnataka 2nd PUC">Karnataka 2nd PUC</option>
                  <option value="CBSE">CBSE</option>
                  <option value="ISC">ISC</option>
                  <option value="State Board">State Board</option>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-branch">Preferred Engineering Branch</Label>
              <Select
                id="reg-branch"
                value={preferredBranch}
                onChange={(e) => setPreferredBranch(e.target.value)}
              >
                <option value="Computer Science Engineering">CSE</option>
                <option value="Information Science Engineering">ISE</option>
                <option value="Artificial Intelligence and Machine Learning">
                  AI &amp; ML
                </option>
                <option value="Electronics and Communication Engineering">
                  ECE
                </option>
                <option value="Electrical and Electronics Engineering">
                  EEE
                </option>
                <option value="Mechanical Engineering">Mechanical</option>
                <option value="Civil Engineering">Civil</option>
                <option value="Data Science">Data Science</option>
              </Select>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Create Student Account
                </>
              )}
            </Button>

            <p className="text-center text-xs text-stone-600">
              Already registered?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#be123c] hover:underline"
              >
                Login here
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
