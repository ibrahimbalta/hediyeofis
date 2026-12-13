import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { CelebrateBoardClient } from "@/components/celebrate/CelebrateBoardClient";

export const metadata: Metadata = {
  title: "Ortak Tebrik Panosu — Surprillo",
  description: "Sevdikleriniz için ortak tebrik notunuzu bırakın.",
  robots: { index: false, follow: false },
};

export default async function CelebrateBoardSignPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-surface print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <Link
            href="/birlikte-kutla"
            className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            + Yeni Tebrik Zarfı
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-10">
        <CelebrateBoardClient slug={slug} mode="sign" />
      </main>
    </div>
  );
}
