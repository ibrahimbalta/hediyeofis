import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: "Gizlilik Politikası",
  description: "Hediye Ofis gizlilik ve çok kiracılı veri izolasyonu politikası.",
  alternates: { canonical: "/gizlilik" },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <Link href="/" className="text-xs font-semibold text-primary hover:underline">
            Ana Sayfa
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 space-y-5 text-sm text-foreground/85 leading-relaxed">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-primary-deep">
          Gizlilik Politikası
        </h1>
        <p>
          Hediye Ofis&apos;te her şirket kendi izole çalışma alanına sahiptir. Bir şirket
          başka bir şirketin çalışanlarını, etkinliklerini veya verilerini göremez.
        </p>
        <p>
          Gizli çekiliş sonuçları sunucu tarafında üretilir, değiştirilemez şekilde
          kilitlenir ve şirket yöneticisi dahil hiç kimse diğer çalışanların eşleşmelerini
          göremez. Hediye tercihleri yalnızca ilgili etkinlikte hediye alacak kişiye
          gösterilir.
        </p>
      </main>
    </div>
  );
}
