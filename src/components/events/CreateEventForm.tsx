"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Loader2 } from "lucide-react";

export function CreateEventForm({ companyId }: { companyId: string }) {
  const router = useRouter();
  const today = new Date();
  const in7 = new Date(today.getTime() + 7 * 86400000).toISOString().slice(0, 10);
  const in10 = new Date(today.getTime() + 10 * 86400000).toISOString().slice(0, 10);
  const in20 = new Date(today.getTime() + 20 * 86400000).toISOString().slice(0, 10);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [joinDeadline, setJoinDeadline] = useState(in7);
  const [drawDate, setDrawDate] = useState(in10);
  const [eventDate, setEventDate] = useState(in20);
  const [minBudget, setMinBudget] = useState("250");
  const [maxBudget, setMaxBudget] = useState("750");
  const [autoEnrollAll, setAutoEnrollAll] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId,
          title,
          description,
          joinDeadline,
          drawDate,
          eventDate,
          minBudget: Number(minBudget),
          maxBudget: Number(maxBudget),
          currency: "TRY",
          autoEnrollAll,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Etkinlik oluşturulamadı.");
        setLoading(false);
        return;
      }

      router.push(`/etkinlikler/${data.event.id}`);
      router.refresh();
    } catch {
      setError("Bağlantı hatası oluştu.");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/yonetici"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-bordo hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Yönetici Paneline Dön
      </Link>

      <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-bordo/10 text-bordo">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-bordo-dark">
              Yeni Hediyeleşme Etkinliği Oluştur
            </h1>
            <p className="text-xs text-bordo-dark/70">
              Etkinlik oluşturulduğunda tüm şirket çalışanlarına otomatik bildirim gider.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="title" className="block text-sm font-semibold text-bordo-dark">
              Etkinlik Adı
            </label>
            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: Yılbaşı Hediyeleşmesi 2026"
              className="w-full rounded-xl border border-krem-border bg-krem/40 px-4 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="description" className="block text-sm font-semibold text-bordo-dark">
              Açıklama & Kurallar
            </label>
            <textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Hediyelerin teslim edileceği ofis alanı, özel notlar..."
              className="w-full rounded-xl border border-krem-border bg-krem/40 px-4 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="joinDeadline" className="block text-xs font-semibold text-bordo-dark">
                Katılım Son Tarihi
              </label>
              <input
                id="joinDeadline"
                type="date"
                required
                value={joinDeadline}
                onChange={(e) => setJoinDeadline(e.target.value)}
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-3 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="drawDate" className="block text-xs font-semibold text-bordo-dark">
                Çekiliş Tarihi
              </label>
              <input
                id="drawDate"
                type="date"
                required
                value={drawDate}
                onChange={(e) => setDrawDate(e.target.value)}
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-3 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="eventDate" className="block text-xs font-semibold text-bordo-dark">
                Hediye Teslim Günü
              </label>
              <input
                id="eventDate"
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-3 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="minBudget" className="block text-sm font-semibold text-bordo-dark">
                Minimum Bütçe (TL)
              </label>
              <input
                id="minBudget"
                type="number"
                min={0}
                required
                value={minBudget}
                onChange={(e) => setMinBudget(e.target.value)}
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-4 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="maxBudget" className="block text-sm font-semibold text-bordo-dark">
                Maksimum Bütçe (TL)
              </label>
              <input
                id="maxBudget"
                type="number"
                min={1}
                required
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-4 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl bg-krem p-3.5 border border-krem-border cursor-pointer">
            <input
              type="checkbox"
              checked={autoEnrollAll}
              onChange={(e) => setAutoEnrollAll(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-bordo"
            />
            <span className="text-xs text-bordo-dark/80 leading-relaxed">
              Mevcut tüm aktif şirket çalışanlarını etkinliğe otomatik katılımcı olarak ekle
              (çalışanlar isterlerse çekiliş öncesi katılım durumlarını değiştirebilir).
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white hover:bg-bordo-dark disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Etkinlik oluşturuluyor..." : "Etkinliği Oluştur"}
          </button>
        </form>
      </div>
    </div>
  );
}
