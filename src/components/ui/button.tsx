import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#be123c] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#be123c] text-white shadow-sm hover:bg-[#9f1239] active:scale-[0.99]",
        navy: "bg-[#18181b] text-[#fafafa] shadow-sm hover:bg-[#27272a] active:scale-[0.99]",
        secondary:
          "bg-[#f4f4f5] text-[#18181b] hover:bg-[#e4e4e7] border border-[#e4e4e7]",
        outline:
          "border border-[#d4d4d8] bg-white text-[#18181b] hover:bg-[#fafafa] hover:border-[#18181b]",
        ghost: "text-[#18181b] hover:bg-[#f4f4f5]",
        destructive: "bg-red-700 text-white hover:bg-red-800",
        success: "bg-[#059669] text-white hover:bg-[#047857]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
