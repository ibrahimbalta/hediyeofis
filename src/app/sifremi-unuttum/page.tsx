"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function ForgotPasswordPage() {
  const { locale } = useI18n();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const c =
    locale === "tr"
      ? {
          title: "Şifremi Unuttum",
          subtitle: "E-posta adresinizi girin, şifre sıfırlama bağlantısını hemen gönderelim.",
          emailLabel: "E-posta Adresi",
          submit: "Sıfırlama Bağlantısı Gönder",
          sending: "Gönderiliyor...",
          backLogin: "Giriş Sayfasına Dön",
          errFallback: "Bir hata oluştu. Lütfen tekrar deneyin.",
        }
      : locale === "de"
        ? {
            title: "Passwort vergessen",
            subtitle: "Geben Sie Ihre E-Mail-Adresse ein — wir senden Ihnen einen Link zum Zurücksetzen.",
            emailLabel: "E-Mail-Adresse",
            submit: "Link senden",
            sending: "Wird gesendet...",
            backLogin: "Zurück zum Login",
            errFallback: "Ein Fehler ist aufgetreten. Bitte erneut versuchen.",
          }
        : {
            title: "Forgot Password",
            subtitle: "Enter your email address and we'll send you a secure password reset link.",
            emailLabel: "Email Address",
            submit: "Send Reset Link",
            sending: "Sending...",
            backLogin: "Back to Sign In",
            errFallback: "Something went wrong. Please try again.",
          };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || c.errFallback);
        return;
      }
      setSentMessage(data.message);
    } catch {
      setError(c.errFallback);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-krem flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Logo size="md" showSlogan />
          </Link>
          <LanguageSwitcher variant="light" />
        </div>

        <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1 text-center">
            <h1 className="text-2xl font-bold text-bordo-dark">{c.title}</h1>
            <p className="text-sm text-bordo-dark/70">{c.subtitle}</p>
          </div>

          {sentMessage ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
              <p className="text-sm font-medium text-emerald-900">{sentMessage}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-semibold text-bordo-dark">
                  {c.emailLabel}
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

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white hover:bg-bordo-dark disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? c.sending : c.submit}
              </button>
            </form>
          )}

          <div className="text-center">
            <Link
              href="/giris"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-bordo hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {c.backLogin}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
