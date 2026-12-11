"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold tracking-[-0.005em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.985] select-none cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-white shadow-[0_1px_2px_rgba(84,19,41,0.18)] hover:bg-primary-deep hover:shadow-[0_4px_12px_rgba(84,19,41,0.22)]",
        accent:
          "bg-accent text-white shadow-[0_1px_2px_rgba(197,45,73,0.2)] hover:bg-accent-hover hover:shadow-[0_4px_12px_rgba(197,45,73,0.24)]",
        gold:
          "bg-gold text-primary-deep shadow-[0_1px_2px_rgba(84,19,41,0.12)] hover:bg-[#cca95c] hover:shadow-[0_4px_12px_rgba(166,133,60,0.24)] font-bold",
        secondary:
          "bg-surface-muted text-foreground border border-border hover:bg-[#ece3d6] hover:border-border-strong",
        outline:
          "bg-surface text-foreground border border-border hover:bg-surface-muted/80 hover:border-border-strong shadow-[0_1px_2px_rgba(48,35,42,0.03)]",
        ghost:
          "text-foreground/80 hover:bg-surface-muted hover:text-foreground",
        danger:
          "bg-error text-white shadow-[0_1px_2px_rgba(214,75,92,0.2)] hover:bg-[#be3c4d] hover:shadow-[0_4px_12px_rgba(214,75,92,0.24)]",
      },
      size: {
        sm: "h-9 px-3.5 text-xs rounded-xl",
        md: "h-10 px-4.5 text-sm rounded-xl",
        lg: "h-11 sm:h-12 px-6 text-sm rounded-xl",
        icon: "h-10 w-10 p-0 rounded-xl",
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
