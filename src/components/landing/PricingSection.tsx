"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, FileText, Gift, Landmark, ShieldCheck, Sparkles } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { QuoteRequestModal, type QuotePackageType } from "@/components/billing/QuoteRequestModal";
import { PLAN_ORDER, PLANS, formatPriceKurus } from "@/modules/billing/plans";

interface PricingSectionProps {
  ctaHref: string;
}

export function PricingSection({ ctaHref }: PricingSectionProps) {
  const { locale, t } = useI18n();
  const [cycle, setCycle] = useState<"MONTHLY" | "ANNUAL">("ANNUAL");
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quotePkg, setQuotePkg] = useState<QuotePackageType>("SINGLE_EVENT");

  const globalPrices: Record<string, { monthly: { en: string; de: string }; annual: { en: string; de: string } }> = {
    STARTER: {
      monthly: { en: "$15 / mo", de: "15 € / Mon." },
      annual: { en: "$150 / yr", de: "150 € / Jahr" },
    },
    PRO: {
      monthly: { en: "$39 / mo", de: "39 € / Mon." },
      annual: { en: "$390 / yr", de: "390 € / Jahr" },
    },
  };

  const c =
    locale === "tr"
      ? {
          monthly: "Aylık",
          annual: "Yıllık",
          saveBadge: "2 Ay Bedava",
          vatNote: "+ KDV · Resmi e-Fatura",
          perEmpStarter: "~23 TL / çalışan",
          perEmpPro: "~11 TL / çalışan",
          singleBadge: "Aboneliksiz · Tek Seferlik",
          singleTitle: "Tek Etkinlik / Yılbaşı Paketi",
          singleDesc:
            "Aylık abonelikle uğraşmak istemeyen İK ekipleri için: 200 çalışana kadar tek büyük yılbaşı, bayram veya şirket etkinliği. Resmi e-Fatura ve Havale/EFT ile 10 dakikada aktif!",
          singlePrice: "2.490 TL",
          singlePeriod: "+ KDV · Tek seferlik fatura",
          singleCta: "Teklif / Havale Talebi Oluştur",
          eftLink: "Havale / EFT ile öde",
          trustItems: [
            "Resmi e-Fatura & Proforma",
            "Havale / EFT & Kredi Kartı",
            "KVKK Uyumlu Altyapı",
            "10 Dakikada Kurumsal Aktivasyon",
          ],
        }
      : locale === "de"
        ? {
            monthly: "Monatlich",
            annual: "Jährlich",
            saveBadge: "2 Monate gratis",
            vatNote: "zzgl. MwSt. · Firmenrechnung",
            perEmpStarter: "~0,50 € / Person",
            perEmpPro: "~0,26 € / Person",
            singleBadge: "Kein Abo · Einmalzahlung",
            singleTitle: "Einzel-Event / Weihnachts-Pass",
            singleDesc:
              "Ideal für ein großes Firmenevent ohne laufendes Abo: bis zu 200 Mitarbeitende, offizielle Rechnung & Aktivierung in 10 Minuten.",
            singlePrice: "69 €",
            singlePeriod: "Einmalig · Firmenrechnung",
            singleCta: "Rechnung & Angebot anfordern",
            eftLink: "Per Rechnung zahlen",
            trustItems: [
              "Offizielle Firmenrechnung",
              "Überweisung & Kreditkarte",
              "DSGVO-konform",
              "Aktivierung in 10 Min.",
            ],
          }
        : {
            monthly: "Monthly",
            annual: "Annual",
            saveBadge: "2 Months Free",
            vatNote: "Official corporate invoice",
            perEmpStarter: "~$0.50 / employee",
            perEmpPro: "~$0.26 / employee",
            singleBadge: "No Subscription · One-Time",
            singleTitle: "Single Event / Holiday Pass",
            singleDesc:
              "Perfect for HR teams running one big holiday or company-wide Secret Santa without a recurring subscription. Up to 200 employees, single invoice, instant setup.",
            singlePrice: "$69",
            singlePeriod: "One-time invoice · Up to 200 seats",
            singleCta: "Request Invoice / Bank Transfer",
            eftLink: "Pay by Invoice / EFT",
            trustItems: [
              "Official e-Invoice & Proforma",
              "Bank Transfer / EFT & Card",
              "GDPR & KVKK Compliant",
              "10-Min Corporate Activation",
            ],
          };

  function openQuote(pkg: QuotePackageType) {
    setQuotePkg(pkg);
    setQuoteOpen(true);
  }

  return (
    <div className="space-y-10">
      {/* Header + Billing Cycle Toggle */}
      <div className="text-center max-w-2xl mx-auto space-y-5">
        <div className="space-y-3">
          <p className="section-eyebrow text-accent">
            {t.landing.pricing.eyebrow}
          </p>
          <h2 className="section-heading text-3xl sm:text-4xl">
            {t.landing.pricing.heading}
          </h2>
          <p className="section-subheading text-sm sm:text-base">{t.landing.pricing.subheading}</p>
        </div>

        <div className="inline-flex items-center rounded-full border border-border-strong bg-background p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setCycle("MONTHLY")}
            className={`min-h-10 rounded-full px-5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              cycle === "MONTHLY"
                ? "bg-primary text-white shadow-sm"
                : "text-muted hover:text-foreground"
            }`}
          >
            {c.monthly}
          </button>
          <button
            type="button"
            onClick={() => setCycle("ANNUAL")}
            className={`min-h-10 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              cycle === "ANNUAL"
                ? "bg-primary text-white shadow-sm"
                : "text-muted hover:text-foreground"
            }`}
          >
            {c.annual}
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                cycle === "ANNUAL"
                  ? "bg-gold text-primary-deep"
                  : "bg-gold-soft text-primary-deep"
              }`}
            >
              {c.saveBadge}
            </span>
          </button>
        </div>
      </div>

      {/* 4 Plan Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
        {PLAN_ORDER.map((tier) => {
          const p = PLANS[tier];
          const lp = t.landing.pricing.plans[tier];
          const featured = tier === "PRO";
          const kurus = cycle === "ANNUAL" ? p.priceYearlyKurus : p.priceMonthlyKurus;

          const price =
            kurus === null
              ? t.landing.pricing.customOffer
              : kurus === 0
                ? t.landing.pricing.freePrice
                : locale === "tr"
                  ? formatPriceKurus(kurus, cycle)
                  : (cycle === "ANNUAL"
                      ? globalPrices[tier]?.annual[locale]
                      : globalPrices[tier]?.monthly[locale]) ?? formatPriceKurus(kurus, cycle);

          const period = p.maxMembers
            ? `${p.maxMembers} ${t.landing.pricing.upToMembers}`
            : t.landing.pricing.unlimitedMembers;

          const perEmpHint =
            tier === "STARTER" ? c.perEmpStarter : tier === "PRO" ? c.perEmpPro : null;

          const quoteTarget: QuotePackageType =
            tier === "ENTERPRISE"
              ? "ENTERPRISE"
              : tier === "STARTER"
                ? cycle === "ANNUAL"
                  ? "STARTER_ANNUAL"
                  : "STARTER_MONTHLY"
                : cycle === "ANNUAL"
                  ? "PRO_ANNUAL"
                  : "PRO_MONTHLY";

          return (
            <div
              key={tier}
              className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-200 ${
                featured
                  ? "bg-gradient-to-b from-primary-deep to-primary text-white border-2 border-gold shadow-2xl lg:-translate-y-2"
                  : "bg-background border border-border text-foreground shadow-[var(--shadow-card)] hover:border-border-strong hover:shadow-[var(--shadow-card-hover)]"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold ${
                      featured ? "text-gold" : "text-primary"
                    }`}
                  >
                    {lp.name}
                  </span>
                  {featured && (
                    <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-deep">
                      {t.landing.pricing.popularBadge}
                    </span>
                  )}
                </div>

                <div>
                  <div className="font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums">
                    {price}
                  </div>
                  <div
                    className={`text-xs mt-1 flex items-center justify-between gap-2 ${
                      featured ? "text-white/75" : "text-muted"
                    }`}
                  >
                    <span>{period}</span>
                    {perEmpHint && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          featured ? "bg-white/15 text-gold" : "bg-gold-soft text-primary-deep"
                        }`}
                      >
                        {perEmpHint}
                      </span>
                    )}
                  </div>
                  {kurus !== null && kurus > 0 && (
                    <p
                      className={`text-[11px] mt-1 ${
                        featured ? "text-white/65" : "text-muted"
                      }`}
                    >
                      {c.vatNote}
                    </p>
                  )}
                </div>

                <p
                  className={`text-xs leading-relaxed ${
                    featured ? "text-white/80" : "text-muted"
                  }`}
                >
                  {lp.tagline}
                </p>

                <ul className="space-y-2.5 pt-2 border-t border-current/10 text-xs">
                  {lp.highlights.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className={`h-4 w-4 shrink-0 mt-0.5 ${
                          featured ? "text-gold" : "text-success"
                        }`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                {tier === "ENTERPRISE" ? (
                  <button
                    type="button"
                    onClick={() => openQuote("ENTERPRISE")}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white hover:bg-primary-deep transition-colors cursor-pointer"
                  >
                    {t.landing.pricing.ctaEnterprise}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <Link
                    href={ctaHref}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-colors ${
                      featured
                        ? "bg-gold text-primary-deep hover:bg-[#e5c983]"
                        : "bg-primary text-white hover:bg-primary-deep"
                    }`}
                  >
                    {tier === "FREE" ? t.landing.pricing.ctaFree : t.landing.pricing.ctaPaid}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}

                {(tier === "STARTER" || tier === "PRO") && (
                  <button
                    type="button"
                    onClick={() => openQuote(quoteTarget)}
                    className={`w-full text-center text-[11px] font-semibold underline-offset-4 hover:underline cursor-pointer ${
                      featured ? "text-white/80 hover:text-gold" : "text-muted hover:text-primary"
                    }`}
                  >
                    {c.eftLink}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Single Event / New Year Pass Spotlight (Huge for Turkish HR!) */}
      <div className="rounded-3xl border-2 border-gold/50 bg-gradient-to-r from-[#FFFDF8] via-[#FAF2E4] to-[#F7E8D8] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
              <Gift className="h-3.5 w-3.5" />
              {c.singleBadge}
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-primary-deep">
              {c.singleTitle}
            </h3>
            <p className="text-sm text-foreground/75 leading-relaxed">{c.singleDesc}</p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 shrink-0">
            <div className="lg:text-right">
              <div className="font-[family-name:var(--font-display)] text-3xl font-bold text-primary-deep tabular-nums">
                {c.singlePrice}
              </div>
              <div className="text-xs font-medium text-muted">{c.singlePeriod}</div>
            </div>
            <button
              type="button"
              onClick={() => openQuote("SINGLE_EVENT")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-6 py-3.5 text-sm font-bold text-white shadow-md hover:brightness-105 transition-all cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-gold" />
              {c.singleCta}
            </button>
          </div>
        </div>
      </div>

      {/* Turkey B2B Trust Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 text-xs font-semibold text-foreground/80">
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-center">
          <FileText className="h-4 w-4 text-primary shrink-0" />
          <span>{c.trustItems[0]}</span>
        </div>
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-center">
          <Landmark className="h-4 w-4 text-primary shrink-0" />
          <span>{c.trustItems[1]}</span>
        </div>
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-center">
          <ShieldCheck className="h-4 w-4 text-success shrink-0" />
          <span>{c.trustItems[2]}</span>
        </div>
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-center">
          <Sparkles className="h-4 w-4 text-gold-dark shrink-0" />
          <span>{c.trustItems[3]}</span>
        </div>
      </div>

      <QuoteRequestModal
        open={quoteOpen}
        onOpenChange={setQuoteOpen}
        defaultPackage={quotePkg}
      />
    </div>
  );
}
