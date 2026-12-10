"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2, Lock, Mail } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

export default function LoginPage() {
  const router = useRouter();
  const { locale, t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("E-posta adresi veya parola hatalı. Lütfen tekrar deneyin.");
        setLoading(false);
        return;
      }

      // Check user's companies to redirect to the right dashboard
      const compRes = await fetch("/api/companies");
      if (compRes.ok) {
        const data = await compRes.json();
        const first = data.companies?.[0];
        if (!first) {
          router.push("/sirket-olustur");
        } else if (first.role !== "EMPLOYEE") {
          router.push("/yonetici");
        } else {
          router.push("/panel");
        }
        router.refresh();
      } else {
        router.push("/panel");
      }
    } catch {
      setError("Giriş sırasında bir bağlantı hatası oluştu.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-krem flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3">
          <Link href="/">
            <Logo size="lg" showSlogan slogan={t.brand.slogan} />
          </Link>
          <LanguageSwitcher variant="light" />
        </div>

        <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1 text-center">
            <h1 className="text-2xl font-bold text-bordo-dark">{t.auth.loginTitle}</h1>
            <p className="text-sm text-bordo-dark/70">{t.auth.loginSubtitle}</p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <GoogleAuthButton callbackUrl="/panel" />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-semibold text-bordo-dark">
                {t.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-bordo/50" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-xl border border-krem-border bg-krem/40 py-2.5 pl-10 pr-4 text-sm text-bordo-dark placeholder:text-bordo/40 focus:border-bordo focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-semibold text-bordo-dark">
                  {t.auth.passwordLabel}
                </label>
                <Link
                  href="/sifremi-unuttum"
                  className="text-xs font-semibold text-bordo hover:underline"
                >
                  {locale === "tr"
                    ? "Şifremi unuttum?"
                    : locale === "de"
                      ? "Passwort vergessen?"
                      : "Forgot password?"}
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-bordo/50" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-krem-border bg-krem/40 py-2.5 pl-10 pr-4 text-sm text-bordo-dark placeholder:text-bordo/40 focus:border-bordo focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white hover:bg-bordo-dark disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? t.auth.loggingIn : t.auth.loginButton}
            </button>
          </form>

          <p className="text-center text-sm text-bordo-dark/75">
            {t.auth.noAccount}{" "}
            <Link href="/kayit" className="font-semibold text-kirmizi hover:underline">
              {t.auth.createAccountLink}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
