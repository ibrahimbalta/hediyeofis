"use client";

import {
  Ban,
  BarChart3,
  Bell,
  Building2,
  Heart,
  Lock,
  ShieldCheck,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

export function BentoShowcase() {
  const { locale, t } = useI18n();
  const c = t.landing.bento.cards;

  const tags = t.landing.envelope.hobbies;
  const calendarPills =
    locale === "en"
      ? ["Holiday", "Anniversary", "Team Day", "Hybrid Office"]
      : locale === "de"
        ? ["Weihnachten", "Jubiläum", "Team-Tag", "Hybrides Büro"]
        : ["Yılbaşı", "Yıldönümü", "Takım İçi", "Hibrit Ofis"];

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Large Feature 1: Zero-Knowledge Cryptographic Engine */}
      <div className="lg:col-span-7 rounded-3xl border border-border bg-surface p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-xs hover:border-gold/60 transition-colors">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <Shuffle className="h-3.5 w-3.5" />
            {c.privacyBadge}
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-primary-deep">
            {c.privacyTitle}
          </h3>
          <p className="text-sm text-muted leading-relaxed max-w-xl">
            {c.privacyDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl bg-background p-4 border border-border">
          <div className="rounded-xl bg-surface p-3 border border-border text-center space-y-1">
            <Lock className="mx-auto h-4 w-4 text-primary" />
            <div className="text-xs font-bold text-foreground">{c.privacyPoints[0]}</div>
          </div>
          <div className="rounded-xl bg-surface p-3 border border-border text-center space-y-1">
            <Ban className="mx-auto h-4 w-4 text-accent" />
            <div className="text-xs font-bold text-foreground">{c.privacyPoints[1]}</div>
          </div>
          <div className="rounded-xl bg-surface p-3 border border-border text-center space-y-1">
            <Sparkles className="mx-auto h-4 w-4 text-gold-dark" />
            <div className="text-xs font-bold text-foreground">{c.privacyPoints[2]}</div>
          </div>
        </div>
      </div>

      {/* Feature 2: Gift Assistant & Wishlist */}
      <div className="lg:col-span-5 rounded-3xl bg-primary-deep text-white p-7 sm:p-8 flex flex-col justify-between gap-6 border border-gold/30 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-8 h-40 w-40 rounded-full bg-gold/15 blur-2xl"
        />
        <div className="space-y-3 relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold">
            <Heart className="h-3.5 w-3.5" />
            {c.assistantBadge}
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-snug">
            {c.assistantTitle}
          </h3>
          <p className="text-sm text-white/80 leading-relaxed">{c.assistantDesc}</p>
        </div>

        <div className="flex flex-wrap gap-2 relative z-10">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-white/90"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Feature 3: Mystery Envelope 2.0 */}
      <div className="lg:col-span-4 rounded-3xl border border-border bg-surface p-7 space-y-4 hover:border-border-strong transition-colors">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold-dark border border-gold/40">
          <BarChart3 className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold text-foreground">{c.envelopeTitle}</h3>
        <p className="text-sm text-muted leading-relaxed">{c.envelopeDesc}</p>
      </div>

      {/* Feature 4: Smart Engine */}
      <div className="lg:col-span-4 rounded-3xl border border-border bg-surface p-7 space-y-4 hover:border-border-strong transition-colors">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
          <Bell className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold text-foreground">{c.smartTitle}</h3>
        <p className="text-sm text-muted leading-relaxed">{c.smartDesc}</p>
      </div>

      {/* Feature 5: Corporate Suite */}
      <div className="lg:col-span-4 rounded-3xl border border-border bg-surface p-7 space-y-4 hover:border-border-strong transition-colors">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-success-soft text-success">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold text-foreground">{c.corporateTitle}</h3>
        <p className="text-sm text-muted leading-relaxed">{c.corporateDesc}</p>
      </div>

      {/* Feature 6: Calendar Banner */}
      <div className="lg:col-span-12 rounded-3xl border border-border bg-background p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-gold shadow-sm">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-primary-deep">
              {c.corporateBadge} — {c.corporateTitle}
            </h3>
            <p className="text-sm text-muted max-w-2xl">{c.corporateDesc}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          {calendarPills.map((pill) => (
            <span
              key={pill}
              className="rounded-full bg-surface border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground"
            >
              {pill}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
