import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { QuickDrawClient } from "@/components/quick-draw/QuickDrawClient";

export const metadata: Metadata = {
  title: "Ücretsiz Online Hediye Çekilişi (Secret Santa)",
  description:
    "Hesap açmadan 3–50 kişi arasında ücretsiz, kriptografik gizli hediye çekilişi yapın. Her katılımcıya özel gizemli zarf bağlantısı oluşturun.",
  alternates: { canonical: "/ucretsiz-cekilis" },
};

export default function FreeQuickDrawPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Hediye Ofis — Ücretsiz Online Hediye Çekilişi",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "tr",
    offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" },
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
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/">
            <Logo size="sm" showSlogan />
          </Link>
          <Link
            href="/kayit"
            className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-deep"
          >
            Kurumsal Hesap Aç
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
            Ücretsiz Gizli Hediye Çekilişi
          </h1>
          <p className="text-sm text-muted max-w-xl mx-auto">
            Arkadaş grubunuz veya ofis ekibiniz için saniyeler içinde kriptografik Secret
            Santa kurası çekin. Kimse kendine çıkmaz.
          </p>
        </div>
        <QuickDrawClient />
      </main>
    </div>
  );
}
