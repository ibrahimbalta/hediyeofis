import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number; // 0-100
  label?: string;
  showPercent?: boolean;
  tone?: "primary" | "gold" | "success";
  className?: string;
}

export function ProgressBar({
  value,
  label,
  showPercent = false,
  tone = "primary",
  className,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const fillClass =
    tone === "success"
      ? "bg-success"
      : tone === "gold"
        ? "bg-gold"
        : "bg-primary";

  return (
    <div className={cn("space-y-1.5", className)}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-xs">
          {label && <span className="font-medium text-muted">{label}</span>}
          {showPercent && (
            <span className="font-semibold text-foreground tabular-nums">
              %{clamped}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-surface-muted"
      >
        <div
          className={cn("h-full rounded-full transition-all duration-500 ease-out", fillClass)}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
