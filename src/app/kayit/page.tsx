"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

function RegisterForm() {
  const router = useRouter();
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("davet") ?? "";
  const prefillEmail = searchParams.get("email") ?? "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [kvkkConsent, setKvkkConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          department,
          jobTitle,
          kvkkConsent,
          inviteToken: inviteToken || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Kayıt işlemi başarısız oldu.");
        setLoading(false);
        return;
      }

      const signInRes = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (signInRes?.error) {
        router.push("/giris");
        return;
      }

      if (data.joinedCompanyId) {
        router.push("/panel");
      } else {
        router.push("/sirket-olustur");
      }
      router.refresh();
    } catch {
      setError("Kayıt sırasında bağlantı hatası oluştu.");
      setLoading(false);
    }
  }

  return (
    <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold text-bordo-dark">{t.auth.registerTitle}</h1>
        <p className="text-sm text-bordo-dark/70">{t.auth.registerSubtitle}</p>
      </div>

      {error && (
        <div className="rounded-xl border border-error/25 bg-error-soft px-4 py-3 text-sm text-error">
          {error}
        </div>
      )}

      <GoogleAuthButton callbackUrl={inviteToken ? `/davet/${inviteToken}` : "/panel"} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="name" className="block text-sm font-semibold text-bordo-dark">
            Ad Soyad
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ayşe Yılmaz"
            className="min-h-11 w-full rounded-xl border border-border bg-background/55 px-4 py-2.5 text-sm text-foreground placeholder:text-muted/70 transition-[border-color,background-color,box-shadow] duration-150 hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-semibold text-bordo-dark">
            Kurumsal E-posta
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ayse.yilmaz@sirket.com"
            className="min-h-11 w-full rounded-xl border border-border bg-background/55 px-4 py-2.5 text-sm text-foreground placeholder:text-muted/70 transition-[border-color,background-color,box-shadow] duration-150 hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-sm font-semibold text-bordo-dark">
            Parola (en az 8 karakter)
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Güçlü bir parola belirleyin"
            className="min-h-11 w-full rounded-xl border border-border bg-background/55 px-4 py-2.5 text-sm text-foreground placeholder:text-muted/70 transition-[border-color,background-color,box-shadow] duration-150 hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="department" className="block text-sm font-semibold text-bordo-dark">
              Departman <span className="font-normal text-bordo/50">(İsteğe bağlı)</span>
            </label>
            <input
              id="department"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Yazılım, Pazarlama..."
              className="min-h-11 w-full rounded-xl border border-border bg-background/55 px-4 py-2.5 text-sm text-foreground placeholder:text-muted/70 transition-[border-color,background-color,box-shadow] duration-150 hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="jobTitle" className="block text-sm font-semibold text-bordo-dark">
              Unvan <span className="font-normal text-bordo/50">(İsteğe bağlı)</span>
            </label>
            <input
              id="jobTitle"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Ürün Tasarımcısı..."
              className="min-h-11 w-full rounded-xl border border-border bg-background/55 px-4 py-2.5 text-sm text-foreground placeholder:text-muted/70 transition-[border-color,background-color,box-shadow] duration-150 hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 rounded-xl bg-background/70 p-3.5 border border-border hover:border-border-strong transition-colors cursor-pointer">
          <input
            type="checkbox"
            checked={kvkkConsent}
            onChange={(e) => setKvkkConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
          />
          <span className="text-xs text-bordo-dark/80 leading-relaxed">
            Kişisel verilerimin 6698 sayılı KVKK kapsamında yalnızca Hediye Ofis
            şirket içi hediyeleşme süreçleri için işlenmesini okudum ve onaylıyorum.
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(84,19,41,0.18)] hover:bg-bordo-dark hover:shadow-[0_4px_12px_rgba(84,19,41,0.22)] active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? t.auth.registering : t.auth.registerButton}
        </button>
      </form>

      <p className="text-center text-sm text-bordo-dark/75">
        {t.auth.haveAccount}{" "}
        <Link href="/giris" className="font-semibold text-kirmizi hover:underline">
          {t.auth.loginLink}
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-krem flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3">
          <Link href="/">
            <Logo size="lg" showSlogan />
          </Link>
          <LanguageSwitcher variant="light" />
        </div>
        <Suspense
          fallback={
            <div className="card-surface rounded-2xl p-8 text-center text-sm text-bordo-dark/70">
              Yükleniyor...
            </div>
          }
        >
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}
