import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export const metadata = {
  title: "Çevrimdışı",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 text-center space-y-6">
      <Logo size="lg" showSlogan />
      <div className="max-w-md rounded-2xl border border-border bg-surface p-8 space-y-4 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <WifiOff className="h-6 w-6" />
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-primary-deep">
          İnternet bağlantısı yok
        </h1>
        <p className="text-sm text-muted leading-relaxed">
          Hediye Ofis şu anda sunucuya erişemiyor. Bağlantınız geri geldiğinde sayfayı
          yenileyerek devam edebilirsiniz.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-deep"
        >
          Tekrar Dene
        </Link>
      </div>
    </div>
  );
}
