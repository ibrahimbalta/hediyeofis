import { PlanTier, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type PlanFeature =
  | "reports"
  | "bulkImport"
  | "recurring"
  | "departments"
  | "smartRules"
  | "suggestions"
  | "community"
  | "branding";

export interface PlanDefinition {
  tier: PlanTier;
  name: string;
  tagline: string;
  maxMembers: number | null; // null = unlimited
  maxActiveEvents: number | null;
  features: PlanFeature[];
  /** Monthly price in kuruş (1/100 TL). null = contact sales. */
  priceMonthlyKurus: number | null;
  /** Annual price in kuruş (10 months = 2 months free). null = contact sales. */
  priceYearlyKurus: number | null;
  highlights: string[];
}

export const SINGLE_EVENT_PASS_KURUS = 249000; // 2.490 TL + KDV tek seferlik (200 çalışana kadar)

const STARTER_FEATURES: PlanFeature[] = ["reports", "bulkImport", "recurring"];
const PRO_FEATURES: PlanFeature[] = [
  ...STARTER_FEATURES,
  "departments",
  "smartRules",
  "suggestions",
  "community",
];

export const PLANS: Record<PlanTier, PlanDefinition> = {
  FREE: {
    tier: "FREE",
    name: "Ücretsiz",
    tagline: "Küçük ekipler ve deneme için temel gizli çekiliş.",
    maxMembers: 10,
    maxActiveEvents: 1,
    features: [],
    priceMonthlyKurus: 0,
    priceYearlyKurus: 0,
    highlights: [
      "10 çalışana kadar",
      "1 aktif etkinlik",
      "Kriptografik gizli çekiliş",
      "Gizemli zarf deneyimi",
      "Hediye tercihleri",
    ],
  },
  STARTER: {
    tier: "STARTER",
    name: "Başlangıç",
    tagline: "Büyüyen ekipler için çoklu etkinlik ve raporlama.",
    maxMembers: 30,
    maxActiveEvents: 5,
    features: STARTER_FEATURES,
    priceMonthlyKurus: 69000,
    priceYearlyKurus: 690000,
    highlights: [
      "30 çalışana kadar",
      "5 aktif etkinlik",
      "Excel ile toplu davet",
      "Temel raporlama",
      "Tekrarlayan etkinlikler",
    ],
  },
  PRO: {
    tier: "PRO",
    name: "Profesyonel",
    tagline: "Departman yönetimi, akıllı eşleştirme ve öneri asistanı.",
    maxMembers: 150,
    maxActiveEvents: null,
    features: PRO_FEATURES,
    priceMonthlyKurus: 169000,
    priceYearlyKurus: 1690000,
    highlights: [
      "150 çalışana kadar",
      "Sınırsız aktif etkinlik",
      "Departman yönetimi ve kuralları",
      "Hediye öneri asistanı",
      "Topluluk modülü",
      "Öncelikli e-Fatura & destek",
    ],
  },
  ENTERPRISE: {
    tier: "ENTERPRISE",
    name: "Kurumsal",
    tagline: "Büyük şirketler için özel marka, yetkilendirme ve destek.",
    maxMembers: null,
    maxActiveEvents: null,
    features: [...PRO_FEATURES, "branding"],
    priceMonthlyKurus: null,
    priceYearlyKurus: null,
    highlights: [
      "Sınırsız çalışan",
      "Özel marka renkleri ve logo",
      "Gelişmiş yetkilendirme ve raporlama",
      "Özel kurumsal destek & e-Fatura",
      "Yıllık kurumsal sözleşme & SLA",
    ],
  },
};

export const PLAN_ORDER: PlanTier[] = ["FREE", "STARTER", "PRO", "ENTERPRISE"];

export class PlanLimitError extends Error {
  readonly statusCode = 402;
  constructor(message: string) {
    super(message);
    this.name = "PlanLimitError";
  }
}

export function hasFeature(plan: PlanTier, feature: PlanFeature): boolean {
  return PLANS[plan].features.includes(feature);
}

export function formatPriceKurus(kurus: number | null, cycle: "MONTHLY" | "ANNUAL" = "MONTHLY"): string {
  if (kurus === null) return "Özel teklif";
  if (kurus === 0) return "Ücretsiz";
  const suffix = cycle === "ANNUAL" ? "TL / yıl" : "TL / ay";
  return `${(kurus / 100).toLocaleString("tr-TR")} ${suffix}`;
}

export interface CompanyPlanInfo {
  tier: PlanTier;
  plan: PlanDefinition;
  status: SubscriptionStatus;
  currentPeriodEnd: Date | null;
}

/**
 * Effective plan: a PAST_DUE / CANCELED subscription falls back to FREE once its period has ended.
 */
export async function getCompanyPlan(companyId: string): Promise<CompanyPlanInfo> {
  const sub = await prisma.subscription.findUnique({ where: { companyId } });
  if (!sub || sub.plan === "FREE") {
    return {
      tier: "FREE",
      plan: PLANS.FREE,
      status: sub?.status ?? "NONE",
      currentPeriodEnd: sub?.currentPeriodEnd ?? null,
    };
  }

  const expired =
    (sub.status === "PAST_DUE" || sub.status === "CANCELED") &&
    (!sub.currentPeriodEnd || sub.currentPeriodEnd.getTime() < Date.now());
  if (sub.status === "NONE" || expired) {
    return {
      tier: "FREE",
      plan: PLANS.FREE,
      status: sub.status,
      currentPeriodEnd: sub.currentPeriodEnd,
    };
  }

  return {
    tier: sub.plan,
    plan: PLANS[sub.plan],
    status: sub.status,
    currentPeriodEnd: sub.currentPeriodEnd,
  };
}

export async function getCompanyUsage(companyId: string) {
  const [members, pendingInvites, activeEvents] = await Promise.all([
    prisma.membership.count({ where: { companyId, isActive: true } }),
    prisma.invitation.count({
      where: { companyId, status: "PENDING", expiresAt: { gt: new Date() } },
    }),
    prisma.event.count({ where: { companyId, status: { in: ["OPEN", "DRAWN"] } } }),
  ]);
  return { members, pendingInvites, activeEvents };
}

export async function assertWithinMemberLimit(companyId: string, adding = 1) {
  const { plan } = await getCompanyPlan(companyId);
  if (plan.maxMembers === null) return;
  const usage = await getCompanyUsage(companyId);
  if (usage.members + usage.pendingInvites + adding > plan.maxMembers) {
    throw new PlanLimitError(
      `Paketinizin (${plan.name}) çalışan limiti doldu (en fazla ${plan.maxMembers} çalışan). Daha fazla çalışan eklemek için paketinizi yükseltin.`
    );
  }
}

/** Limit check for accepting an invitation: the invite itself is already counted as pending. */
export async function assertCanActivateMember(companyId: string) {
  const { plan } = await getCompanyPlan(companyId);
  if (plan.maxMembers === null) return;
  const members = await prisma.membership.count({ where: { companyId, isActive: true } });
  if (members + 1 > plan.maxMembers) {
    throw new PlanLimitError(
      `Şirketin paketi (${plan.name}) çalışan limitine ulaştı. Lütfen şirket yöneticisiyle iletişime geçin.`
    );
  }
}

export async function assertWithinActiveEventLimit(companyId: string) {
  const { plan } = await getCompanyPlan(companyId);
  if (plan.maxActiveEvents === null) return;
  const usage = await getCompanyUsage(companyId);
  if (usage.activeEvents + 1 > plan.maxActiveEvents) {
    throw new PlanLimitError(
      `Paketinizin (${plan.name}) aktif etkinlik limiti doldu (en fazla ${plan.maxActiveEvents}). Yeni etkinlik için mevcut etkinliği tamamlayın veya paketinizi yükseltin.`
    );
  }
}

export async function assertFeature(companyId: string, feature: PlanFeature, label: string) {
  const { tier, plan } = await getCompanyPlan(companyId);
  if (!hasFeature(tier, feature)) {
    throw new PlanLimitError(
      `"${label}" özelliği ${plan.name} paketinde bulunmuyor. Paketinizi yükselterek kullanabilirsiniz.`
    );
  }
}
