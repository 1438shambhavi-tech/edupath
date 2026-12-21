import * as React from "react";
import { cn } from "@/lib/utils";

export function Alert({
  className,
  variant = "info",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "info" | "warning" | "success" | "error";
}) {
  const styles = {
    info: "bg-[#f4f4f5] border-[#d4d4d8] text-[#18181b]",
    warning: "bg-[#fdf5e9] border-[#eed6b2] text-[#7c3f12]",
    success: "bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]",
    error: "bg-red-50 border-red-200 text-red-900",
  };
  return (
    <div
      role="alert"
      className={cn(
        "rounded-xl border p-4 text-sm leading-relaxed",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
