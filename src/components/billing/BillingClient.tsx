"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, CreditCard, Gift, Landmark, Receipt, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { LoadingState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";
import { QuoteRequestModal, type QuotePackageType } from "@/components/billing/QuoteRequestModal";
import { formatDateTR } from "@/lib/format";
import {
  formatPriceKurus,
  PLAN_ORDER,
  PLANS,
  type PlanDefinition,
} from "@/modules/billing/plans";

interface BillingResponse {
  plan: {
    tier: keyof typeof PLANS;
    plan: PlanDefinition;
    status: string;
    currentPeriodEnd: string | null;
  };
  usage: {
    members: number;
    pendingInvites: number;
    activeEvents: number;
  };
  invoices: Array<{
    id: string;
    plan: string;
    amountKurus: number;
    status: string;
    createdAt: string;
    paidAt: string | null;
  }>;
  paymentConfigured: boolean;
  paymentProvider: string;
  salesEmail: string | null;
}

export function BillingClient() {
  const { locale, t } = useI18n();
  const [data, setData] = useState<BillingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [cycle, setCycle] = useState<"MONTHLY" | "ANNUAL">("ANNUAL");
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quotePkg, setQuotePkg] = useState<QuotePackageType>("PRO_ANNUAL");

  const ui =
    locale === "tr"
      ? {
          loading: "Abonelik bilgileri yükleniyor...",
          eyebrow: "Kurumsal Abonelik",
          title: "Paket ve Kullanım Yönetimi",
          currentPlanPrefix: "Mevcut Paket:",
          seatsLabel: "Çalışan + Bekleyen Davet",
          eventsLabel: "Aktif Etkinlik",
          unlimited: "Sınırsız",
          monthly: "Aylık",
          annual: "Yıllık",
          saveBadge: "2 Ay Bedava",
          infoBannerTitle: "Kurumsal Ödeme:",
          infoBannerBody:
            "Kredi kartı veya Havale/EFT + Resmi e-Fatura ile paketinizi 10 dakikada aktif edebilirsiniz.",
          activeBadge: "Aktif",
          currentPlanBtn: "Mevcut Paketiniz",
          contactBtn: "Kurumsal Teklif Al",
          upgradeBtn: "Kartla Pakete Geç",
          eftBtn: "Havale / EFT & e-Fatura",
          basePlanBtn: "Temel Paket",
          singleBadge: "Aboneliksiz · Tek Seferlik",
          singleTitle: "Tek Etkinlik / Yılbaşı Paketi — 2.490 TL + KDV",
          singleDesc:
            "200 çalışana kadar tek büyük yılbaşı veya şirket etkinliği. Abonelik yok, tek e-Fatura ile anında aktivasyon.",
          singleBtn: "Tek Etkinlik Talebi Oluştur",
          invoicesTitle: "Fatura Geçmişi",
          noInvoices: "Henüz oluşturulmuş fatura bulunmuyor.",
          planSuffix: "Paketi",
        }
      : locale === "de"
        ? {
            loading: "Abonnementdaten werden geladen...",
            eyebrow: "Firmen-Abonnement",
            title: "Tarif & Nutzungsverwaltung",
            currentPlanPrefix: "Aktueller Tarif:",
            seatsLabel: "Mitarbeitende + Einladungen",
            eventsLabel: "Aktive Events",
            unlimited: "Unbegrenzt",
            monthly: "Monatlich",
            annual: "Jährlich",
            saveBadge: "2 Mon. gratis",
            infoBannerTitle: "Firmenzahlung:",
            infoBannerBody:
              "Aktivieren Sie Ihren Tarif per Überweisung & Firmenrechnung in 10 Minuten.",
            activeBadge: "Aktiv",
            currentPlanBtn: "Aktueller Tarif",
            contactBtn: "Angebot anfordern",
            upgradeBtn: "Mit Karte upgraden",
            eftBtn: "Per Rechnung / Überweisung",
            basePlanBtn: "Basistarif",
            singleBadge: "Kein Abo · Einmalig",
            singleTitle: "Einzel-Event-Pass — 69 € (bis 200 Pers.)",
            singleDesc:
              "Einmaliges Firmenevent ohne laufendes Abo — offizielle Rechnung & sofortige Freischaltung.",
            singleBtn: "Einzel-Event anfragen",
            invoicesTitle: "Rechnungsverlauf",
            noInvoices: "Noch keine Rechnungen vorhanden.",
            planSuffix: "Tarif",
          }
        : {
            loading: "Loading subscription details...",
            eyebrow: "Corporate Subscription",
            title: "Plan & Usage Management",
            currentPlanPrefix: "Current Plan:",
            seatsLabel: "Employees + Pending Invites",
            eventsLabel: "Active Events",
            unlimited: "Unlimited",
            monthly: "Monthly",
            annual: "Annual",
            saveBadge: "2 Months Free",
            infoBannerTitle: "Corporate Billing:",
            infoBannerBody:
              "Activate your plan in 10 minutes via corporate e-Invoice & Bank Transfer (EFT) or card checkout.",
            activeBadge: "Active",
            currentPlanBtn: "Current Plan",
            contactBtn: "Request Quote",
            upgradeBtn: "Upgrade with Card",
            eftBtn: "Pay via EFT / Invoice",
            basePlanBtn: "Free Tier",
            singleBadge: "No Subscription · One-Time",
            singleTitle: "Single Event / Holiday Pass — $69 one-time",
            singleDesc:
              "Run one company-wide event for up to 200 employees with a single corporate invoice and no recurring charges.",
            singleBtn: "Request Single Event Pass",
            invoicesTitle: "Invoice History",
            noInvoices: "No invoices generated yet.",
            planSuffix: "Plan",
          };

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

  function openQuote(pkg: QuotePackageType) {
    setQuotePkg(pkg);
    setQuoteOpen(true);
  }

  useEffect(() => {
    fetch("/api/billing")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  async function handleCheckout(plan: "STARTER" | "PRO") {
    setUpgrading(plan);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, billingCycle: cycle }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not start checkout.");
        return;
      }
      if (json.paymentPageUrl) {
        window.location.href = json.paymentPageUrl;
      } else {
        toast.info("Checkout session created.");
      }
    } finally {
      setUpgrading(null);
    }
  }

  if (loading || !data) return <LoadingState message={ui.loading} />;

  const { plan, usage, invoices, paymentConfigured } = data;
  const localizedCurrentPlan = t.landing.pricing.plans[plan.tier];
  const totalSeatsUsed = usage.members + usage.pendingInvites;
  const memberPct = plan.plan.maxMembers
    ? Math.min(100, Math.round((totalSeatsUsed / plan.plan.maxMembers) * 100))
    : 10;
  const eventPct = plan.plan.maxActiveEvents
    ? Math.min(100, Math.round((usage.activeEvents / plan.plan.maxActiveEvents) * 100))
    : 10;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
          {ui.eyebrow}
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          {ui.title}
        </h1>
      </div>

      {/* Current Plan & Usage */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-primary" />
                {ui.currentPlanPrefix} {localizedCurrentPlan.name}
              </CardTitle>
              <CardDescription>{localizedCurrentPlan.tagline}</CardDescription>
            </div>
            <Badge variant={plan.tier === "FREE" ? "default" : "gold"}>
              {plan.tier}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <ProgressBar
            value={memberPct}
            label={`${ui.seatsLabel}: ${totalSeatsUsed} / ${
              plan.plan.maxMembers ?? ui.unlimited
            }`}
            showPercent={Boolean(plan.plan.maxMembers)}
          />
          <ProgressBar
            value={eventPct}
            tone="gold"
            label={`${ui.eventsLabel}: ${usage.activeEvents} / ${
              plan.plan.maxActiveEvents ?? ui.unlimited
            }`}
            showPercent={Boolean(plan.plan.maxActiveEvents)}
          />
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-gold/40 bg-gold-soft/50 px-4 py-3 text-xs text-foreground">
        <div>
          <strong>{ui.infoBannerTitle}</strong> {ui.infoBannerBody}
        </div>
        <div className="inline-flex items-center self-start sm:self-auto rounded-full border border-border-strong bg-surface p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setCycle("MONTHLY")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              cycle === "MONTHLY" ? "bg-primary text-white" : "text-muted hover:text-foreground"
            }`}
          >
            {ui.monthly}
          </button>
          <button
            type="button"
            onClick={() => setCycle("ANNUAL")}
            className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              cycle === "ANNUAL" ? "bg-primary text-white" : "text-muted hover:text-foreground"
            }`}
          >
            {ui.annual}
            <span className="rounded-full bg-gold px-1.5 py-0.5 text-[10px] text-primary-deep">
              {ui.saveBadge}
            </span>
          </button>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLAN_ORDER.map((tier) => {
          const def = PLANS[tier];
          const lp = t.landing.pricing.plans[tier];
          const isCurrent = plan.tier === tier;
          const canPayOnline = tier === "STARTER" || tier === "PRO";
          const kurus = cycle === "ANNUAL" ? def.priceYearlyKurus : def.priceMonthlyKurus;
          const displayPrice =
            kurus === null
              ? t.landing.pricing.customOffer
              : kurus === 0
                ? t.landing.pricing.freePrice
                : locale === "tr"
                  ? formatPriceKurus(kurus, cycle)
                  : (cycle === "ANNUAL"
                      ? globalPrices[tier]?.annual[locale]
                      : globalPrices[tier]?.monthly[locale]) ?? formatPriceKurus(kurus, cycle);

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
            <Card
              key={tier}
              className={`flex flex-col justify-between p-5 ${
                tier === "PRO" ? "border-gold ring-1 ring-gold/40" : ""
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-primary">{lp.name}</span>
                  {isCurrent && <Badge variant="success">{ui.activeBadge}</Badge>}
                </div>
                <div>
                  <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-primary-deep">
                    {displayPrice}
                  </div>
                  <p className="text-xs text-muted mt-1">{lp.tagline}</p>
                </div>
                <ul className="space-y-2 text-xs text-foreground/85 border-t border-border pt-3">
                  {lp.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 space-y-2">
                {isCurrent ? (
                  <Button variant="outline" disabled className="w-full">
                    {ui.currentPlanBtn}
                  </Button>
                ) : tier === "ENTERPRISE" ? (
                  <Button
                    variant="primary"
                    onClick={() => openQuote("ENTERPRISE")}
                    className="w-full"
                  >
                    <Landmark className="h-3.5 w-3.5" />
                    {ui.contactBtn}
                  </Button>
                ) : canPayOnline ? (
                  <>
                    {paymentConfigured && (
                      <Button
                        variant={tier === "PRO" ? "gold" : "primary"}
                        loading={upgrading === tier}
                        onClick={() => handleCheckout(tier)}
                        className="w-full"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {ui.upgradeBtn}
                      </Button>
                    )}
                    <Button
                      variant={paymentConfigured ? "outline" : tier === "PRO" ? "gold" : "primary"}
                      onClick={() => openQuote(quoteTarget)}
                      className="w-full"
                    >
                      <Landmark className="h-3.5 w-3.5" />
                      {ui.eftBtn}
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" disabled className="w-full">
                    {ui.basePlanBtn}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Single Event / Holiday Pass Banner */}
      <Card className="border-gold/50 bg-gradient-to-r from-[#FFFDF8] to-[#FAF2E4] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-primary">
              <Gift className="h-3.5 w-3.5" />
              {ui.singleBadge}
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-primary-deep">
              {ui.singleTitle}
            </h3>
            <p className="text-xs text-muted max-w-xl">{ui.singleDesc}</p>
          </div>
          <Button
            variant="primary"
            onClick={() => openQuote("SINGLE_EVENT")}
            className="w-full sm:w-auto shrink-0"
          >
            <Landmark className="h-4 w-4" />
            {ui.singleBtn}
          </Button>
        </div>
      </Card>

      <QuoteRequestModal
        open={quoteOpen}
        onOpenChange={setQuoteOpen}
        defaultPackage={quotePkg}
      />

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-primary" />
            {ui.invoicesTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <p className="text-xs text-muted">{ui.noInvoices}</p>
          ) : (
            <div className="divide-y divide-border text-xs">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {inv.plan} {ui.planSuffix} · {formatPriceKurus(inv.amountKurus)}
                    </p>
                    <p className="text-muted">{formatDateTR(inv.createdAt)}</p>
                  </div>
                  <Badge
                    variant={
                      inv.status === "PAID"
                        ? "success"
                        : inv.status === "FAILED"
                          ? "error"
                          : "warning"
                    }
                  >
                    {inv.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
