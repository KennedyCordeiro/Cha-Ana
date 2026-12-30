import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#5B7065] text-white",
        available:
          "border-[#5B7065]/25 bg-[#5B7065]/10 text-[#43544B]",
        reserved:
          "border-[#E6DFD5] bg-[#F4F1EB] text-[#706A63]",
        mine:
          "border-[#C86D51]/30 bg-[#C86D51]/15 text-[#A45238]",
        outline:
          "border-[#E6DFD5] bg-[#FAF9F6] text-[#5B554E]",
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
