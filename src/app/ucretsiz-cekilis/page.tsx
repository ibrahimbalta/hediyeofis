import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { QuickDrawClient } from "@/components/quick-draw/QuickDrawClient";
import { getServerI18n } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Ücretsiz Online Hediye Çekilişi (Secret Santa)",
  description:
    "Hesap açmadan 3–50 kişi arasında ücretsiz, kriptografik gizli hediye çekilişi yapın. Her katılımcıya özel gizemli zarf bağlantısı oluşturun.",
  alternates: { canonical: "/ucretsiz-cekilis" },
};

export default async function FreeQuickDrawPage() {
  const { locale, t } = await getServerI18n();

  const copy =
    locale === "tr"
      ? {
          celebrateBtn: "Birlikte Kutla",
          cta: "Kurumsal Hesap Aç",
          heading: "Ücretsiz Gizli Hediye Çekilişi",
          subtitle:
            "Aile, arkadaş grubunuz veya ofis ekibiniz için saniyeler içinde kriptografik Secret Santa kurası çekin. Kimse kendine çıkmaz.",
        }
      : locale === "de"
        ? {
            celebrateBtn: "Gemeinsam Feiern",
            cta: "Firmenkonto erstellen",
            heading: "Kostenloses Online-Wichteln",
            subtitle:
              "Ziehen Sie in Sekunden ein kryptografisch faires Wichtel-Los für Familie, Freunde oder Ihr Team — niemand zieht sich selbst.",
          }
        : {
            celebrateBtn: "Celebrate Together",
            cta: "Create Company Account",
            heading: "Free Secret Gift Exchange",
            subtitle:
              "Run a cryptographically fair Secret Santa draw for family, friends, or your office team in seconds. Nobody draws themselves.",
          };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Surprillo — Free Online Secret Santa",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: locale,
    offers: { "@type": "Offer", price: "0", priceCurrency: locale === "tr" ? "TRY" : locale === "de" ? "EUR" : "USD" },
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 gap-3">
          <Link href="/">
            <Logo size="sm" showSlogan slogan={t.brand.slogan} />
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher variant="light" className="hidden sm:inline-flex" />
            <Link
              href="/birlikte-kutla"
              className="hidden md:inline-flex rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
            >
              {copy.celebrateBtn}
            </Link>
            <Link
              href="/kayit"
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
            >
              {copy.cta}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
            {copy.heading}
          </h1>
          <p className="text-sm text-muted max-w-xl mx-auto">{copy.subtitle}</p>
        </div>
        <QuickDrawClient />
      </main>
    </div>
  );
}
