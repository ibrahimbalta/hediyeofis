"use client";

import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import {
  Check,
  CheckCircle2,
  Download,
  Gift,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { EmployeeGiftSelection, EventModeConfig } from "@/lib/event-modes";

interface GiftChoiceApiResponse {
  config: EventModeConfig;
  mySelection: EmployeeGiftSelection | null;
  totalSelected: number;
  tally: Array<{ optionId: string; title: string; emoji: string; count: number }>;
  selections: EmployeeGiftSelection[];
  isAdmin: boolean;
}

export function CompanyGiftChoicePanel({
  eventId,
  isAdmin,
}: {
  eventId: string;
  isAdmin: boolean;
}) {
  const { locale } = useI18n();
  const [data, setData] = useState<GiftChoiceApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const ui =
    locale === "tr"
      ? {
          badge: "Şirketten Çalışana · Kendi Hediyeni Seç",
          title: "Şirketinizden Size Özel Hediye!",
          desc: "Aşağıdaki seçeneklerden en çok beğendiğinizi seçin; İK ekibiniz seçiminize göre hediyenizi hazırlasın.",
          savedPill: "Seçiminiz Kaydedildi ✓",
          noteLabel: "Beden, Teslimat Adresi veya Ek Not (İsteğe bağlı)",
          notePh: "Örn: M beden / Ev adresim: ...",
          saveBtn: "Hediye Seçimimi Kaydet",
          updateBtn: "Seçimimi Güncelle",
          errPick: "Lütfen bir hediye seçeneği seçin.",
          okSaved: "Hediye seçiminiz kaydedildi! 🎁",
          hrTitle: "İK Sipariş Özeti & Çalışan Seçimleri",
          hrDesc: (n: number) => `Toplam ${n} çalışan hediye seçimini tamamladı.`,
          exportCsv: "Sipariş Listesini CSV İndir",
          colName: "Çalışan",
          colDept: "Departman",
          colGift: "Seçilen Hediye",
          colNote: "Not / Beden",
          noSelections: "Henüz hediye seçimi yapan çalışan yok.",
          votes: (n: number) => `${n} kişi`,
        }
      : locale === "de"
        ? {
            badge: "Firmengeschenk · Freie Auswahl",
            title: "Ein besonderes Geschenk Ihrer Firma!",
            desc: "Wählen Sie Ihr Wunschgeschenk aus den kuratierten Optionen — Ihr HR-Team kümmert sich um den Rest.",
            savedPill: "Auswahl gespeichert ✓",
            noteLabel: "Größe, Lieferadresse oder Hinweis (Optional)",
            notePh: "z. B. Größe M / Lieferadresse...",
            saveBtn: "Geschenkauswahl speichern",
            updateBtn: "Auswahl aktualisieren",
            errPick: "Bitte wählen Sie eine Geschenkoption.",
            okSaved: "Ihre Geschenkauswahl wurde gespeichert! 🎁",
            hrTitle: "HR-Bestellübersicht & Auswahl",
            hrDesc: (n: number) => `Insgesamt ${n} Mitarbeitende haben ihr Geschenk gewählt.`,
            exportCsv: "Bestellliste als CSV exportieren",
            colName: "Mitarbeitende",
            colDept: "Abteilung",
            colGift: "Gewähltes Geschenk",
            colNote: "Hinweis / Größe",
            noSelections: "Noch keine Auswahl eingegangen.",
            votes: (n: number) => `${n} Pers.`,
          }
        : {
            badge: "Company Gift · Pick Your Gift",
            title: "A Special Gift From Your Company!",
            desc: "Choose your favorite option below — your HR team will prepare and deliver your selected gift.",
            savedPill: "Selection Saved ✓",
            noteLabel: "Size, Shipping Address, or Delivery Note (Optional)",
            notePh: "e.g. Size M / Home address...",
            saveBtn: "Save My Gift Choice",
            updateBtn: "Update My Choice",
            errPick: "Please select a gift option.",
            okSaved: "Your gift choice has been saved! 🎁",
            hrTitle: "HR Order Summary & Employee Choices",
            hrDesc: (n: number) => `${n} employees have submitted their gift choice.`,
            exportCsv: "Export Orders CSV",
            colName: "Employee",
            colDept: "Department",
            colGift: "Chosen Gift",
            colNote: "Note / Size",
            noSelections: "No gift selections submitted yet.",
            votes: (n: number) => `${n} selected`,
          };

  async function loadData() {
    try {
      const res = await fetch(`/api/events/${encodeURIComponent(eventId)}/gift-choice`);
      if (!res.ok) return;
      const json: GiftChoiceApiResponse = await res.json();
      setData(json);
      if (json.mySelection) {
        setSelectedId(json.mySelection.optionId);
        setNote(json.mySelection.note || "");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) {
      toast.error(ui.errPick);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/events/${encodeURIComponent(eventId)}/gift-choice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId: selectedId, note }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Hata oluştu.");
        return;
      }
      toast.success(ui.okSaved);
      if (
        typeof window !== "undefined" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        confetti({
          particleCount: 70,
          spread: 70,
          colors: ["#7B1738", "#C52D49", "#D7B66D", "#FAF6EF"],
        });
      }
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  if (loading || !data) return null;

  return (
    <div className="space-y-5">
      {/* Employee Luxury Gift Picker Card */}
      <div className="rounded-[26px] bg-gradient-to-br from-[#7B1738] via-[#65122D] to-[#4A0E22] p-5 sm:p-7 text-white shadow-xl ring-1 ring-gold/30 relative overflow-hidden space-y-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-gold/18 blur-3xl"
        />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-gold/30 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gold">
              <Sparkles className="h-3 w-3" />
              {ui.badge}
            </span>
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold leading-snug">
              {ui.title}
            </h2>
            <p className="text-xs sm:text-sm text-white/80 max-w-2xl">{ui.desc}</p>
          </div>
          {data.mySelection && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 px-3 py-1 text-xs font-bold text-emerald-100">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {ui.savedPill}
            </span>
          )}
        </div>

        <form onSubmit={handleSave} className="relative z-10 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {data.config.giftOptions.map((opt) => {
              const active = selectedId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedId(opt.id)}
                  className={`rounded-2xl p-4 text-left border transition-all cursor-pointer flex items-start gap-3 ${
                    active
                      ? "bg-white text-primary-deep border-gold ring-2 ring-gold shadow-lg"
                      : "bg-white/10 text-white border-white/15 hover:bg-white/16"
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
                      active ? "bg-gold-soft" : "bg-white/12"
                    }`}
                  >
                    {opt.emoji || "🎁"}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold leading-snug">
                        {opt.title}
                      </span>
                      {active && (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-gold">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    {opt.description && (
                      <p
                        className={`text-xs leading-relaxed ${
                          active ? "text-muted" : "text-white/75"
                        }`}
                      >
                        {opt.description}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {data.config.allowDeliveryNote && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-white/90">
                {ui.noteLabel}
              </label>
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={240}
                placeholder={ui.notePh}
                className="bg-white/95 text-foreground border-white/30"
              />
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" variant="gold" size="lg" loading={saving}>
              <Gift className="h-4 w-4" />
              {data.mySelection ? ui.updateBtn : ui.saveBtn}
            </Button>
          </div>
        </form>
      </div>

      {/* HR Admin Tally & CSV Order Export */}
      {(isAdmin || data.isAdmin) && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  {ui.hrTitle}
                </CardTitle>
                <CardDescription>{ui.hrDesc(data.totalSelected)}</CardDescription>
              </div>
              <a
                href={`/api/events/${encodeURIComponent(eventId)}/gift-choice?format=csv`}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-gold" />
                {ui.exportCsv}
              </a>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Option Tally Bars */}
            <div className="grid gap-3 sm:grid-cols-2">
              {data.tally.map((item) => {
                const pct =
                  data.totalSelected > 0
                    ? Math.round((item.count / data.totalSelected) * 100)
                    : 0;
                return (
                  <div
                    key={item.optionId}
                    className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-foreground truncate">
                        {item.emoji} {item.title}
                      </span>
                      <span className="font-semibold text-primary tabular-nums shrink-0">
                        {ui.votes(item.count)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-gold transition-all"
                        style={{ width: `${Math.max(pct, item.count > 0 ? 6 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selections Table */}
            {data.selections.length === 0 ? (
              <p className="text-xs text-muted text-center py-4">{ui.noSelections}</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-muted/70 text-muted border-b border-border">
                    <tr>
                      <th className="px-3 py-2.5 font-semibold">{ui.colName}</th>
                      <th className="px-3 py-2.5 font-semibold">{ui.colDept}</th>
                      <th className="px-3 py-2.5 font-semibold">{ui.colGift}</th>
                      <th className="px-3 py-2.5 font-semibold">{ui.colNote}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-surface">
                    {data.selections.map((s) => (
                      <tr key={s.userId}>
                        <td className="px-3 py-2.5 font-semibold text-foreground">
                          <div>{s.userName}</div>
                          <div className="text-[10px] font-normal text-muted">
                            {s.userEmail}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-muted">
                          {s.department || "—"}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-primary-deep">
                          {s.optionTitle}
                        </td>
                        <td className="px-3 py-2.5 text-muted max-w-[220px] truncate">
                          {s.note || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
