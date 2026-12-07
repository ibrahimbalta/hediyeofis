"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Loader2 } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export default function CreateCompanyPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, industry, description }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/giris");
          return;
        }
        setError(data.error || "Şirket oluşturulamadı.");
        setLoading(false);
        return;
      }

      router.push("/yonetici");
      router.refresh();
    } catch {
      setError("Bağlantı hatası oluştu.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-krem flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex justify-center">
          <Link href="/">
            <Logo size="lg" showSlogan />
          </Link>
        </div>

        <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-bordo/10 text-bordo">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-bordo-dark">Şirketinizi Oluşturun</h1>
              <p className="text-xs text-bordo-dark/70">
                Şirket yöneticisi olarak çalışma alanınızı hemen başlatın.
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="companyName" className="block text-sm font-semibold text-bordo-dark">
                Şirket Adı
              </label>
              <input
                id="companyName"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Örn: Anadolu Teknoloji A.Ş."
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-4 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="industry" className="block text-sm font-semibold text-bordo-dark">
                Sektör <span className="font-normal text-bordo/50">(İsteğe bağlı)</span>
              </label>
              <input
                id="industry"
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="Yazılım, Finans, Sağlık, E-ticaret..."
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-4 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="description" className="block text-sm font-semibold text-bordo-dark">
                Kısa Açıklama <span className="font-normal text-bordo/50">(İsteğe bağlı)</span>
              </label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ekibiniz hakkında kısa bir not..."
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-4 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white hover:bg-bordo-dark disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Oluşturuluyor..." : "Şirketi Oluştur ve Devam Et"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
