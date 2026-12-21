"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/database";

interface NavbarProps {
  sessionUser?: {
    fullName: string;
    role: UserRole;
  } | null;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/colleges", label: "Colleges" },
  { href: "/admissions", label: "Admissions" },
  { href: "/courses", label: "Courses" },
  { href: "/fees", label: "Fees" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ sessionUser }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
      setMobileOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#e4e4e7] bg-[#fafafa]/95 backdrop-blur-md">
      {/* Subtle Top Strip */}
      <div className="bg-[#18181b] px-4 py-1.5 text-center text-[11px] font-medium text-[#f4f4f5] sm:text-xs">
        <span>
          Bengaluru Engineering Admissions Desk — B.E./B.Tech Guidance Across
          India
        </span>
      </div>

      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#18181b] text-[#fafafa] transition-colors group-hover:bg-[#be123c]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="font-display block text-lg font-bold tracking-tight text-[#18181b]">
              EduPath <span className="text-[#be123c]">Bengaluru</span>
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "whitespace-nowrap rounded-lg px-2 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "text-[#be123c] font-semibold bg-[#f4f4f5]"
                    : "text-stone-700 hover:text-[#18181b] hover:bg-[#f4f4f5]/60"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {sessionUser ? (
            <>
              <Button asChild variant="outline" size="sm">
                <Link
                  href={
                    sessionUser.role === "admin"
                      ? "/admin/dashboard"
                      : "/student/dashboard"
                  }
                >
                  {sessionUser.role === "admin" ? (
                    <ShieldCheck className="h-4 w-4 text-[#be123c]" />
                  ) : (
                    <LayoutDashboard className="h-4 w-4 text-[#be123c]" />
                  )}
                  <span>
                    {sessionUser.role === "admin" ? "Admin Panel" : "Dashboard"}
                  </span>
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                disabled={signingOut}
              >
                <LogOut className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Logout</span>
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Get Guidance</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-[#d4d4d8] bg-white p-2 text-[#18181b] lg:hidden cursor-pointer"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e4e4e7] bg-[#fafafa] px-4 py-4 shadow-lg lg:hidden">
          <div className="grid gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium",
                    active
                      ? "bg-[#f4f4f5] text-[#be123c] font-semibold"
                      : "text-stone-700 hover:bg-[#f4f4f5]/60"
                  )}
                >
                  <span>{link.label}</span>
                  <ChevronRight className="h-4 w-4 text-stone-400" />
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-[#e4e4e7] pt-4">
            {sessionUser ? (
              <>
                <Button asChild variant="outline" className="w-full justify-center">
                  <Link
                    href={
                      sessionUser.role === "admin"
                        ? "/admin/dashboard"
                        : "/student/dashboard"
                    }
                    onClick={() => setMobileOpen(false)}
                  >
                    {sessionUser.role === "admin"
                      ? "Open Admin Dashboard"
                      : "Open Student Dashboard"}
                  </Link>
                </Button>
                <Button
                  variant="secondary"
                  className="w-full justify-center"
                  onClick={handleSignOut}
                  disabled={signingOut}
                >
                  Sign Out ({sessionUser.fullName})
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline">
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    Sign in
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    Register
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
