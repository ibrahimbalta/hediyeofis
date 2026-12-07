import React from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-surface-muted/90",
        className
      )}
    />
  );
}

export function LoadingState({ message = "Yükleniyor..." }: { message?: string }) {
  return (
    <div className="py-16 flex flex-col items-center justify-center gap-3 text-muted">
      <Loader2 className="h-7 w-7 animate-spin text-primary" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-border-strong bg-background/60 p-10 text-center flex flex-col items-center gap-3",
        className
      )}
    >
      {icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-primary/70">
          {icon}
        </div>
      )}
      <div className="space-y-1 max-w-md">
        <h3 className="text-base font-bold text-foreground">{title}</h3>
        {description && <p className="text-sm text-muted leading-relaxed">{description}</p>}
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Bir sorun oluştu",
  message,
  action,
}: {
  title?: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-error/25 bg-error-soft p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-error shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-error">{title}</p>
          <p className="text-xs text-foreground/80">{message}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
