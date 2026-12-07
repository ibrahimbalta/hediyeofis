import { cn, getInitials } from "@/lib/utils";

interface AvatarProps {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "burgundy" | "gold" | "cream";
  className?: string;
}

export function Avatar({
  name,
  size = "md",
  variant = "burgundy",
  className,
}: AvatarProps) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-xs",
    lg: "h-12 w-12 text-sm",
    xl: "h-16 w-16 text-lg",
  };

  const variants = {
    burgundy: "bg-primary text-white ring-2 ring-gold/40",
    gold: "bg-gold-soft text-primary-deep ring-2 ring-gold/60",
    cream: "bg-surface-muted text-primary-deep ring-1 ring-border",
  };

  return (
    <div
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold tracking-tight select-none",
        sizes[size],
        variants[variant],
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
