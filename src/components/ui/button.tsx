"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99] cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-white shadow-sm hover:bg-primary-deep hover:shadow",
        accent:
          "bg-accent text-white shadow-sm hover:bg-accent-hover hover:shadow",
        gold:
          "bg-gold text-primary-deep shadow-sm hover:bg-[#cca95c] font-bold",
        secondary:
          "bg-surface-muted text-foreground border border-border hover:bg-[#ece3d6]",
        outline:
          "bg-surface text-foreground border border-border hover:bg-surface-muted hover:border-border-strong",
        ghost:
          "text-foreground/80 hover:bg-surface-muted hover:text-foreground",
        danger:
          "bg-error text-white shadow-sm hover:bg-[#be3c4d]",
      },
      size: {
        sm: "h-9 px-3.5 text-xs rounded-lg",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-sm",
        icon: "h-9 w-9 p-0 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
