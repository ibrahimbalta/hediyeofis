import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { CelebrateBoardClient } from "@/components/celebrate/CelebrateBoardClient";

export const metadata: Metadata = {
  title: "Mühürlü Sürpriz Tebrik Zarfı — Surprillo",
  description: "Sevdiklerinizden gelen altın mühürlü sürpriz tebrik zarfını açın!",
  robots: { index: false, follow: false },
};

export default async function CelebrateEnvelopePage({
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
            Sen de Oluştur
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
        <CelebrateBoardClient slug={slug} mode="envelope" />
      </main>
    </div>
  );
}
