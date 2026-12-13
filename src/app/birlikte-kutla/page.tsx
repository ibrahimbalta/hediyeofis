import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { CreateCelebrateBoardClient } from "@/components/celebrate/CreateCelebrateBoardClient";

export const metadata: Metadata = {
  title: "Birlikte Kutla — Ücretsiz Mühürlü Dijital Tebrik Zarfı & Anı Panosu",
  description:
    "Doğum günü, mezuniyet, düğün veya öğretmenler günü için hesap açmadan ortak dijital tebrik panosu oluşturun; sevdikleriniz not bıraksın, altın mühürlü zarf olarak açılsın.",
  alternates: { canonical: "/birlikte-kutla" },
};

export default function CelebrateCreatePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Surprillo — Birlikte Kutla Mühürlü Tebrik Zarfı",
    applicationCategory: "LifestyleApplication",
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
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 gap-3">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/ucretsiz-cekilis"
              className="hidden sm:inline-flex rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
            >
              Ücretsiz Çekiliş
            </Link>
            <Link
              href="/kayit"
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
            >
              Kurumsal Hesap Aç
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 space-y-6">
        <div className="text-center space-y-2.5">
          <span className="inline-flex items-center rounded-full bg-gold-soft/80 border border-gold/40 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-primary-deep">
            Ücretsiz · Hesap Gerektirmez
          </span>
          <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep leading-tight">
            Birlikte Kutla: Mühürlü Tebrik Zarfı
          </h1>
          <p className="text-sm text-muted max-w-xl mx-auto leading-relaxed">
            Doğum günü, mezuniyet, yeni bebek veya öğretmenler günü için aile ve arkadaşların
            ortak tebrik notlarını tek bir altın mühürlü dijital zarfta toplayın; ister online
            açılsın ister PDF hatıra defteri olarak saklansın.
          </p>
        </div>

        <CreateCelebrateBoardClient />
      </main>
    </div>
  );
}
