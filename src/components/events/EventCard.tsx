"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, Gift, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { useI18n } from "@/components/i18n/I18nProvider";
import { formatBudgetTR, formatDateTR } from "@/lib/format";
import { getLocalizedEventTheme } from "@/modules/events/themes";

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
  actionLabel,
  actionHref,
}: EventCardProps) {
  const { locale } = useI18n();
  const theme = getLocalizedEventTheme(type, locale);

  const ui =
    locale === "tr"
      ? {
          statuses: {
            DRAFT: "Taslak",
            OPEN: "Katılıma Açık",
            DRAWN: "Çekiliş Tamamlandı",
            COMPLETED: "Etkinlik Sonlandı",
            CANCELLED: "İptal Edildi",
          } as Record<string, string>,
          budget: "Bütçe",
          giftDay: "Teslim Günü",
          progress: totalMembers
            ? `Katılım: ${joinedCount} / ${totalMembers} çalışan`
            : `Katılımcı: ${joinedCount} çalışan`,
          participants: `${joinedCount} katılımcı`,
          defaultAction: "Detayları Gör",
        }
      : locale === "de"
        ? {
            statuses: {
              DRAFT: "Entwurf",
              OPEN: "Offen",
              DRAWN: "Ausgelost",
              COMPLETED: "Beendet",
              CANCELLED: "Abgesagt",
            } as Record<string, string>,
            budget: "Budget",
            giftDay: "Geschenketag",
            progress: totalMembers
              ? `Teilnahme: ${joinedCount} / ${totalMembers} Pers.`
              : `Teilnehmende: ${joinedCount}`,
            participants: `${joinedCount} Teilnehmende`,
            defaultAction: "Details ansehen",
          }
        : {
            statuses: {
              DRAFT: "Draft",
              OPEN: "Open to Join",
              DRAWN: "Draw Completed",
              COMPLETED: "Completed",
              CANCELLED: "Cancelled",
            } as Record<string, string>,
            budget: "Budget",
            giftDay: "Gift Day",
            progress: totalMembers
              ? `Joined: ${joinedCount} / ${totalMembers} employees`
              : `Participants: ${joinedCount}`,
            participants: `${joinedCount} participants`,
            defaultAction: "View Details",
          };

  const variantMap: Record<
    string,
    "default" | "burgundy" | "gold" | "success" | "warning" | "error"
  > = {
    DRAFT: "default",
    OPEN: "gold",
    DRAWN: "burgundy",
    COMPLETED: "success",
    CANCELLED: "error",
  };

  const progress =
    totalMembers && totalMembers > 0
      ? Math.min(100, Math.round((joinedCount / totalMembers) * 100))
      : joinedCount > 0
        ? 100
        : 0;

  return (
    <Card interactive className="flex flex-col justify-between overflow-hidden">
      <div>
        <CardHeader className="p-4 sm:p-6 pb-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold-dark min-w-0 truncate">
              <Gift className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{theme.shortLabel}</span>
            </span>
            <Badge variant={variantMap[status] ?? "default"} className="shrink-0">
              {ui.statuses[status] ?? status}
            </Badge>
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

        <CardContent className="px-4 sm:px-6 pb-4 space-y-3.5">
          <div className="grid grid-cols-2 items-stretch gap-2.5 text-xs">
            <div className="rounded-xl bg-background p-2.5 border border-border min-w-0">
              <div className="flex items-center gap-1.5 text-muted text-[11px]">
                <Wallet className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                <span className="truncate">{ui.budget}</span>
              </div>
              <div className="font-semibold text-foreground mt-0.5 tabular-nums truncate">
                {formatBudgetTR(minBudget, maxBudget, currency)}
              </div>
            </div>
            <div className="rounded-xl bg-background p-2.5 border border-border min-w-0">
              <div className="flex items-center gap-1.5 text-muted text-[11px]">
                <CalendarDays className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate">{ui.giftDay}</span>
              </div>
              <div className="font-semibold text-foreground mt-0.5 truncate">
                {formatDateTR(eventDate)}
              </div>
            </div>
          </div>

          <ProgressBar
            value={progress}
            tone={status === "COMPLETED" ? "success" : status === "DRAWN" ? "primary" : "gold"}
            label={ui.progress}
            showPercent={Boolean(totalMembers)}
          />
        </CardContent>
      </div>

      <CardFooter>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted tabular-nums">
          <Users className="h-3.5 w-3.5" />
          {ui.participants}
        </span>
        <Link
          href={actionHref ?? `/etkinlikler/${id}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
        >
          {actionLabel ?? ui.defaultAction}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardFooter>
    </Card>
  );
}
