import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { QuickDrawRevealClient } from "@/components/quick-draw/QuickDrawRevealClient";

export const metadata: Metadata = {
  title: "Gizemli Zarf",
  robots: { index: false, follow: false },
};

export default async function QuickDrawRevealPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12 space-y-6">
      <Link href="/">
        <Logo size="md" showSlogan />
      </Link>
      <div className="w-full max-w-lg">
        <QuickDrawRevealClient token={token} />
      </div>
    </div>
  );
}
