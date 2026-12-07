import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight transition-colors",
  {
    variants: {
      variant: {
        default: "bg-surface-muted text-foreground border border-border",
        burgundy: "bg-primary text-white border border-primary-deep",
        gold: "bg-gold-soft text-gold-dark border border-gold/50",
        success: "bg-success-soft text-success border border-success/25",
        warning: "bg-warning-soft text-[#9a6a16] border border-warning/35",
        error: "bg-error-soft text-error border border-error/25",
        outline: "bg-transparent text-foreground border border-border-strong",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
