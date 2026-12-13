import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { CelebrateBoardClient } from "@/components/celebrate/CelebrateBoardClient";
import { getServerI18n } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Sealed Celebration Envelope — Surprillo",
  description: "Open your gold-sealed surprise celebration envelope!",
  robots: { index: false, follow: false },
};

export default async function CelebrateEnvelopePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, { locale }] = await Promise.all([params, getServerI18n()]);
  const createLabel =
    locale === "tr"
      ? "Sen de Oluştur"
      : locale === "de"
        ? "Selbst erstellen"
        : "Create Yours";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-surface print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 gap-3">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher variant="light" className="hidden sm:inline-flex" />
            <Link
              href="/birlikte-kutla"
              className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
            >
              {createLabel}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
        <CelebrateBoardClient slug={slug} mode="envelope" />
      </main>
    </div>
  );
}
