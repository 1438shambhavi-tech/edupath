"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Loader2, LogIn, ShieldCheck, UserCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLogin = async (payload: {
    email?: string;
    password?: string;
    demoRole?: "student" | "admin";
  }) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed.");
      }
      const role = data.user?.role;
      router.push(role === "admin" ? "/admin/dashboard" : "/student/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin({ email, password });
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-6 py-14 sm:px-8">
      <Card className="border-stone-200 shadow-lg">
        <CardHeader className="space-y-2 text-center border-b border-stone-100 bg-stone-50/60 rounded-t-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#18181b] text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Sign In to EduPath Bengaluru</CardTitle>
          <p className="text-xs text-stone-600">
            Access your Student Dashboard, saved colleges, and admission
            enquiry tracker.
          </p>
        </CardHeader>
        <CardContent className="p-6 space-y-5">
          {error && <Alert variant="error">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email Address</Label>
              <Input
                id="login-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Login
                </>
              )}
            </Button>
          </form>

          {/* Instant Demo Access */}
          <div className="rounded-xl border border-[#e4e4e7] bg-[#fff1f2]/75 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-[#18181b]">
                Demo Mode Quick Access
              </span>
              <Badge variant="default">Preview Ready</Badge>
            </div>
            <p className="text-xs text-stone-600">
              Explore the full Student &amp; Admin dashboards immediately when
              Supabase Auth keys are not yet configured:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={() => performLogin({ demoRole: "student" })}
              >
                <UserCheck className="h-3.5 w-3.5 text-[#be123c]" />
                Demo Student
              </Button>
              <Button
                type="button"
                variant="navy"
                size="sm"
                disabled={loading}
                onClick={() => performLogin({ demoRole: "admin" })}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Demo Admin
              </Button>
            </div>
          </div>

          <p className="text-center text-xs text-stone-600">
            New to EduPath Bengaluru?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#be123c] hover:underline"
            >
              Create a free student account
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
