"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Plus } from "lucide-react";
import { EventCard } from "@/components/events/EventCard";
import { EmptyState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";
import { EVENT_THEME_LIST, getLocalizedEventTheme } from "@/modules/events/themes";

export interface EventCenterItem {
  id: string;
  title: string;
  description: string | null;
  type: string;
  status: string;
  eventDate: string;
  minBudget: number;
  maxBudget: number;
  currency: string;
  joinedCount: number;
}

export function EventCenterClient({
  events,
  totalMembers,
  canCreate,
}: {
  events: EventCenterItem[];
  totalMembers: number;
  canCreate: boolean;
}) {
  const { locale } = useI18n();
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  const ui =
    locale === "tr"
      ? {
          eyebrow: "Surprillo Etkinlik Merkezi",
          title: "Tüm Şirket Etkinlikleri",
          subtitle: "Yılbaşı, doğum günü, takdir günü ve ekip sürprizlerini tek merkezden takip edin.",
          createBtn: "Yeni Etkinlik Oluştur",
          allTypes: "Tüm Türler",
          statuses: [
            { value: "ALL", label: "Tümü" },
            { value: "OPEN", label: "Katılıma Açık" },
            { value: "DRAWN", label: "Çekiliş Tamamlandı" },
            { value: "COMPLETED", label: "Sonlandı" },
          ],
          emptyTitle: "Bu filtreyle eşleşen etkinlik yok",
          emptyDesc: "Filtreleri sıfırlayabilir veya yeni bir hediyeleşme etkinliği oluşturabilirsiniz.",
          emptyCta: "Etkinlik Oluştur",
        }
      : locale === "de"
        ? {
            eyebrow: "Surprillo Event-Zentrale",
            title: "Alle Firmen-Events",
            subtitle: "Verwalten Sie Wichteln, Geburtstage, Wertschätzungstage und Team-Überraschungen zentral.",
            createBtn: "Neues Event erstellen",
            allTypes: "Alle Typen",
            statuses: [
              { value: "ALL", label: "Alle" },
              { value: "OPEN", label: "Offen" },
              { value: "DRAWN", label: "Ausgelost" },
              { value: "COMPLETED", label: "Beendet" },
            ],
            emptyTitle: "Keine Events für diesen Filter",
            emptyDesc: "Setzen Sie die Filter zurück oder erstellen Sie ein neues Event.",
            emptyCta: "Event erstellen",
          }
        : {
            eyebrow: "Surprillo Event Center",
            title: "All Company Events",
            subtitle: "Manage Secret Santa, birthdays, appreciation days, and team surprises in one hub.",
            createBtn: "Create New Event",
            allTypes: "All Types",
            statuses: [
              { value: "ALL", label: "All" },
              { value: "OPEN", label: "Open to Join" },
              { value: "DRAWN", label: "Draw Completed" },
              { value: "COMPLETED", label: "Completed" },
            ],
            emptyTitle: "No events match this filter",
            emptyDesc: "Reset your filters or launch a new corporate gift exchange event.",
            emptyCta: "Create Event",
          };

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      if (selectedType !== "ALL" && ev.type !== selectedType) return false;
      if (selectedStatus !== "ALL" && ev.status !== selectedStatus) return false;
      return true;
    });
  }, [events, selectedType, selectedStatus]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
            {ui.eyebrow}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
            {ui.title}
          </h1>
          <p className="text-sm text-muted mt-0.5">{ui.subtitle}</p>
        </div>
        {canCreate && (
          <Link
            href="/etkinlikler/yeni"
            className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-deep transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4" />
            {ui.createBtn}
          </Link>
        )}
      </div>

      {/* Filter Chips */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 items-stretch sm:flex sm:flex-wrap gap-2">
          {ui.statuses.map((sf) => (
            <button
              key={sf.value}
              type="button"
              onClick={() => setSelectedStatus(sf.value)}
              className={`min-h-10 rounded-xl sm:rounded-full px-3 py-2 text-xs font-semibold text-center truncate transition-colors cursor-pointer ${
                selectedStatus === sf.value
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface border border-border text-foreground hover:bg-surface-muted"
              }`}
            >
              {sf.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 -mx-1 px-1">
          <button
            type="button"
            onClick={() => setSelectedType("ALL")}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              selectedType === "ALL"
                ? "bg-gold text-primary-deep"
                : "bg-background border border-border text-muted hover:text-foreground"
            }`}
          >
            {ui.allTypes}
          </button>
          {EVENT_THEME_LIST.map((theme) => {
            const loc = getLocalizedEventTheme(theme.type, locale);
            return (
              <button
                key={theme.type}
                type="button"
                onClick={() => setSelectedType(theme.type)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  selectedType === theme.type
                    ? "bg-gold text-primary-deep"
                    : "bg-background border border-border text-muted hover:text-foreground"
                }`}
              >
                {loc.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title={ui.emptyTitle}
          description={ui.emptyDesc}
          action={
            canCreate ? (
              <Link
                href="/etkinlikler/yeni"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                {ui.emptyCta}
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((ev) => (
            <EventCard
              key={ev.id}
              id={ev.id}
              title={ev.title}
              description={ev.description}
              type={ev.type}
              status={ev.status}
              eventDate={ev.eventDate}
              minBudget={ev.minBudget}
              maxBudget={ev.maxBudget}
              currency={ev.currency}
              joinedCount={ev.joinedCount}
              totalMembers={totalMembers}
            />
          ))}
        </div>
      )}
    </div>
  );
}
