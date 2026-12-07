"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Bell, CheckCheck, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, LoadingState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";
import { formatDateTimeTR } from "@/lib/format";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export function NotificationsClient() {
  const { locale } = useI18n();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const ui =
    locale === "tr"
      ? {
          eyebrow: "Bildirim Merkezi",
          title: "Bildirimlerim",
          markAll: "Tümünü Okundu İşaretle",
          markedToast: "Tüm bildirimler okundu olarak işaretlendi.",
          loading: "Bildirimler yükleniyor...",
          emptyTitle: "Henüz bildiriminiz yok",
          emptyDesc: "Yeni etkinlikler, davetler ve çekiliş sonuçları anında burada görünecektir.",
          open: "Aç",
        }
      : locale === "de"
        ? {
            eyebrow: "Benachrichtigungen",
            title: "Meine Hinweise",
            markAll: "Alle als gelesen markieren",
            markedToast: "Alle Benachrichtigungen wurden als gelesen markiert.",
            loading: "Benachrichtigungen werden geladen...",
            emptyTitle: "Noch keine Benachrichtigungen",
            emptyDesc: "Neue Events, Einladungen und Auslosungsergebnisse erscheinen sofort hier.",
            open: "Öffnen",
          }
        : {
            eyebrow: "Notification Center",
            title: "My Notifications",
            markAll: "Mark All as Read",
            markedToast: "All notifications marked as read.",
            loading: "Loading notifications...",
            emptyTitle: "No notifications yet",
            emptyDesc: "New events, invitations, and draw results will appear right here.",
            open: "Open",
          };

  async function load() {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const d = await res.json();
        setItems(d.notifications || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markOne(id: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: id }),
    });
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }

  async function markAllRead() {
    setMarkingAll(true);
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success(ui.markedToast);
    } finally {
      setMarkingAll(false);
    }
  }

  const unreadCount = items.filter((i) => !i.isRead).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
            {ui.eyebrow}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
            {ui.title}
          </h1>
        </div>
        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="outline"
            loading={markingAll}
            onClick={markAllRead}
          >
            <CheckCheck className="h-4 w-4 text-primary" />
            {ui.markAll}
          </Button>
        )}
      </div>

      {loading ? (
        <LoadingState message={ui.loading} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title={ui.emptyTitle}
          description={ui.emptyDesc}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (!item.isRead) markOne(item.id);
              }}
              className={`rounded-2xl p-5 border transition-all ${
                item.isRead
                  ? "bg-surface border-border"
                  : "bg-gold-soft/50 border-gold/60 shadow-sm"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {!item.isRead && (
                      <span className="h-2.5 w-2.5 rounded-full bg-accent shrink-0" />
                    )}
                    <h2 className="text-sm font-bold text-foreground">{item.title}</h2>
                  </div>
                  <p className="text-sm text-muted leading-relaxed">{item.message}</p>
                  <p className="text-[11px] text-muted/80">
                    {formatDateTimeTR(item.createdAt)}
                  </p>
                </div>
                {item.link && (
                  <Link
                    href={item.link}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-deep shrink-0 transition-colors"
                  >
                    {ui.open}
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
