"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Loader2 } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function CreateCompanyPage() {
  const router = useRouter();
  const { locale, t } = useI18n();
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const c =
    locale === "tr"
      ? {
          title: "Şirketinizi Oluşturun",
          subtitle: "Şirket yöneticisi olarak çalışma alanınızı hemen başlatın.",
          nameLabel: "Şirket Adı",
          namePlaceholder: "Örn: Anadolu Teknoloji A.Ş.",
          industryLabel: "Sektör",
          optional: "(İsteğe bağlı)",
          industryPlaceholder: "Yazılım, Finans, Sağlık, E-ticaret...",
          descLabel: "Kısa Açıklama",
          descPlaceholder: "Ekibiniz hakkında kısa bir not...",
          creating: "Oluşturuluyor...",
          submit: "Şirketi Oluştur ve Devam Et",
          errCreate: "Şirket oluşturulamadı.",
          errConn: "Bağlantı hatası oluştu.",
        }
      : locale === "de"
        ? {
            title: "Unternehmen erstellen",
            subtitle: "Starten Sie Ihren Unternehmens-Workspace in wenigen Sekunden.",
            nameLabel: "Firmenname",
            namePlaceholder: "z. B. Acme Tech GmbH",
            industryLabel: "Branche",
            optional: "(Optional)",
            industryPlaceholder: "Software, Finanzen, Gesundheit, E-Commerce...",
            descLabel: "Kurzbeschreibung",
            descPlaceholder: "Eine kurze Notiz zu Ihrem Team...",
            creating: "Wird erstellt...",
            submit: "Unternehmen erstellen & fortfahren",
            errCreate: "Unternehmen konnte nicht erstellt werden.",
            errConn: "Verbindungsfehler aufgetreten.",
          }
        : {
            title: "Create Your Company",
            subtitle: "Launch your corporate workspace as an administrator in seconds.",
            nameLabel: "Company Name",
            namePlaceholder: "e.g. Acme Corp",
            industryLabel: "Industry",
            optional: "(Optional)",
            industryPlaceholder: "Software, Finance, Healthcare, E-commerce...",
            descLabel: "Short Description",
            descPlaceholder: "A short note about your team...",
            creating: "Creating...",
            submit: "Create Company & Continue",
            errCreate: "Could not create company.",
            errConn: "A connection error occurred.",
          };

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
        setError(data.error || c.errCreate);
        setLoading(false);
        return;
      }

      router.push("/yonetici");
      router.refresh();
    } catch {
      setError(c.errConn);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-krem flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex justify-center">
          <Link href="/">
            <Logo size="lg" showSlogan slogan={t.brand.slogan} />
          </Link>
        </div>

        <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-bordo/10 text-bordo">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-bordo-dark">{c.title}</h1>
              <p className="text-xs text-bordo-dark/70">{c.subtitle}</p>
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
                {c.nameLabel}
              </label>
              <input
                id="companyName"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={c.namePlaceholder}
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-4 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="industry" className="block text-sm font-semibold text-bordo-dark">
                {c.industryLabel} <span className="font-normal text-bordo/50">{c.optional}</span>
              </label>
              <input
                id="industry"
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder={c.industryPlaceholder}
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-4 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="description" className="block text-sm font-semibold text-bordo-dark">
                {c.descLabel} <span className="font-normal text-bordo/50">{c.optional}</span>
              </label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={c.descPlaceholder}
                className="w-full rounded-xl border border-krem-border bg-krem/40 px-4 py-2.5 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white hover:bg-bordo-dark disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? c.creating : c.submit}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
