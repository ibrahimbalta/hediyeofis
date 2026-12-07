"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Plus } from "lucide-react";
import { EventCard } from "@/components/events/EventCard";
import { EmptyState } from "@/components/ui/states";
import { EVENT_THEME_LIST } from "@/modules/events/themes";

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

const STATUS_FILTERS = [
  { value: "ALL", label: "Tümü" },
  { value: "OPEN", label: "Katılıma Açık" },
  { value: "DRAWN", label: "Çekiliş Tamamlandı" },
  { value: "COMPLETED", label: "Sonlandı" },
];

export function EventCenterClient({
  events,
  totalMembers,
  canCreate,
}: {
  events: EventCenterItem[];
  totalMembers: number;
  canCreate: boolean;
}) {
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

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
            Hediye Ofis Etkinlik Merkezi
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
            Tüm Şirket Etkinlikleri
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Yılbaşı, doğum günü, takdir günü ve ekip sürprizlerini tek merkezden takip edin.
          </p>
        </div>
        {canCreate && (
          <Link
            href="/etkinlikler/yeni"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-deep transition-colors shadow-sm self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Yeni Etkinlik Oluştur
          </Link>
        )}
      </div>

      {/* Filter Chips */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((sf) => (
            <button
              key={sf.value}
              type="button"
              onClick={() => setSelectedStatus(sf.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedStatus === sf.value
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface border border-border text-foreground hover:bg-surface-muted"
              }`}
            >
              {sf.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedType("ALL")}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              selectedType === "ALL"
                ? "bg-gold text-primary-deep"
                : "bg-background border border-border text-muted hover:text-foreground"
            }`}
          >
            Tüm Türler
          </button>
          {EVENT_THEME_LIST.map((theme) => (
            <button
              key={theme.type}
              type="button"
              onClick={() => setSelectedType(theme.type)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                selectedType === theme.type
                  ? "bg-gold text-primary-deep"
                  : "bg-background border border-border text-muted hover:text-foreground"
              }`}
            >
              {theme.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="Bu filtreyle eşleşen etkinlik yok"
          description="Filtreleri sıfırlayabilir veya yeni bir hediyeleşme etkinliği oluşturabilirsiniz."
          action={
            canCreate ? (
              <Link
                href="/etkinlikler/yeni"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Etkinlik Oluştur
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
