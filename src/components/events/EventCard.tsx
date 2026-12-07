import Link from "next/link";
import { ArrowRight, CalendarDays, Gift, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { formatBudgetTR, formatDateTR } from "@/lib/format";
import { getEventTheme } from "@/modules/events/themes";

export interface EventCardProps {
  id: string;
  title: string;
  description?: string | null;
  type?: string | null;
  status: string;
  eventDate: string | Date;
  minBudget: number;
  maxBudget: number;
  currency?: string;
  joinedCount: number;
  totalMembers?: number;
  actionLabel?: string;
  actionHref?: string;
}

const STATUS_BADGE_MAP: Record<
  string,
  { label: string; variant: "default" | "burgundy" | "gold" | "success" | "warning" | "error" }
> = {
  DRAFT: { label: "Taslak", variant: "default" },
  OPEN: { label: "Katılıma Açık", variant: "gold" },
  DRAWN: { label: "Çekiliş Tamamlandı", variant: "burgundy" },
  COMPLETED: { label: "Etkinlik Sonlandı", variant: "success" },
  CANCELLED: { label: "İptal Edildi", variant: "error" },
};

export function EventCard({
  id,
  title,
  description,
  type,
  status,
  eventDate,
  minBudget,
  maxBudget,
  currency = "TRY",
  joinedCount,
  totalMembers,
  actionLabel = "Detayları Gör",
  actionHref,
}: EventCardProps) {
  const meta = STATUS_BADGE_MAP[status] ?? { label: status, variant: "default" as const };
  const theme = getEventTheme(type);
  const progress =
    totalMembers && totalMembers > 0
      ? Math.min(100, Math.round((joinedCount / totalMembers) * 100))
      : joinedCount > 0
        ? 100
        : 0;

  return (
    <Card interactive className="flex flex-col justify-between overflow-hidden">
      <div>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
              <Gift className="h-3.5 w-3.5" />
              {theme.shortLabel}
            </span>
            <Badge variant={meta.variant}>{meta.label}</Badge>
          </div>
          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-primary-deep leading-snug pt-1">
            {title}
          </h3>
          {description && (
            <p className="text-xs text-muted line-clamp-2 leading-relaxed">
              {description}
            </p>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-background p-2.5 border border-border">
              <div className="flex items-center gap-1.5 text-muted text-[11px]">
                <Wallet className="h-3.5 w-3.5 text-gold-dark" />
                Bütçe
              </div>
              <div className="font-semibold text-foreground mt-0.5 tabular-nums">
                {formatBudgetTR(minBudget, maxBudget, currency)}
              </div>
            </div>
            <div className="rounded-xl bg-background p-2.5 border border-border">
              <div className="flex items-center gap-1.5 text-muted text-[11px]">
                <CalendarDays className="h-3.5 w-3.5 text-primary" />
                Teslim Günü
              </div>
              <div className="font-semibold text-foreground mt-0.5">
                {formatDateTR(eventDate)}
              </div>
            </div>
          </div>

          <ProgressBar
            value={progress}
            tone={status === "COMPLETED" ? "success" : status === "DRAWN" ? "primary" : "gold"}
            label={
              totalMembers
                ? `Katılım: ${joinedCount} / ${totalMembers} çalışan`
                : `Katılımcı: ${joinedCount} çalışan`
            }
            showPercent={Boolean(totalMembers)}
          />
        </CardContent>
      </div>

      <CardFooter>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted tabular-nums">
          <Users className="h-3.5 w-3.5" />
          {joinedCount} katılımcı
        </span>
        <Link
          href={actionHref ?? `/etkinlikler/${id}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardFooter>
    </Card>
  );
}
