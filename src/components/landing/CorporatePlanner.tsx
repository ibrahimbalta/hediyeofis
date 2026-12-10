"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, CheckCircle2, Clock, Sparkles, Users, Wallet } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { LOCALE_META } from "@/lib/i18n/types";

export function CorporatePlanner({ ctaHref }: { ctaHref: string }) {
  const { locale, t } = useI18n();
  const p = t.landing.planner;
  const [employees, setEmployees] = useState(75);
  const [budget, setBudget] = useState(35);
  const [themeIdx, setThemeIdx] = useState(0);

  const manualHours = Math.max(2, Math.round((employees * 9) / 60));
  const isTry = locale === "tr";
  const displayBudget = isTry ? budget * 20 : budget;
  const totalBudget = employees * displayBudget;
  const currencySymbol = locale === "tr" ? " TL" : locale === "de" ? " €" : "";
  const currencyPrefix = locale === "en" ? "$" : "";
  const intl = LOCALE_META[locale].intl;

  const recommendedPlanName =
    employees <= 10
      ? t.landing.pricing.plans.FREE.name
      : employees <= 30
        ? t.landing.pricing.plans.STARTER.name
        : employees <= 150
          ? t.landing.pricing.plans.PRO.name
          : t.landing.pricing.plans.ENTERPRISE.name;

  const roiLabel =
    locale === "tr"
      ? `Excel / manuel süreçte ~${manualHours} saat → Surprillo'da 3 dk`
      : locale === "de"
        ? `Manuell in Excel ~${manualHours} Std. → Mit Surprillo 3 Min.`
        : `Manual spreadsheets ~${manualHours} hrs → 3 min with Surprillo`;

  return (
    <div className="rounded-3xl border border-gold/40 bg-surface p-6 sm:p-10 shadow-[0_16px_50px_rgba(84,19,41,0.08)]">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left Controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary-deep border border-gold/50">
              <Calculator className="h-3.5 w-3.5 text-gold-dark" />
              {p.eyebrow}
            </span>
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
              {p.heading}
            </h2>
            <p className="text-sm text-muted">{p.subheading}</p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {p.eventTypes.map((label, idx) => {
              const active = themeIdx === idx;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setThemeIdx(idx)}
                  className={`rounded-xl p-3 text-left border transition-all cursor-pointer ${
                    active
                      ? "bg-primary text-white border-primary shadow-sm"
                      : "bg-background text-foreground border-border hover:border-border-strong"
                  }`}
                >
                  <div className="text-xs font-bold">{label}</div>
                </button>
              );
            })}
          </div>

          <div className="space-y-5 pt-1">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-primary" />
                  {p.teamSizeLabel}
                </span>
                <span className="rounded-lg bg-primary/10 px-3 py-1 text-sm font-bold text-primary tabular-nums">
                  {employees} {p.employeesUnit}
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={1000}
                step={5}
                value={employees}
                onChange={(e) => setEmployees(Number(e.target.value))}
                aria-label={p.teamSizeLabel}
                className="w-full accent-primary cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-gold-dark" />
                  {p.budgetLabel}
                </span>
                <span className="rounded-lg bg-gold-soft px-3 py-1 text-sm font-bold text-primary-deep border border-gold/40 tabular-nums">
                  {currencyPrefix}
                  {displayBudget.toLocaleString(intl)}
                  {currencySymbol}
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={150}
                step={5}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                aria-label={p.budgetLabel}
                className="w-full accent-primary cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right Live Output Panel */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-gradient-to-br from-[#2B0815] via-primary-deep to-primary p-6 sm:p-7 text-white space-y-5 shadow-xl border border-gold/30">
            <div className="flex items-center justify-between border-b border-white/12 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gold">
                {p.eventTypes[themeIdx]}
              </span>
              <Sparkles className="h-4 w-4 text-gold" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/8 border border-white/10 p-3.5">
                <div className="text-[11px] text-white/70">{p.savedHoursLabel}</div>
                <div className="text-xl font-bold text-gold tabular-nums mt-0.5 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-gold" />~{manualHours}
                </div>
                <div className="text-[10px] text-white/65">{p.savedHoursValue}</div>
              </div>
              <div className="rounded-xl bg-gold/18 border border-gold/40 p-3.5">
                <div className="text-[11px] text-gold">{p.recommendedPlan}</div>
                <div className="text-xl font-bold text-white mt-0.5">
                  {recommendedPlanName}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white/6 border border-white/10 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-white/75">{p.estimatedTotal}:</span>
                <strong className="text-gold tabular-nums">
                  {currencyPrefix}
                  {totalBudget.toLocaleString(intl)}
                  {currencySymbol}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">{p.teamSizeLabel}:</span>
                <strong className="text-white tabular-nums">
                  {employees} {p.employeesUnit}
                </strong>
              </div>
              <div className="pt-2 mt-1 border-t border-white/10 text-[11px] font-semibold text-gold-light">
                ⚡ {roiLabel}
              </div>
            </div>

            <ul className="space-y-2 text-xs text-white/85">
              {t.landing.bento.cards.privacyPoints.slice(0, 2).map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-gold shrink-0" />
                  {point}
                </li>
              ))}
            </ul>

            <Link
              href={ctaHref}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-primary-deep hover:bg-[#e1c47d] transition-colors shadow-lg"
            >
              {p.cta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
