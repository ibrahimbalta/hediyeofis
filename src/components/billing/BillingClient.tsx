"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, CreditCard, Mail, Receipt, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { LoadingState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";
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
          infoBannerTitle: "Bilgi:",
          infoBannerBody:
            "Online ödeme sağlayıcısı bu ortamda henüz yapılandırılmadı. Paket değişikliği için kurumsal satış ekibimizle iletişime geçebilir veya yönetici üzerinden manuel tanımlama yapabilirsiniz.",
          activeBadge: "Aktif",
          currentPlanBtn: "Mevcut Paketiniz",
          contactBtn: "İletişime Geçin",
          upgradeBtn: "Pakete Geç",
          notConfiguredBtn: "Ödeme Yapılandırılmadı",
          basePlanBtn: "Temel Paket",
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
            infoBannerTitle: "Hinweis:",
            infoBannerBody:
              "Online-Zahlungen sind in dieser Umgebung noch nicht aktiviert. Kontaktieren Sie unseren Vertrieb oder lassen Sie ein Upgrade manuell freischalten.",
            activeBadge: "Aktiv",
            currentPlanBtn: "Aktueller Tarif",
            contactBtn: "Kontakt aufnehmen",
            upgradeBtn: "Tarif wählen",
            notConfiguredBtn: "Zahlung nicht aktiv",
            basePlanBtn: "Basistarif",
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
            infoBannerTitle: "Note:",
            infoBannerBody:
              "Online payment gateway is not configured in this environment yet. Contact our enterprise sales team or request a manual upgrade.",
            activeBadge: "Active",
            currentPlanBtn: "Current Plan",
            contactBtn: "Contact Sales",
            upgradeBtn: "Upgrade Plan",
            notConfiguredBtn: "Checkout Not Active",
            basePlanBtn: "Starter Tier",
            invoicesTitle: "Invoice History",
            noInvoices: "No invoices generated yet.",
            planSuffix: "Plan",
          };

  const globalPrices: Record<string, { en: string; de: string }> = {
    STARTER: { en: "$19/mo", de: "19 €/Monat" },
    PRO: { en: "$49/mo", de: "49 €/Monat" },
  };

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
        body: JSON.stringify({ plan }),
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

  const { plan, usage, invoices, paymentConfigured, salesEmail } = data;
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

      {!paymentConfigured && (
        <div className="rounded-2xl border border-warning/40 bg-warning-soft px-4 py-3 text-xs text-foreground">
          <strong>{ui.infoBannerTitle}</strong> {ui.infoBannerBody}
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLAN_ORDER.map((tier) => {
          const def = PLANS[tier];
          const lp = t.landing.pricing.plans[tier];
          const isCurrent = plan.tier === tier;
          const canPayOnline = tier === "STARTER" || tier === "PRO";
          const displayPrice =
            def.priceMonthlyKurus === null
              ? t.landing.pricing.customOffer
              : def.priceMonthlyKurus === 0
                ? t.landing.pricing.freePrice
                : locale === "tr"
                  ? formatPriceKurus(def.priceMonthlyKurus)
                  : globalPrices[tier]?.[locale] ?? formatPriceKurus(def.priceMonthlyKurus);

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

              <div className="pt-5">
                {isCurrent ? (
                  <Button variant="outline" disabled className="w-full">
                    {ui.currentPlanBtn}
                  </Button>
                ) : tier === "ENTERPRISE" ? (
                  <a
                    href={salesEmail ? `mailto:${salesEmail}?subject=Surprillo Enterprise` : "#"}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-deep"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {ui.contactBtn}
                  </a>
                ) : canPayOnline ? (
                  <Button
                    variant={tier === "PRO" ? "gold" : "primary"}
                    disabled={!paymentConfigured}
                    loading={upgrading === tier}
                    onClick={() => handleCheckout(tier)}
                    className="w-full"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {paymentConfigured ? ui.upgradeBtn : ui.notConfiguredBtn}
                  </Button>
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
