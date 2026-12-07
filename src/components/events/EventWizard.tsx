"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gift,
  Lock,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { eventFormSchema, type EventFormValues } from "@/lib/validators";
import { EVENT_THEME_LIST, getLocalizedEventTheme } from "@/modules/events/themes";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { PlanFeature } from "@/modules/billing/plans";

interface WizardProps {
  companyId: string;
  departments: Array<{ id: string; name: string }>;
  enabledFeatures: PlanFeature[];
  userRole: string;
  userDepartmentId: string | null;
}

const STEPS = [
  { num: 1, label: "Tür" },
  { num: 2, label: "Bilgiler" },
  { num: 3, label: "Katılımcılar" },
  { num: 4, label: "Bütçe" },
  { num: 5, label: "Kurallar" },
  { num: 6, label: "Önizleme" },
] as const;

const STEP_FIELDS: Record<number, Array<keyof EventFormValues>> = {
  1: ["type"],
  2: ["title", "description", "joinDeadline", "drawDate", "eventDate"],
  3: ["scope", "departmentIds", "autoEnrollAll"],
  4: ["minBudget", "maxBudget"],
  5: ["matchingMode", "avoidRepeats", "messagingEnabled", "communityEnabled", "recurrence"],
  6: [],
};

export function EventWizard({
  companyId,
  departments,
  enabledFeatures,
  userRole,
  userDepartmentId,
}: WizardProps) {
  const router = useRouter();
  const { locale } = useI18n();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const wiz =
    locale === "tr"
      ? {
          backToCenter: "Etkinlik Merkezine Dön",
          stepOf: (s: number, tot: number) => `Adım ${s} / ${tot}`,
          stepLabels: ["Tür", "Bilgiler", "Katılımcılar", "Bütçe", "Kurallar", "Önizleme"],
          s1Title: "1. Etkinlik Türünü Seçin",
          s1Desc: "Seçtiğiniz tür etkinliğin görsel temasını ve gizemli zarf atmosferini belirler.",
          s2Title: "2. Etkinlik Bilgileri ve Tarihler",
          s2Desc: "Etkinlik adını, açıklamasını ve takvimini belirleyin.",
          eventName: "Etkinlik Adı",
          eventDesc: "Açıklama ve Notlar",
          s6Title: "6. Önizleme ve Yayınlama",
          s6Desc: "Etkinlik bilgilerini kontrol edip yayınlayın; kapsamdaki çalışanlara otomatik bildirim gider.",
          dates: "Tarihler",
          budgetRange: "Bütçe Aralığı",
          scope: "Kapsam",
          allCompany: "Tüm Şirket",
          selectedDepts: (n: number) => `${n} seçili departman`,
          features: "Özellikler",
          back: "Geri",
          next: "Devam Et",
          publish: "Etkinliği Yayınla",
        }
      : locale === "de"
        ? {
            backToCenter: "Zurück zur Event-Zentrale",
            stepOf: (s: number, tot: number) => `Schritt ${s} / ${tot}`,
            stepLabels: ["Typ", "Details", "Team", "Budget", "Regeln", "Vorschau"],
            s1Title: "1. Event-Typ wählen",
            s1Desc: "Ihre Auswahl bestimmt das visuelle Thema und den geheimen Umschlag.",
            s2Title: "2. Event-Details & Termine",
            s2Desc: "Legen Sie Name, Beschreibung und Zeitplan fest.",
            eventName: "Event-Name",
            eventDesc: "Beschreibung & Notizen",
            s6Title: "6. Vorschau & Veröffentlichen",
            s6Desc: "Prüfen Sie alle Angaben — ausgewählte Mitarbeitende werden automatisch benachrichtigt.",
            dates: "Termine",
            budgetRange: "Budget-Rahmen",
            scope: "Teilnehmerkreis",
            allCompany: "Gesamtes Unternehmen",
            selectedDepts: (n: number) => `${n} gewählte Abteilungen`,
            features: "Optionen",
            back: "Zurück",
            next: "Weiter",
            publish: "Event veröffentlichen",
          }
        : {
            backToCenter: "Back to Event Center",
            stepOf: (s: number, tot: number) => `Step ${s} / ${tot}`,
            stepLabels: ["Type", "Details", "Participants", "Budget", "Rules", "Preview"],
            s1Title: "1. Choose Event Type",
            s1Desc: "Your selection sets the visual theme and mystery envelope experience.",
            s2Title: "2. Event Details & Dates",
            s2Desc: "Set your event title, description, and schedule.",
            eventName: "Event Title",
            eventDesc: "Description & Notes",
            s6Title: "6. Preview & Publish",
            s6Desc: "Review your event details and publish — eligible employees will be notified automatically.",
            dates: "Schedule",
            budgetRange: "Budget Range",
            scope: "Audience",
            allCompany: "Entire Company",
            selectedDepts: (n: number) => `${n} selected departments`,
            features: "Settings",
            back: "Back",
            next: "Continue",
            publish: "Publish Event",
          };

  const has = (f: PlanFeature) => enabledFeatures.includes(f);
  const isDeptManager = userRole === "DEPARTMENT_MANAGER";

  const today = new Date();
  const addDays = (d: number) =>
    new Date(today.getTime() + d * 86_400_000).toISOString().slice(0, 10);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      type: "SECRET_SANTA",
      title: getLocalizedEventTheme("SECRET_SANTA", locale).label,
      description: "",
      joinDeadline: addDays(7),
      drawDate: addDays(10),
      eventDate: addDays(20),
      scope: isDeptManager && userDepartmentId ? "DEPARTMENTS" : "COMPANY",
      departmentIds: isDeptManager && userDepartmentId ? [userDepartmentId] : [],
      autoEnrollAll: true,
      minBudget: 250,
      maxBudget: 750,
      matchingMode: "ANY",
      avoidRepeats: true,
      messagingEnabled: true,
      communityEnabled: false,
      recurrence: "NONE",
    },
    mode: "onChange",
  });

  const values = form.watch();
  const errors = form.formState.errors;

  async function goNext() {
    const fields = STEP_FIELDS[step];
    const ok = await form.trigger(fields);
    if (!ok) return;
    setStep((s) => Math.min(6, s + 1));
  }

  function goBack() {
    setStep((s) => Math.max(1, s - 1));
  }

  function toggleDepartment(id: string) {
    const current = form.getValues("departmentIds");
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    form.setValue("departmentIds", next, { shouldValidate: true });
  }

  async function onSubmit(data: EventFormValues) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId,
          ...data,
          currency: "TRY",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Etkinlik oluşturulamadı.");
        setSubmitting(false);
        return;
      }
      toast.success("Etkinlik başarıyla yayınlandı!");
      router.push(`/etkinlikler/${json.event.id}`);
      router.refresh();
    } catch {
      toast.error("Bağlantı hatası oluştu.");
      setSubmitting(false);
    }
  }

  const activeTheme = getLocalizedEventTheme(values.type, locale);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 sm:pb-6">
      <div className="flex items-center justify-between">
        <Link
          href="/etkinlikler"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {wiz.backToCenter}
        </Link>
        <span className="text-xs font-semibold text-muted tabular-nums">
          {wiz.stepOf(step, STEPS.length)}
        </span>
      </div>

      {/* Stepper Header */}
      <div className="grid grid-cols-6 gap-1.5">
        {STEPS.map((s, idx) => {
          const done = step > s.num;
          const active = step === s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num < step) setStep(s.num);
              }}
              className={`rounded-xl px-2 py-2 text-center border text-[11px] font-semibold transition-all ${
                active
                  ? "bg-primary text-white border-primary shadow-xs"
                  : done
                    ? "bg-gold-soft text-primary-deep border-gold/50 cursor-pointer"
                    : "bg-surface text-muted border-border"
              }`}
            >
              <span className="inline-flex items-center justify-center gap-1">
                {done ? <Check className="h-3 w-3" /> : <span>{s.num}.</span>}
                <span className="hidden sm:inline">{wiz.stepLabels[idx] ?? s.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          {/* STEP 1: TYPE */}
          {step === 1 && (
            <>
              <CardHeader>
                <CardTitle className="font-[family-name:var(--font-display)] text-xl text-primary-deep">
                  {wiz.s1Title}
                </CardTitle>
                <CardDescription>{wiz.s1Desc}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-3">
                {EVENT_THEME_LIST.map((baseTheme) => {
                  const theme = getLocalizedEventTheme(baseTheme.type, locale);
                  const selected = values.type === theme.type;
                  return (
                    <button
                      key={theme.type}
                      type="button"
                      onClick={() => {
                        form.setValue("type", theme.type, { shouldValidate: true });
                        form.setValue("title", theme.label);
                      }}
                      className={`rounded-2xl p-4 text-left border transition-all cursor-pointer space-y-2 ${
                        selected
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-border bg-background/60 hover:border-border-strong"
                      }`}
                    >
                      <div
                        className={`h-2.5 w-10 rounded-full bg-gradient-to-r ${theme.envelopeGradient}`}
                      />
                      <div className="text-sm font-bold text-foreground">
                        {theme.shortLabel}
                      </div>
                      <p className="text-[11px] text-muted leading-relaxed">
                        {theme.description}
                      </p>
                    </button>
                  );
                })}
              </CardContent>
            </>
          )}

          {/* STEP 2: DETAILS & DATES */}
          {step === 2 && (
            <>
              <CardHeader>
                <CardTitle className="font-[family-name:var(--font-display)] text-xl text-primary-deep">
                  {wiz.s2Title}
                </CardTitle>
                <CardDescription>{wiz.s2Desc}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-foreground">
                    {wiz.eventName}
                  </label>
                  <Input {...form.register("title")} placeholder="e.g. Holiday Secret Santa 2026" />
                  {errors.title && (
                    <p className="text-xs text-error">{errors.title.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-foreground">
                    {wiz.eventDesc}
                  </label>
                  <Textarea
                    {...form.register("description")}
                    placeholder="Hediyelerin teslim edileceği ofis alanı, kurallar..."
                  />
                  {errors.description && (
                    <p className="text-xs text-error">{errors.description.message}</p>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">
                      Katılım Son Tarihi
                    </label>
                    <Input type="date" {...form.register("joinDeadline")} />
                    {errors.joinDeadline && (
                      <p className="text-xs text-error">{errors.joinDeadline.message}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">
                      Çekiliş Tarihi
                    </label>
                    <Input type="date" {...form.register("drawDate")} />
                    {errors.drawDate && (
                      <p className="text-xs text-error">{errors.drawDate.message}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">
                      Hediye Teslim Günü
                    </label>
                    <Input type="date" {...form.register("eventDate")} />
                    {errors.eventDate && (
                      <p className="text-xs text-error">{errors.eventDate.message}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </>
          )}

          {/* STEP 3: PARTICIPANTS / SCOPE */}
          {step === 3 && (
            <>
              <CardHeader>
                <CardTitle className="font-[family-name:var(--font-display)] text-xl text-primary-deep">
                  3. Katılımcı Kapsamı
                </CardTitle>
                <CardDescription>
                  Tüm şirketi veya yalnızca seçili departmanları etkinliğe dahil edin.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={isDeptManager}
                    onClick={() => form.setValue("scope", "COMPANY", { shouldValidate: true })}
                    className={`rounded-2xl p-4 text-left border cursor-pointer disabled:opacity-50 ${
                      values.scope === "COMPANY"
                        ? "border-primary bg-primary/5"
                        : "border-border bg-background/60"
                    }`}
                  >
                    <div className="text-sm font-bold text-foreground">Tüm Şirket</div>
                    <p className="text-xs text-muted mt-1">
                      Şirketteki tüm aktif çalışanlar etkinliğe katılabilir.
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled={!has("departments")}
                    onClick={() => form.setValue("scope", "DEPARTMENTS", { shouldValidate: true })}
                    className={`rounded-2xl p-4 text-left border cursor-pointer disabled:opacity-60 ${
                      values.scope === "DEPARTMENTS"
                        ? "border-primary bg-primary/5"
                        : "border-border bg-background/60"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-foreground">Belirli Departmanlar</span>
                      {!has("departments") && (
                        <Badge variant="gold">
                          <Lock className="h-3 w-3" /> PRO
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted mt-1">
                      Sadece seçtiğiniz departmanlardaki çalışanlar dahil edilir.
                    </p>
                  </button>
                </div>

                {values.scope === "DEPARTMENTS" && (
                  <div className="space-y-2 rounded-2xl bg-background p-4 border border-border">
                    <p className="text-xs font-semibold text-foreground">Departmanları Seçin</p>
                    {departments.length === 0 ? (
                      <p className="text-xs text-muted">
                        Henüz departman tanımlanmamış.{" "}
                        <Link href="/sirket-ayarlari" className="text-primary underline">
                          Şirket Ayarları&apos;ndan departman ekleyin.
                        </Link>
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {departments
                          .filter((d) => !isDeptManager || d.id === userDepartmentId)
                          .map((d) => {
                            const checked = values.departmentIds.includes(d.id);
                            return (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => toggleDepartment(d.id)}
                                className={`rounded-xl px-3.5 py-2 text-xs font-semibold border cursor-pointer ${
                                  checked
                                    ? "bg-primary text-white border-primary"
                                    : "bg-surface text-foreground border-border"
                                }`}
                              >
                                {d.name}
                              </button>
                            );
                          })}
                      </div>
                    )}
                    {errors.departmentIds && (
                      <p className="text-xs text-error">{errors.departmentIds.message}</p>
                    )}
                  </div>
                )}

                <label className="flex items-start gap-2.5 rounded-xl bg-background p-3.5 border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    {...form.register("autoEnrollAll")}
                    className="mt-0.5 h-4 w-4 accent-primary"
                  />
                  <span className="text-xs text-foreground/85 leading-relaxed">
                    Kapsamdaki tüm aktif çalışanları otomatik katılımcı olarak ekle (çekiliş
                    öncesi katılımlarını güncelleyebilirler).
                  </span>
                </label>
              </CardContent>
            </>
          )}

          {/* STEP 4: BUDGET */}
          {step === 4 && (
            <>
              <CardHeader>
                <CardTitle className="font-[family-name:var(--font-display)] text-xl text-primary-deep">
                  4. Hediye Bütçesi
                </CardTitle>
                <CardDescription>
                  Çalışanlar için önerilen minimum ve maksimum hediye bütçesini (TL) belirleyin.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-foreground">
                    Minimum Bütçe (TL)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    {...form.register("minBudget", { valueAsNumber: true })}
                  />
                  {errors.minBudget && (
                    <p className="text-xs text-error">{errors.minBudget.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-foreground">
                    Maksimum Bütçe (TL)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    {...form.register("maxBudget", { valueAsNumber: true })}
                  />
                  {errors.maxBudget && (
                    <p className="text-xs text-error">{errors.maxBudget.message}</p>
                  )}
                </div>
              </CardContent>
            </>
          )}

          {/* STEP 5: RULES */}
          {step === 5 && (
            <>
              <CardHeader>
                <CardTitle className="font-[family-name:var(--font-display)] text-xl text-primary-deep">
                  5. Eşleştirme ve Etkinlik Kuralları
                </CardTitle>
                <CardDescription>
                  Akıllı eşleştirme, anonim mesajlaşma, topluluk ve tekrarlama ayarlarını yapılandırın.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-foreground">
                      Departman Eşleştirme Kuralı
                    </label>
                    {!has("smartRules") && (
                      <Badge variant="gold">
                        <Lock className="h-3 w-3" /> PRO
                      </Badge>
                    )}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {(
                      [
                        { value: "ANY", label: "Serbest", desc: "Tüm katılımcılar karışık" },
                        {
                          value: "CROSS_DEPARTMENT",
                          label: "Farklı Departman",
                          desc: "Departmanlar arası kaynaşma",
                        },
                        {
                          value: "SAME_DEPARTMENT",
                          label: "Aynı Departman",
                          desc: "Kendi takımı içinde eşleşme",
                        },
                      ] as const
                    ).map((opt) => {
                      const locked = opt.value !== "ANY" && !has("smartRules");
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={locked}
                          onClick={() => form.setValue("matchingMode", opt.value)}
                          className={`rounded-xl p-3 text-left border cursor-pointer disabled:opacity-50 ${
                            values.matchingMode === opt.value
                              ? "border-primary bg-primary/5"
                              : "border-border bg-background/60"
                          }`}
                        >
                          <div className="text-xs font-bold text-foreground">{opt.label}</div>
                          <div className="text-[11px] text-muted mt-0.5">{opt.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center justify-between gap-3 rounded-xl bg-background p-3.5 border border-border cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-foreground">
                      Önceki Etkinlik Tekrarlarını Azalt (Smart Matching)
                    </div>
                    <div className="text-[11px] text-muted">
                      Aynı şirketteki geçmiş eşleşmeler mümkün olduğunca tekrarlanmaz.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    {...form.register("avoidRepeats")}
                    className="h-4 w-4 accent-primary"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl bg-background p-3.5 border border-border cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-foreground">
                      Gizli (Anonim) Mesajlaşma
                    </div>
                    <div className="text-[11px] text-muted">
                      Çalışanlar kimliklerini açmadan hediye soruları sorabilir.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    {...form.register("messagingEnabled")}
                    className="h-4 w-4 accent-primary"
                  />
                </label>

                <label
                  className={`flex items-center justify-between gap-3 rounded-xl bg-background p-3.5 border border-border ${
                    has("community") ? "cursor-pointer" : "opacity-60"
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      Hediye Ofis Topluluk (Teşekkür & Anı Panosu)
                      {!has("community") && <Badge variant="gold">PRO</Badge>}
                    </div>
                    <div className="text-[11px] text-muted">
                      Etkinlik kapsamında teşekkür mesajları ve geri bildirim paylaşımı.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    disabled={!has("community")}
                    {...form.register("communityEnabled")}
                    className="h-4 w-4 accent-primary"
                  />
                </label>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-foreground">
                      Tekrarlama Sıklığı
                    </label>
                    {!has("recurring") && <Badge variant="gold">STARTER+</Badge>}
                  </div>
                  <Select
                    disabled={!has("recurring")}
                    {...form.register("recurrence")}
                  >
                    <option value="NONE">Tek Seferlik</option>
                    <option value="MONTHLY">Her Ay (Örn. Doğum Günü)</option>
                    <option value="YEARLY">Her Yıl (Örn. Yılbaşı)</option>
                  </Select>
                </div>
              </CardContent>
            </>
          )}

          {/* STEP 6: PREVIEW & PUBLISH */}
          {step === 6 && (
            <>
              <CardHeader>
                <CardTitle className="font-[family-name:var(--font-display)] text-xl text-primary-deep">
                  {wiz.s6Title}
                </CardTitle>
                <CardDescription>{wiz.s6Desc}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  className={`rounded-2xl bg-gradient-to-br ${activeTheme.envelopeGradient} p-5 text-white flex items-center justify-between gap-4`}
                >
                  <div>
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${activeTheme.accentText}`}>
                      {activeTheme.label}
                    </span>
                    <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold mt-0.5">
                      {values.title}
                    </h3>
                    {values.description && (
                      <p className="text-xs text-white/80 mt-1">{values.description}</p>
                    )}
                  </div>
                  <Gift className="h-10 w-10 text-gold shrink-0" />
                </div>

                <dl className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl bg-background p-3.5 border border-border">
                    <dt className="text-muted">{wiz.dates}</dt>
                    <dd className="font-semibold text-foreground mt-1">
                      {values.joinDeadline} · {values.drawDate} · {values.eventDate}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-background p-3.5 border border-border">
                    <dt className="text-muted">{wiz.budgetRange}</dt>
                    <dd className="font-semibold text-foreground mt-1 tabular-nums">
                      {values.minBudget} – {values.maxBudget}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-background p-3.5 border border-border">
                    <dt className="text-muted">{wiz.scope}</dt>
                    <dd className="font-semibold text-foreground mt-1">
                      {values.scope === "COMPANY"
                        ? wiz.allCompany
                        : wiz.selectedDepts(values.departmentIds.length)}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-background p-3.5 border border-border">
                    <dt className="text-muted">{wiz.features}</dt>
                    <dd className="font-semibold text-foreground mt-1">
                      {values.matchingMode} · {values.recurrence}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </>
          )}

          {/* Footer Controls */}
          <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-t border-border bg-background/40 rounded-b-2xl">
            <Button
              type="button"
              variant="outline"
              disabled={step === 1}
              onClick={goBack}
            >
              <ArrowLeft className="h-4 w-4" />
              {wiz.back}
            </Button>

            {step < 6 ? (
              <Button type="button" onClick={goNext}>
                {wiz.next}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" loading={submitting} variant="primary">
                <Sparkles className="h-4 w-4 text-gold" />
                {wiz.publish}
              </Button>
            )}
          </div>
        </Card>
      </form>
    </div>
  );
}
