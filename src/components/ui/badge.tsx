import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#f4f4f5] text-[#18181b] border border-[#e4e4e7]",
        navy: "bg-[#18181b] text-[#fafafa]",
        secondary: "bg-stone-100 text-stone-700 border border-stone-200",
        success: "bg-[#ecfdf5] text-[#065f46] border border-[#a7f3d0]",
        warning: "bg-[#fdf3e6] text-[#92400e] border border-[#f3d9b1]",
        destructive: "bg-red-50 text-red-800 border border-red-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
