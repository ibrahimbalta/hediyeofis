"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, CreditCard, Mail, Receipt, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { LoadingState } from "@/components/ui/states";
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
  const [data, setData] = useState<BillingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);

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
        toast.error(json.error || "Ödeme başlatılamadı.");
        return;
      }
      if (json.paymentPageUrl) {
        window.location.href = json.paymentPageUrl;
      } else {
        toast.info("Ödeme formu oluşturuldu.");
      }
    } finally {
      setUpgrading(null);
    }
  }

  if (loading || !data) return <LoadingState message="Abonelik bilgileri yükleniyor..." />;

  const { plan, usage, invoices, paymentConfigured, salesEmail } = data;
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
          Kurumsal Abonelik
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          Paket ve Kullanım Yönetimi
        </h1>
      </div>

      {/* Current Plan & Usage */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-primary" />
                Mevcut Paket: {plan.plan.name}
              </CardTitle>
              <CardDescription>{plan.plan.tagline}</CardDescription>
            </div>
            <Badge variant={plan.tier === "FREE" ? "default" : "gold"}>
              {plan.tier}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <ProgressBar
            value={memberPct}
            label={`Çalışan + Bekleyen Davet: ${totalSeatsUsed} / ${
              plan.plan.maxMembers ?? "Sınırsız"
            }`}
            showPercent={Boolean(plan.plan.maxMembers)}
          />
          <ProgressBar
            value={eventPct}
            tone="gold"
            label={`Aktif Etkinlik: ${usage.activeEvents} / ${
              plan.plan.maxActiveEvents ?? "Sınırsız"
            }`}
            showPercent={Boolean(plan.plan.maxActiveEvents)}
          />
        </CardContent>
      </Card>

      {!paymentConfigured && (
        <div className="rounded-2xl border border-warning/40 bg-warning-soft px-4 py-3 text-xs text-foreground">
          <strong>Bilgi:</strong> Online ödeme sağlayıcısı (iyzico) bu ortamda henüz
          yapılandırılmadı. Paket değişikliği için kurumsal satış ekibimizle iletişime
          geçebilir veya sistem yöneticisi üzerinden manuel tanımlama yapabilirsiniz.
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLAN_ORDER.map((tier) => {
          const def = PLANS[tier];
          const isCurrent = plan.tier === tier;
          const canPayOnline = tier === "STARTER" || tier === "PRO";
          return (
            <Card
              key={tier}
              className={`flex flex-col justify-between p-5 ${
                tier === "PRO" ? "border-gold ring-1 ring-gold/40" : ""
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-primary">{def.name}</span>
                  {isCurrent && <Badge variant="success">Aktif</Badge>}
                </div>
                <div>
                  <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-primary-deep">
                    {formatPriceKurus(def.priceMonthlyKurus)}
                  </div>
                  <p className="text-xs text-muted mt-1">{def.tagline}</p>
                </div>
                <ul className="space-y-2 text-xs text-foreground/85 border-t border-border pt-3">
                  {def.highlights.map((h) => (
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
                    Mevcut Paketiniz
                  </Button>
                ) : tier === "ENTERPRISE" ? (
                  <a
                    href={salesEmail ? `mailto:${salesEmail}?subject=Hediye Ofis Kurumsal Paket` : "#"}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-deep"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    İletişime Geçin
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
                    {paymentConfigured ? "Pakete Geç" : "Ödeme Yapılandırılmadı"}
                  </Button>
                ) : (
                  <Button variant="outline" disabled className="w-full">
                    Temel Paket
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
            Fatura Geçmişi
          </CardTitle>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <p className="text-xs text-muted">Henüz oluşturulmuş fatura bulunmuyor.</p>
          ) : (
            <div className="divide-y divide-border text-xs">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {inv.plan} Paketi · {formatPriceKurus(inv.amountKurus)}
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
