"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import type {
  GlobalRole,
  InvoiceStatus,
  MembershipRole,
  PlanTier,
  SubscriptionStatus,
} from "@prisma/client";
import {
  Building2,
  CalendarDays,
  Copy,
  CreditCard,
  KeyRound,
  Landmark,
  Lock,
  Plug,
  Receipt,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import type { BankSettings } from "@/lib/bank-settings";
import { useI18n } from "@/components/i18n/I18nProvider";
import { PLANS, SINGLE_EVENT_PASS_KURUS } from "@/modules/billing/plans";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface SuperAdminStats {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  superAdmins: number;
  totalCompanies: number;
  totalEvents: number;
  drawnEvents: number;
  activePaidSubscriptions: number;
  totalRevenueKurus: number;
  planDistribution: Record<PlanTier, number>;
}

export interface SuperAdminCompanyRow {
  id: string;
  name: string;
  slug: string;
  industry: string | null;
  createdAt: string;
  _count: { memberships: number; events: number; invoices: number };
  subscription: {
    id: string;
    plan: PlanTier;
    status: SubscriptionStatus;
    provider: string | null;
    currentPeriodEnd: string | null;
    updatedAt: string;
  } | null;
}

export interface SuperAdminUserRow {
  id: string;
  name: string;
  email: string;
  role: GlobalRole;
  department: string | null;
  jobTitle: string | null;
  deletedAt: string | null;
  createdAt: string;
  memberships: Array<{
    role: MembershipRole;
    company: { id: string; name: string };
  }>;
  _count: { memberships: number; createdEvents: number };
}

export interface SuperAdminInvoiceRow {
  id: string;
  companyId: string;
  plan: PlanTier;
  amountKurus: number;
  currency: string;
  status: InvoiceStatus;
  periodStart: string;
  periodEnd: string;
  providerRef: string | null;
  createdAt: string;
  paidAt: string | null;
  company: { id: string; name: string; slug: string };
}

export interface SuperAdminAuditRow {
  id: string;
  action: string;
  entityType: string;
  ipAddress: string | null;
  createdAt: string;
  actor: { name: string; email: string } | null;
  company: { name: string } | null;
}

export interface SuperAdminQuoteRow {
  id: string;
  companyId: string | null;
  createdAt: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  employeeCount: string;
  packageLabel: string;
  taxNumber: string | null;
  notes: string | null;
}

export interface SuperAdminIntegrations {
  appUrl: string;
  stripe: boolean;
  stripeWebhook: boolean;
  iyzico: boolean;
  googleOAuth: boolean;
  resend: boolean;
  cron: boolean;
}

export interface SuperAdminInitialData {
  currentUserId: string;
  bankInfo?: BankSettings;
  integrations?: SuperAdminIntegrations;
  stats: SuperAdminStats;
  companies: SuperAdminCompanyRow[];
  users: SuperAdminUserRow[];
  invoices: SuperAdminInvoiceRow[];
  auditLogs: SuperAdminAuditRow[];
  quoteRequests: SuperAdminQuoteRow[];
}

const PLAN_LABELS: Record<PlanTier, string> = {
  FREE: "Ücretsiz",
  STARTER: "Başlangıç",
  PRO: "Pro",
  ENTERPRISE: "Kurumsal",
};

const SUB_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  NONE: "Yok",
  TRIALING: "Deneme",
  ACTIVE: "Aktif",
  PAST_DUE: "Gecikmiş",
  CANCELED: "İptal",
};

const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  DRAFT: "Taslak",
  PENDING: "Bekliyor",
  PAID: "Ödendi",
  FAILED: "Başarısız",
  REFUNDED: "İade",
  CANCELED: "İptal",
};

function formatDateTR(iso: string | null) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function formatDateTimeTR(iso: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function formatTRY(kurus: number) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(kurus / 100);
}

function planBadgeVariant(plan: PlanTier): "burgundy" | "gold" | "success" | "outline" {
  if (plan === "ENTERPRISE") return "burgundy";
  if (plan === "PRO") return "gold";
  if (plan === "STARTER") return "success";
  return "outline";
}

function statusBadgeVariant(
  status: SubscriptionStatus
): "success" | "warning" | "error" | "outline" | "gold" {
  if (status === "ACTIVE") return "success";
  if (status === "TRIALING") return "gold";
  if (status === "PAST_DUE") return "warning";
  if (status === "CANCELED") return "error";
  return "outline";
}

export function SuperAdminClient({ initial }: { initial: SuperAdminInitialData }) {
  const { locale, t } = useI18n();
  const sa = t.superAdmin;
  const [stats, setStats] = useState(initial.stats);
  const [companies, setCompanies] = useState(initial.companies);
  const [users, setUsers] = useState(initial.users);
  const [invoices, setInvoices] = useState(initial.invoices);
  const [auditLogs, setAuditLogs] = useState(initial.auditLogs);
  const [quoteRequests, setQuoteRequests] = useState(initial.quoteRequests);
  const [integrations, setIntegrations] = useState<SuperAdminIntegrations>(
    initial.integrations ?? {
      appUrl: "https://surprillo.com",
      stripe: false,
      stripeWebhook: false,
      iyzico: false,
      googleOAuth: false,
      resend: false,
      cron: false,
    }
  );
  const [bankForm, setBankForm] = useState<BankSettings>(
    initial.bankInfo ?? {
      bankName: "",
      accountHolder: "",
      ibanTry: "",
      ibanEur: "",
      branchOrSwift: "",
      note: "Havale / EFT açıklamasına şirket adınızı ve e-posta adresinizi yazınız.",
    }
  );
  const [savingBank, setSavingBank] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [companyQuery, setCompanyQuery] = useState("");
  const [planFilter, setPlanFilter] = useState<string>("ALL");
  const [subStatusFilter, setSubStatusFilter] = useState<string>("ALL");

  const [userQuery, setUserQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [userStatusFilter, setUserStatusFilter] = useState<string>("ALL");

  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<string>("ALL");

  // Subscription editor dialog
  const [editingCompany, setEditingCompany] = useState<SuperAdminCompanyRow | null>(null);
  const [subPlan, setSubPlan] = useState<PlanTier>("PRO");
  const [subStatus, setSubStatus] = useState<SubscriptionStatus>("ACTIVE");
  const [subPeriodEnd, setSubPeriodEnd] = useState<string>("");
  const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "ANNUAL" | "SINGLE">("ANNUAL");
  const [recordInvoice, setRecordInvoice] = useState(false);
  const [invoiceAmountTL, setInvoiceAmountTL] = useState("16900");
  const [savingSub, setSavingSub] = useState(false);

  function computeDefaultTL(plan: PlanTier, cycle: "MONTHLY" | "ANNUAL" | "SINGLE"): string {
    if (cycle === "SINGLE") return String(Math.round(SINGLE_EVENT_PASS_KURUS / 100));
    const def = PLANS[plan];
    const kurus = cycle === "ANNUAL" ? def.priceYearlyKurus : def.priceMonthlyKurus;
    return kurus != null ? String(Math.round(kurus / 100)) : "0";
  }

  // Password reset dialog
  const [resetUser, setResetUser] = useState<SuperAdminUserRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [savingUserId, setSavingUserId] = useState<string | null>(null);
  const [savingInvoiceId, setSavingInvoiceId] = useState<string | null>(null);

  async function refreshAll() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Veriler yenilenemedi.");
        return;
      }
      setStats(data.stats);
      setCompanies(data.companies);
      setUsers(data.users);
      setInvoices(data.invoices);
      setAuditLogs(data.auditLogs);
      if (Array.isArray(data.quoteRequests)) {
        setQuoteRequests(data.quoteRequests);
      }
      if (data.integrations) {
        setIntegrations(data.integrations);
      }
      if (data.bankInfo) {
        setBankForm(data.bankInfo);
      }
    } finally {
      setRefreshing(false);
    }
  }

  function openSubscriptionDialog(company: SuperAdminCompanyRow) {
    const initialPlan = company.subscription?.plan ?? "FREE";
    setEditingCompany(company);
    setSubPlan(initialPlan);
    setSubStatus(company.subscription?.status ?? "NONE");
    setSubPeriodEnd(
      company.subscription?.currentPeriodEnd
        ? company.subscription.currentPeriodEnd.slice(0, 10)
        : ""
    );
    setBillingCycle("ANNUAL");
    setRecordInvoice(false);
    setInvoiceAmountTL(computeDefaultTL(initialPlan === "FREE" ? "PRO" : initialPlan, "ANNUAL"));
  }

  function setQuickDuration(days: number | null, cycle?: "MONTHLY" | "ANNUAL" | "SINGLE") {
    if (days === null) {
      setSubPeriodEnd("");
      return;
    }
    const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    setSubPeriodEnd(d.toISOString().slice(0, 10));
    if (cycle) {
      setBillingCycle(cycle);
      if (cycle === "SINGLE") {
        setSubPlan("PRO");
        setSubStatus("ACTIVE");
        setRecordInvoice(true);
        setInvoiceAmountTL(computeDefaultTL("PRO", "SINGLE"));
      } else {
        setInvoiceAmountTL(computeDefaultTL(subPlan, cycle));
      }
    }
  }

  async function handleSaveBankInfo(e: React.FormEvent) {
    e.preventDefault();
    setSavingBank(true);
    try {
      const res = await fetch("/api/admin/bank-info", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bankForm),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Havale bilgileri güncellenemedi.");
        return;
      }
      if (json.bankInfo) setBankForm(json.bankInfo);
      toast.success(json.message || "Havale / EFT bilgileri güncellendi.");
    } finally {
      setSavingBank(false);
    }
  }

  async function handleSaveSubscription() {
    if (!editingCompany) return;
    setSavingSub(true);
    try {
      const periodIso = subPeriodEnd
        ? new Date(`${subPeriodEnd}T23:59:59.000Z`).toISOString()
        : null;
      const amountKurus = recordInvoice
        ? Math.max(0, Math.round((Number(invoiceAmountTL) || 0) * 100))
        : 0;

      const res = await fetch(`/api/admin/companies/${editingCompany.id}/plan`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: subPlan,
          status: subStatus,
          currentPeriodEnd: periodIso,
          recordManualInvoice: recordInvoice,
          amountKurus,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Abonelik güncellenemedi.");
        return;
      }
      toast.success(`${editingCompany.name} aboneliği güncellendi.`);
      setEditingCompany(null);
      await refreshAll();
    } finally {
      setSavingSub(false);
    }
  }

  async function handleUserUpdate(
    target: SuperAdminUserRow,
    payload: { role?: GlobalRole; suspended?: boolean; newPassword?: string },
    successMsg: string
  ) {
    setSavingUserId(target.id);
    try {
      const res = await fetch(`/api/admin/users/${target.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Kullanıcı güncellenemedi.");
        return;
      }
      toast.success(successMsg);
      setResetUser(null);
      setNewPassword("");
      await refreshAll();
    } finally {
      setSavingUserId(null);
    }
  }

  async function handleInvoiceStatusChange(invoiceId: string, status: InvoiceStatus) {
    setSavingInvoiceId(invoiceId);
    try {
      const res = await fetch(`/api/admin/invoices/${invoiceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Fatura güncellenemedi.");
        return;
      }
      toast.success("Fatura durumu güncellendi.");
      await refreshAll();
    } finally {
      setSavingInvoiceId(null);
    }
  }

  const filteredCompanies = useMemo(() => {
    const q = companyQuery.trim().toLowerCase();
    return companies.filter((c) => {
      const plan = c.subscription?.plan ?? "FREE";
      const status = c.subscription?.status ?? "NONE";
      if (planFilter !== "ALL" && plan !== planFilter) return false;
      if (subStatusFilter !== "ALL" && status !== subStatusFilter) return false;
      if (q) {
        const hit =
          c.name.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q) ||
          (c.industry ?? "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [companies, companyQuery, planFilter, subStatusFilter]);

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    return users.filter((u) => {
      const isSuspended = Boolean(u.deletedAt);
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (userStatusFilter === "ACTIVE" && isSuspended) return false;
      if (userStatusFilter === "SUSPENDED" && !isSuspended) return false;
      if (q) {
        const hit =
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.memberships.some((m) => m.company.name.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [users, userQuery, roleFilter, userStatusFilter]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) =>
      invoiceStatusFilter === "ALL" ? true : inv.status === invoiceStatusFilter
    );
  }, [invoices, invoiceStatusFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-bordo text-white shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-altin-dark">
              {sa.badge}
            </p>
            <h1 className="text-2xl font-bold text-bordo-dark">
              {sa.title}
            </h1>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={refreshAll}
          disabled={refreshing}
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          {sa.refresh}
        </Button>
      </div>

      {/* Privacy Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-altin/35 bg-altin/10 px-4 py-3 text-xs text-bordo-dark">
        <Lock className="h-4 w-4 shrink-0 text-altin-dark mt-0.5" />
        <p>
          <strong>{sa.privacyTitle}</strong> {sa.privacyDesc}
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="card-surface rounded-2xl p-4">
          <div className="text-xs text-bordo-dark/65 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-bordo" /> {sa.kpiUsers}
          </div>
          <div className="text-2xl font-bold text-bordo-dark mt-1">
            {stats.totalUsers}
          </div>
          <div className="text-[11px] text-bordo-dark/60 mt-0.5">
            {stats.activeUsers} {sa.kpiActive} · {stats.suspendedUsers} {sa.kpiSuspended}
          </div>
        </div>

        <div className="card-surface rounded-2xl p-4">
          <div className="text-xs text-bordo-dark/65 flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-bordo" /> {sa.kpiCompanies}
          </div>
          <div className="text-2xl font-bold text-bordo-dark mt-1">
            {stats.totalCompanies}
          </div>
          <div className="text-[11px] text-bordo-dark/60 mt-0.5">
            {stats.superAdmins} {sa.kpiSuperAdmins}
          </div>
        </div>

        <div className="card-surface rounded-2xl p-4">
          <div className="text-xs text-bordo-dark/65 flex items-center gap-1.5">
            <CreditCard className="h-3.5 w-3.5 text-altin-dark" /> {sa.kpiPaidSubs}
          </div>
          <div className="text-2xl font-bold text-bordo-dark mt-1">
            {stats.activePaidSubscriptions}
          </div>
          <div className="text-[11px] text-bordo-dark/60 mt-0.5">
            PRO: {stats.planDistribution.PRO} · ENT: {stats.planDistribution.ENTERPRISE}
          </div>
        </div>

        <div className="card-surface rounded-2xl p-4">
          <div className="text-xs text-bordo-dark/65 flex items-center gap-1.5">
            <Receipt className="h-3.5 w-3.5 text-emerald-700" /> {sa.kpiRevenue}
          </div>
          <div className="text-2xl font-bold text-bordo-dark mt-1">
            {formatTRY(stats.totalRevenueKurus)}
          </div>
          <div className="text-[11px] text-bordo-dark/60 mt-0.5">
            {sa.kpiPaidInvoices}
          </div>
        </div>

        <div className="card-surface rounded-2xl p-4">
          <div className="text-xs text-bordo-dark/65 flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-kirmizi" /> {sa.kpiEvents}
          </div>
          <div className="text-2xl font-bold text-bordo-dark mt-1">
            {stats.totalEvents}
          </div>
          <div className="text-[11px] text-bordo-dark/60 mt-0.5">
            {stats.drawnEvents} {sa.kpiDrawsDone}
          </div>
        </div>

        <div className="card-surface rounded-2xl p-4">
          <div className="text-xs text-bordo-dark/65">{sa.kpiPlanDist}</div>
          <div className="mt-1.5 flex flex-wrap gap-1 text-[10px]">
            <Badge variant="outline">FREE: {stats.planDistribution.FREE}</Badge>
            <Badge variant="success">STR: {stats.planDistribution.STARTER}</Badge>
            <Badge variant="gold">PRO: {stats.planDistribution.PRO}</Badge>
            <Badge variant="burgundy">ENT: {stats.planDistribution.ENTERPRISE}</Badge>
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="subscriptions">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="subscriptions">
            {sa.tabSubscriptions} ({companies.length})
          </TabsTrigger>
          <TabsTrigger value="users">
            {sa.tabUsers} ({users.length})
          </TabsTrigger>
          <TabsTrigger value="invoices">
            {sa.tabInvoices} ({invoices.length})
          </TabsTrigger>
          <TabsTrigger value="quotes">
            {locale === "tr"
              ? "Teklif & Havale Talepleri"
              : locale === "de"
                ? "Angebotsanfragen"
                : "Quote & EFT Requests"}{" "}
            ({quoteRequests.length})
          </TabsTrigger>
          <TabsTrigger value="audit">
            {sa.tabAudit} ({auditLogs.length})
          </TabsTrigger>
          <TabsTrigger value="integrations">
            {locale === "tr"
              ? "Entegrasyonlar & Sistem"
              : locale === "de"
                ? "Integrationen & System"
                : "Integrations & System"}
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: SUBSCRIPTIONS & COMPANIES */}
        <TabsContent value="subscriptions">
          <div className="card-surface rounded-2xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={companyQuery}
                  onChange={(e) => setCompanyQuery(e.target.value)}
                  placeholder="Şirket adı, slug veya sektör ara..."
                  className="pl-9"
                />
              </div>
              <Select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="w-full md:w-44"
                aria-label="Paket filtresi"
              >
                <option value="ALL">Tüm Paketler</option>
                <option value="FREE">FREE (Ücretsiz)</option>
                <option value="STARTER">STARTER (Başlangıç)</option>
                <option value="PRO">PRO</option>
                <option value="ENTERPRISE">ENTERPRISE (Kurumsal)</option>
              </Select>
              <Select
                value={subStatusFilter}
                onChange={(e) => setSubStatusFilter(e.target.value)}
                className="w-full md:w-44"
                aria-label="Abonelik durumu filtresi"
              >
                <option value="ALL">Tüm Durumlar</option>
                <option value="ACTIVE">Aktif</option>
                <option value="TRIALING">Deneme</option>
                <option value="PAST_DUE">Gecikmiş</option>
                <option value="CANCELED">İptal</option>
                <option value="NONE">Abonelik Yok</option>
              </Select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-krem-border text-bordo-dark/65">
                    <th className="py-2.5 pr-3">Şirket</th>
                    <th className="py-2.5 pr-3">Kullanım</th>
                    <th className="py-2.5 pr-3">Paket</th>
                    <th className="py-2.5 pr-3">Durum</th>
                    <th className="py-2.5 pr-3">Bitiş Tarihi</th>
                    <th className="py-2.5 pr-3">Sağlayıcı</th>
                    <th className="py-2.5 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-krem-border">
                  {filteredCompanies.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-muted">
                        Filtreye uyan şirket bulunamadı.
                      </td>
                    </tr>
                  ) : (
                    filteredCompanies.map((c) => {
                      const plan = c.subscription?.plan ?? "FREE";
                      const status = c.subscription?.status ?? "NONE";
                      return (
                        <tr key={c.id} className="hover:bg-surface-muted/40">
                          <td className="py-3 pr-3">
                            <div className="font-semibold text-bordo-dark">{c.name}</div>
                            <div className="text-[11px] text-bordo-dark/60">
                              {c.slug} · {c.industry || "Sektör yok"}
                            </div>
                          </td>
                          <td className="py-3 pr-3 text-bordo-dark/80 whitespace-nowrap">
                            {c._count.memberships} üye · {c._count.events} etkinlik
                          </td>
                          <td className="py-3 pr-3">
                            <Badge variant={planBadgeVariant(plan)}>
                              {PLAN_LABELS[plan]} ({plan})
                            </Badge>
                          </td>
                          <td className="py-3 pr-3">
                            <Badge variant={statusBadgeVariant(status)}>
                              {SUB_STATUS_LABELS[status]}
                            </Badge>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap text-bordo-dark/75">
                            {formatDateTR(c.subscription?.currentPeriodEnd ?? null)}
                          </td>
                          <td className="py-3 pr-3 text-bordo-dark/65">
                            {c.subscription?.provider ?? "—"}
                          </td>
                          <td className="py-3 text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openSubscriptionDialog(c)}
                            >
                              Aboneliği Yönet
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: USERS */}
        <TabsContent value="users">
          <div className="card-surface rounded-2xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Ad, e-posta veya şirket adı ara..."
                  className="pl-9"
                />
              </div>
              <Select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full md:w-44"
                aria-label="Global rol filtresi"
              >
                <option value="ALL">Tüm Roller</option>
                <option value="SYSTEM_ADMIN">Süper Admin</option>
                <option value="USER">Standart Kullanıcı</option>
              </Select>
              <Select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                className="w-full md:w-44"
                aria-label="Kullanıcı durum filtresi"
              >
                <option value="ALL">Tüm Durumlar</option>
                <option value="ACTIVE">Aktif</option>
                <option value="SUSPENDED">Askıda</option>
              </Select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-krem-border text-bordo-dark/65">
                    <th className="py-2.5 pr-3">Kullanıcı</th>
                    <th className="py-2.5 pr-3">Şirketler</th>
                    <th className="py-2.5 pr-3">Global Rol</th>
                    <th className="py-2.5 pr-3">Durum</th>
                    <th className="py-2.5 pr-3">Kayıt Tarihi</th>
                    <th className="py-2.5 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-krem-border">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-muted">
                        Filtreye uyan kullanıcı bulunamadı.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const isSuspended = Boolean(u.deletedAt);
                      const isSelf = u.id === initial.currentUserId;
                      const busy = savingUserId === u.id;
                      return (
                        <tr key={u.id} className="hover:bg-surface-muted/40">
                          <td className="py-3 pr-3">
                            <div className="font-semibold text-bordo-dark flex items-center gap-1.5">
                              {u.name}
                              {isSelf && (
                                <Badge variant="gold" className="text-[10px]">
                                  Siz
                                </Badge>
                              )}
                            </div>
                            <div className="text-[11px] text-bordo-dark/65">
                              {u.email}
                            </div>
                          </td>
                          <td className="py-3 pr-3">
                            {u.memberships.length === 0 ? (
                              <span className="text-muted">Şirket yok</span>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {u.memberships.map((m) => (
                                  <Badge key={m.company.id} variant="outline">
                                    {m.company.name} ({m.role})
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="py-3 pr-3">
                            {u.role === "SYSTEM_ADMIN" ? (
                              <Badge variant="burgundy">Süper Admin</Badge>
                            ) : (
                              <Badge variant="outline">Kullanıcı</Badge>
                            )}
                          </td>
                          <td className="py-3 pr-3">
                            {isSuspended ? (
                              <Badge variant="error">Askıda</Badge>
                            ) : (
                              <Badge variant="success">Aktif</Badge>
                            )}
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap text-bordo-dark/70">
                            {formatDateTR(u.createdAt)}
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={busy || isSelf}
                                title={
                                  u.role === "SYSTEM_ADMIN"
                                    ? "Süper Admin yetkisini kaldır"
                                    : "Süper Admin yap"
                                }
                                onClick={() =>
                                  handleUserUpdate(
                                    u,
                                    {
                                      role:
                                        u.role === "SYSTEM_ADMIN"
                                          ? "USER"
                                          : "SYSTEM_ADMIN",
                                    },
                                    u.role === "SYSTEM_ADMIN"
                                      ? `${u.name} kullanıcısının Süper Admin yetkisi kaldırıldı.`
                                      : `${u.name} Süper Admin yapıldı.`
                                  )
                                }
                              >
                                <ShieldAlert className="h-3.5 w-3.5" />
                                {u.role === "SYSTEM_ADMIN" ? "Yetkiyi Al" : "Süper Admin"}
                              </Button>

                              <Button
                                size="sm"
                                variant={isSuspended ? "outline" : "ghost"}
                                disabled={busy || isSelf}
                                onClick={() =>
                                  handleUserUpdate(
                                    u,
                                    { suspended: !isSuspended },
                                    isSuspended
                                      ? `${u.name} hesabı tekrar aktifleştirildi.`
                                      : `${u.name} hesabı askıya alındı.`
                                  )
                                }
                              >
                                {isSuspended ? (
                                  <>
                                    <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
                                    Aktifleştir
                                  </>
                                ) : (
                                  <>
                                    <UserX className="h-3.5 w-3.5 text-kirmizi" />
                                    Askıya Al
                                  </>
                                )}
                              </Button>

                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={busy}
                                onClick={() => {
                                  setResetUser(u);
                                  setNewPassword("");
                                }}
                                title="Parola sıfırla"
                              >
                                <KeyRound className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* TAB 3: INVOICES */}
        <TabsContent value="invoices">
          <div className="card-surface rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2 className="text-sm font-bold text-bordo-dark">
                Platform Faturaları & Tahsilatlar
              </h2>
              <Select
                value={invoiceStatusFilter}
                onChange={(e) => setInvoiceStatusFilter(e.target.value)}
                className="w-44"
                aria-label="Fatura durumu filtresi"
              >
                <option value="ALL">Tüm Faturalar</option>
                <option value="PAID">Ödendi</option>
                <option value="PENDING">Bekliyor</option>
                <option value="FAILED">Başarısız</option>
                <option value="REFUNDED">İade</option>
                <option value="CANCELED">İptal</option>
              </Select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-krem-border text-bordo-dark/65">
                    <th className="py-2.5 pr-3">Tarih</th>
                    <th className="py-2.5 pr-3">Şirket</th>
                    <th className="py-2.5 pr-3">Paket</th>
                    <th className="py-2.5 pr-3">Tutar</th>
                    <th className="py-2.5 pr-3">Dönem</th>
                    <th className="py-2.5 pr-3">Referans</th>
                    <th className="py-2.5 text-right">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-krem-border">
                  {filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-muted">
                        Henüz fatura kaydı bulunmuyor.
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-surface-muted/40">
                        <td className="py-3 pr-3 whitespace-nowrap text-bordo-dark/70">
                          {formatDateTR(inv.createdAt)}
                        </td>
                        <td className="py-3 pr-3 font-semibold text-bordo-dark">
                          {inv.company.name}
                        </td>
                        <td className="py-3 pr-3">
                          <Badge variant={planBadgeVariant(inv.plan)}>
                            {inv.plan}
                          </Badge>
                        </td>
                        <td className="py-3 pr-3 font-semibold text-bordo-dark whitespace-nowrap">
                          {formatTRY(inv.amountKurus)}
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap text-bordo-dark/70">
                          {formatDateTR(inv.periodStart)} – {formatDateTR(inv.periodEnd)}
                        </td>
                        <td className="py-3 pr-3 text-bordo-dark/60">
                          {inv.providerRef ?? "—"}
                        </td>
                        <td className="py-3 text-right">
                          <Select
                            disabled={savingInvoiceId === inv.id}
                            value={inv.status}
                            onChange={(e) =>
                              handleInvoiceStatusChange(
                                inv.id,
                                e.target.value as InvoiceStatus
                              )
                            }
                            className="w-32 h-8 py-1 text-xs ml-auto"
                            aria-label="Fatura durumunu değiştir"
                          >
                            {(Object.keys(INVOICE_STATUS_LABELS) as InvoiceStatus[]).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {INVOICE_STATUS_LABELS[st]}
                                </option>
                              )
                            )}
                          </Select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* TAB 4: AUDIT LOGS */}
        <TabsContent value="audit">
          <div className="card-surface rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-bordo-dark">
              Güvenlik ve İşlem Kayıtları (Audit Log)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-krem-border text-bordo-dark/65">
                    <th className="py-2 pr-3">Tarih</th>
                    <th className="py-2 pr-3">İşlem</th>
                    <th className="py-2 pr-3">Kullanıcı</th>
                    <th className="py-2 pr-3">Şirket</th>
                    <th className="py-2">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-krem-border">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2 pr-3 whitespace-nowrap text-bordo-dark/70">
                        {formatDateTimeTR(log.createdAt)}
                      </td>
                      <td className="py-2 pr-3 font-semibold text-bordo-dark">
                        {log.action}
                      </td>
                      <td className="py-2 pr-3 text-bordo-dark/80">
                        {log.actor?.email ?? "Sistem"}
                      </td>
                      <td className="py-2 pr-3 text-bordo-dark/80">
                        {log.company?.name ?? "—"}
                      </td>
                      <td className="py-2 text-bordo-dark/60">
                        {log.ipAddress ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* TAB 5: CORPORATE QUOTE & EFT REQUESTS */}
        <TabsContent value="quotes">
          <div className="card-surface rounded-2xl p-5 space-y-4">
            {quoteRequests.length === 0 ? (
              <p className="text-sm text-muted py-6 text-center">
                {locale === "tr"
                  ? "Henüz kurumsal teklif veya Havale/EFT talebi bulunmuyor."
                  : locale === "de"
                    ? "Noch keine Angebots- oder Rechnungsanfragen vorhanden."
                    : "No corporate quote or bank transfer requests yet."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-krem-border text-bordo-dark/65">
                      <th className="py-2.5 pr-3">
                        {locale === "tr" ? "Tarih" : locale === "de" ? "Datum" : "Date"}
                      </th>
                      <th className="py-2.5 pr-3">
                        {locale === "tr" ? "Şirket & Yetkili" : locale === "de" ? "Firma & Kontakt" : "Company & Contact"}
                      </th>
                      <th className="py-2.5 pr-3">
                        {locale === "tr" ? "İletişim" : locale === "de" ? "Erreichbarkeit" : "Contact Info"}
                      </th>
                      <th className="py-2.5 pr-3">
                        {locale === "tr" ? "Paket & Ekip" : locale === "de" ? "Paket & Team" : "Package & Team"}
                      </th>
                      <th className="py-2.5 pr-3">
                        {locale === "tr" ? "Vergi No / Not" : locale === "de" ? "USt-IdNr. / Notiz" : "Tax ID / Notes"}
                      </th>
                      <th className="py-2.5 text-right">
                        {locale === "tr" ? "İşlem" : locale === "de" ? "Aktion" : "Action"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-krem-border">
                    {quoteRequests.map((q) => {
                      const linkedCompany = q.companyId
                        ? companies.find((co) => co.id === q.companyId)
                        : null;
                      return (
                        <tr key={q.id} className="align-top">
                          <td className="py-3 pr-3 whitespace-nowrap text-bordo-dark/70">
                            {formatDateTimeTR(q.createdAt)}
                          </td>
                          <td className="py-3 pr-3">
                            <p className="font-bold text-bordo-dark">{q.companyName}</p>
                            <p className="text-bordo-dark/70">{q.contactName}</p>
                          </td>
                          <td className="py-3 pr-3 space-y-0.5">
                            <a
                              href={`mailto:${q.email}`}
                              className="block font-semibold text-primary hover:underline"
                            >
                              {q.email}
                            </a>
                            <a
                              href={`tel:${q.phone}`}
                              className="block text-bordo-dark/75 hover:underline"
                            >
                              {q.phone}
                            </a>
                          </td>
                          <td className="py-3 pr-3 space-y-1">
                            <Badge variant="gold">{q.packageLabel}</Badge>
                            <p className="text-[11px] text-muted">
                              {q.employeeCount}{" "}
                              {locale === "tr"
                                ? "çalışan"
                                : locale === "de"
                                  ? "Mitarbeitende"
                                  : "employees"}
                            </p>
                          </td>
                          <td className="py-3 pr-3 max-w-xs space-y-0.5 text-bordo-dark/80">
                            {q.taxNumber && <p className="font-semibold">{q.taxNumber}</p>}
                            {q.notes && <p className="text-muted">{q.notes}</p>}
                            {!q.taxNumber && !q.notes && <span className="text-muted">—</span>}
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            {linkedCompany ? (
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => openSubscriptionDialog(linkedCompany)}
                              >
                                {sa.manageSub}
                              </Button>
                            ) : (
                              <a
                                href={`mailto:${q.email}?subject=Surprillo Proforma`}
                                className="inline-flex items-center rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface-muted"
                              >
                                {locale === "tr" ? "E-posta Gönder" : locale === "de" ? "E-Mail senden" : "Send Email"}
                              </a>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        {/* TAB 6: INTEGRATIONS & SYSTEM STATUS */}
        <TabsContent value="integrations">
          <div className="space-y-5">
            {/* Editable Corporate Bank / IBAN Settings */}
            <form
              onSubmit={handleSaveBankInfo}
              className="card-surface rounded-2xl p-5 space-y-4 border-altin/40"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-bordo-dark flex items-center gap-2">
                    <Landmark className="h-4 w-4 text-altin-dark" />
                    Kurumsal Havale / EFT (IBAN) Bilgileri
                  </h2>
                  <p className="text-xs text-bordo-dark/70 mt-0.5">
                    Burada güncellediğiniz banka ve IBAN bilgileri, abonelerin ve anasayfa ziyaretçilerinin açtığı Havale / EFT penceresinde anında görünür.
                  </p>
                </div>
                <Button type="submit" loading={savingBank} className="w-full sm:w-auto">
                  <Save className="h-4 w-4" />
                  IBAN Bilgilerini Kaydet
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-bordo-dark">Banka Adı</label>
                  <Input
                    value={bankForm.bankName}
                    onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                    placeholder="Örn: Garanti BBVA / İş Bankası / Enpara"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-bordo-dark">Alıcı Ünvanı / Ad Soyad</label>
                  <Input
                    value={bankForm.accountHolder}
                    onChange={(e) => setBankForm({ ...bankForm, accountHolder: e.target.value })}
                    placeholder="Örn: Surprillo Teknoloji A.Ş."
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-bordo-dark">TL IBAN Numarası</label>
                  <Input
                    value={bankForm.ibanTry}
                    onChange={(e) => setBankForm({ ...bankForm, ibanTry: e.target.value })}
                    placeholder="TR00 0000 0000 0000 0000 0000 00"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-bordo-dark">EUR / USD IBAN (Opsiyonel)</label>
                  <Input
                    value={bankForm.ibanEur}
                    onChange={(e) => setBankForm({ ...bankForm, ibanEur: e.target.value })}
                    placeholder="TR00 ... (Global müşteriler için)"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-bordo-dark">Şube / SWIFT Kodu (Opsiyonel)</label>
                  <Input
                    value={bankForm.branchOrSwift}
                    onChange={(e) => setBankForm({ ...bankForm, branchOrSwift: e.target.value })}
                    placeholder="Örn: Kadıköy Şb. · SWIFT: TGBATRIS"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-bordo-dark">Havale Açıklama Notu</label>
                  <Textarea
                    rows={2}
                    value={bankForm.note}
                    onChange={(e) => setBankForm({ ...bankForm, note: e.target.value })}
                    placeholder="Örn: Açıklamaya şirket adınızı yazınız."
                    className="min-h-[42px]"
                  />
                </div>
              </div>
            </form>

            <div className="card-surface rounded-2xl p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-bordo-dark flex items-center gap-2">
                  <Plug className="h-4 w-4 text-altin-dark" />
                  {locale === "tr"
                    ? "Ödeme, Kimlik Doğrulama & Sistem Entegrasyonları"
                    : locale === "de"
                      ? "Zahlungs-, Auth- & Systemintegrationen"
                      : "Payment, Auth & System Integrations"}
                </h2>
                <p className="text-xs text-bordo-dark/70 mt-0.5">
                  {locale === "tr"
                    ? "Güvenlik gereği gizli API anahtarları yalnızca Coolify → Environment Variables alanında tutulur; burada anlık aktiflik durumlarını ve webhook adreslerini görebilirsiniz."
                    : "For security, secret API keys are stored strictly in Coolify Environment Variables. View live status and copy webhook URLs below."}
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* Stripe Global */}
              <div className="rounded-xl border border-krem-border bg-surface p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm text-bordo-dark">
                    Stripe (Global EUR / USD Ödeme)
                  </div>
                  <Badge variant={integrations.stripe ? "success" : "outline"}>
                    {integrations.stripe ? "Aktif" : "Yapılandırılmadı"}
                  </Badge>
                </div>
                <p className="text-xs text-bordo-dark/70">
                  Coolify Env: <code className="font-mono text-[11px]">STRIPE_SECRET_KEY</code>,{" "}
                  <code className="font-mono text-[11px]">STRIPE_WEBHOOK_SECRET</code>{" "}
                  ({integrations.stripeWebhook ? "Webhook hazır" : "Webhook eksik"})
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 truncate rounded-lg bg-background border border-border px-2.5 py-1.5 text-[11px]">
                    {integrations.appUrl}/api/billing/webhook/stripe
                  </code>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${integrations.appUrl}/api/billing/webhook/stripe`);
                      toast.success("Stripe Webhook URL kopyalandı.");
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* iyzico TR */}
              <div className="rounded-xl border border-krem-border bg-surface p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm text-bordo-dark">
                    iyzico (Türkiye TL Kart Ödemesi)
                  </div>
                  <Badge variant={integrations.iyzico ? "success" : "outline"}>
                    {integrations.iyzico ? "Aktif" : "Yapılandırılmadı"}
                  </Badge>
                </div>
                <p className="text-xs text-bordo-dark/70">
                  Coolify Env: <code className="font-mono text-[11px]">IYZICO_API_KEY</code>,{" "}
                  <code className="font-mono text-[11px]">IYZICO_SECRET_KEY</code>
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 truncate rounded-lg bg-background border border-border px-2.5 py-1.5 text-[11px]">
                    {integrations.appUrl}/api/billing/callback/iyzico
                  </code>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${integrations.appUrl}/api/billing/callback/iyzico`);
                      toast.success("iyzico Callback URL kopyalandı.");
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Google OAuth */}
              <div className="rounded-xl border border-krem-border bg-surface p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm text-bordo-dark">
                    Google OAuth (Tek Tıkla Giriş / Kayıt)
                  </div>
                  <Badge variant={integrations.googleOAuth ? "success" : "outline"}>
                    {integrations.googleOAuth ? "Aktif" : "Yapılandırılmadı"}
                  </Badge>
                </div>
                <p className="text-xs text-bordo-dark/70">
                  Coolify Env: <code className="font-mono text-[11px]">GOOGLE_CLIENT_ID</code>,{" "}
                  <code className="font-mono text-[11px]">GOOGLE_CLIENT_SECRET</code>
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 truncate rounded-lg bg-background border border-border px-2.5 py-1.5 text-[11px]">
                    {integrations.appUrl}/api/auth/callback/google
                  </code>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${integrations.appUrl}/api/auth/callback/google`);
                      toast.success("Google Callback URL kopyalandı.");
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Resend Email */}
              <div className="rounded-xl border border-krem-border bg-surface p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm text-bordo-dark">
                    Resend (Kurumsal E-posta &amp; Şifre Sıfırlama)
                  </div>
                  <Badge variant={integrations.resend ? "success" : "outline"}>
                    {integrations.resend ? "Aktif" : "Yapılandırılmadı"}
                  </Badge>
                </div>
                <p className="text-xs text-bordo-dark/70">
                  Coolify Env: <code className="font-mono text-[11px]">RESEND_API_KEY</code>,{" "}
                  <code className="font-mono text-[11px]">EMAIL_FROM</code>
                </p>
                <p className="text-[11px] text-muted">
                  Davet, gizemli zarf, şifre sıfırlama ve hatırlatma e-postalarını gönderir.
                </p>
              </div>

              {/* Cron Automation */}
              <div className="rounded-xl border border-krem-border bg-surface p-4 space-y-2.5 md:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm text-bordo-dark">
                    Otomatik Hatırlatma &amp; Tekrarlayan Etkinlik Cron
                  </div>
                  <Badge variant={integrations.cron ? "success" : "outline"}>
                    {integrations.cron ? "Aktif" : "CRON_SECRET Eksik"}
                  </Badge>
                </div>
                <p className="text-xs text-bordo-dark/70">
                  Coolify → Scheduled Tasks (`0 6 * * *`) ile her sabah otomatik katılım/teslimat hatırlatmalarını ve tekrarlayan etkinlikleri tetikler.
                </p>
              </div>
            </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* SUBSCRIPTION MANAGEMENT DIALOG */}
      <Dialog
        open={Boolean(editingCompany)}
        onOpenChange={(open) => !open && setEditingCompany(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aboneliği Yönet</DialogTitle>
            <DialogDescription>
              {editingCompany?.name} için abonelik paketini, durumunu ve bitiş
              tarihini güncelleyin.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-bordo-dark">
                Abonelik Paketi
              </label>
              <Select
                value={subPlan}
                onChange={(e) => {
                  const nextPlan = e.target.value as PlanTier;
                  setSubPlan(nextPlan);
                  const nextCycle = billingCycle === "SINGLE" ? "ANNUAL" : billingCycle;
                  setBillingCycle(nextCycle);
                  setInvoiceAmountTL(computeDefaultTL(nextPlan, nextCycle));
                  if (nextPlan === "FREE") {
                    setSubStatus("NONE");
                  } else if (subStatus === "NONE") {
                    setSubStatus("ACTIVE");
                  }
                }}
              >
                <option value="FREE">
                  FREE — Ücretsiz (0 TL · {PLANS.FREE.maxMembers} çalışan)
                </option>
                <option value="STARTER">
                  STARTER — Başlangıç (690 TL/ay · 6.900 TL/yıl · $15/mo · {PLANS.STARTER.maxMembers} çalışan)
                </option>
                <option value="PRO">
                  PRO — Profesyonel (1.690 TL/ay · 16.900 TL/yıl · $39/mo · {PLANS.PRO.maxMembers} çalışan)
                </option>
                <option value="ENTERPRISE">
                  ENTERPRISE — Kurumsal (Özel Teklif · Sınırsız çalışan)
                </option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-bordo-dark">
                Abonelik Durumu
              </label>
              <Select
                value={subStatus}
                onChange={(e) => setSubStatus(e.target.value as SubscriptionStatus)}
              >
                <option value="NONE">Yok (NONE)</option>
                <option value="TRIALING">Deneme Süresi (TRIALING)</option>
                <option value="ACTIVE">Aktif (ACTIVE)</option>
                <option value="PAST_DUE">Ödeme Gecikmiş (PAST_DUE)</option>
                <option value="CANCELED">İptal Edildi (CANCELED)</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-bordo-dark">
                Dönem Bitiş Tarihi
              </label>
              <Input
                type="date"
                value={subPeriodEnd}
                onChange={(e) => setSubPeriodEnd(e.target.value)}
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSubStatus("TRIALING");
                    setQuickDuration(14);
                    setInvoiceAmountTL("0");
                  }}
                >
                  +14 Gün Deneme
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={billingCycle === "MONTHLY" ? "primary" : "outline"}
                  onClick={() => setQuickDuration(30, "MONTHLY")}
                >
                  +1 Ay ({subPlan === "STARTER" ? "690 TL" : subPlan === "PRO" ? "1.690 TL" : "Aylık"})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={billingCycle === "ANNUAL" ? "primary" : "outline"}
                  onClick={() => setQuickDuration(365, "ANNUAL")}
                >
                  +1 Yıl ({subPlan === "STARTER" ? "6.900 TL" : subPlan === "PRO" ? "16.900 TL" : "Yıllık"})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={billingCycle === "SINGLE" ? "accent" : "outline"}
                  onClick={() => setQuickDuration(30, "SINGLE")}
                >
                  Tek Etkinlik (2.490 TL)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setQuickDuration(null)}
                >
                  Süresiz
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-krem-border bg-surface-muted/50 p-3 space-y-2.5">
              <label className="flex items-center gap-2 text-xs font-semibold text-bordo-dark cursor-pointer">
                <input
                  type="checkbox"
                  checked={recordInvoice}
                  onChange={(e) => setRecordInvoice(e.target.checked)}
                  className="rounded border-krem-border"
                />
                Havale / EFT ile ödenmiş manuel fatura kaydı oluştur
              </label>
              {recordInvoice && (
                <div className="space-y-1">
                  <label className="text-[11px] text-bordo-dark/70">
                    Tahsil Edilen Tutar (TL)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={invoiceAmountTL}
                    onChange={(e) => setInvoiceAmountTL(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setEditingCompany(null)}
              disabled={savingSub}
            >
              Vazgeç
            </Button>
            <Button onClick={handleSaveSubscription} disabled={savingSub}>
              {savingSub ? "Kaydediliyor..." : "Aboneliği Kaydet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* PASSWORD RESET DIALOG */}
      <Dialog
        open={Boolean(resetUser)}
        onOpenChange={(open) => !open && setResetUser(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Kullanıcı Parolasını Sıfırla</DialogTitle>
            <DialogDescription>
              {resetUser?.name} ({resetUser?.email}) için yeni geçici parola belirleyin.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-bordo-dark">
              Yeni Parola (en az 8 karakter)
            </label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Yeni güçlü parola..."
            />
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setResetUser(null)}
              disabled={Boolean(savingUserId)}
            >
              Vazgeç
            </Button>
            <Button
              disabled={newPassword.length < 8 || Boolean(savingUserId)}
              onClick={() =>
                resetUser &&
                handleUserUpdate(
                  resetUser,
                  { newPassword },
                  `${resetUser.name} parolası güncellendi.`
                )
              }
            >
              Parolayı Güncelle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
