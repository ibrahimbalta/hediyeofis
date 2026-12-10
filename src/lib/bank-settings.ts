import { prisma } from "@/lib/prisma";

export interface BankSettings {
  bankName: string;
  accountHolder: string;
  ibanTry: string;
  ibanEur: string;
  branchOrSwift: string;
  note: string;
}

const DEFAULT_BANK_SETTINGS: BankSettings = {
  bankName: process.env.BANK_NAME || "",
  accountHolder: process.env.BANK_ACCOUNT_HOLDER || "",
  ibanTry: process.env.BANK_IBAN_TRY || "",
  ibanEur: process.env.BANK_IBAN_EUR || "",
  branchOrSwift: process.env.BANK_SWIFT || "",
  note:
    process.env.BANK_NOTE ||
    "Havale / EFT açıklamasına şirket adınızı ve e-posta adresinizi yazınız.",
};

export async function getBankSettings(): Promise<BankSettings> {
  const latest = await prisma.auditLog.findFirst({
    where: { action: "SYSTEM_BANK_SETTINGS" },
    orderBy: { createdAt: "desc" },
    select: { metadata: true },
  });

  if (!latest?.metadata || typeof latest.metadata !== "object") {
    return DEFAULT_BANK_SETTINGS;
  }

  const m = latest.metadata as Record<string, unknown>;
  return {
    bankName: typeof m.bankName === "string" ? m.bankName : DEFAULT_BANK_SETTINGS.bankName,
    accountHolder:
      typeof m.accountHolder === "string" ? m.accountHolder : DEFAULT_BANK_SETTINGS.accountHolder,
    ibanTry: typeof m.ibanTry === "string" ? m.ibanTry : DEFAULT_BANK_SETTINGS.ibanTry,
    ibanEur: typeof m.ibanEur === "string" ? m.ibanEur : DEFAULT_BANK_SETTINGS.ibanEur,
    branchOrSwift:
      typeof m.branchOrSwift === "string" ? m.branchOrSwift : DEFAULT_BANK_SETTINGS.branchOrSwift,
    note: typeof m.note === "string" ? m.note : DEFAULT_BANK_SETTINGS.note,
  };
}

export async function saveBankSettings(
  actorId: string,
  settings: BankSettings,
  ipAddress?: string
): Promise<BankSettings> {
  await prisma.auditLog.create({
    data: {
      actorId,
      action: "SYSTEM_BANK_SETTINGS",
      entityType: "SystemSettings",
      metadata: {
        bankName: settings.bankName,
        accountHolder: settings.accountHolder,
        ibanTry: settings.ibanTry,
        ibanEur: settings.ibanEur,
        branchOrSwift: settings.branchOrSwift,
        note: settings.note,
      },
      ipAddress: ipAddress ?? null,
    },
  });

  return settings;
}
