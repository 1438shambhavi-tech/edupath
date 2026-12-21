"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, LayoutDashboard, UserCog } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/student/dashboard", label: "Dashboard Overview", icon: LayoutDashboard },
  { href: "/student/profile", label: "Academic Profile", icon: UserCog },
  { href: "/student/my-enquiries", label: "My Enquiries & Counselling", icon: ClipboardList },
];

export function StudentNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-2 border-b border-[#e4e4e7] pb-4">
      {LINKS.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition",
              active
                ? "bg-[#18181b] text-[#fafafa] shadow-sm"
                : "bg-white text-stone-700 border border-[#e4e4e7] hover:bg-[#f4f4f5]"
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
