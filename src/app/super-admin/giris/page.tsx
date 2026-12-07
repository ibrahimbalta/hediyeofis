"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import { ArrowLeft, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const { locale, t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const copy =
    locale === "en"
      ? {
          badge: "Platform Administration",
          title: "Super Admin Sign In",
          subtitle: "Restricted access for Hediye Ofis platform administrators only.",
          invalidCreds: "Invalid email or password.",
          notAdmin: "This account does not have Super Admin privileges.",
          connErr: "Connection error during sign in.",
          submit: "Sign In to Super Admin",
          submitting: "Verifying...",
          back: "Back to Hediye Ofis",
        }
      : locale === "de"
        ? {
            badge: "Plattform-Verwaltung",
            title: "Super-Admin Anmeldung",
            subtitle: "Zugang ausschließlich für Hediye Ofis Plattform-Administratoren.",
            invalidCreds: "E-Mail oder Passwort ungültig.",
            notAdmin: "Dieses Konto hat keine Super-Admin-Rechte.",
            connErr: "Verbindungsfehler bei der Anmeldung.",
            submit: "Als Super-Admin anmelden",
            submitting: "Wird geprüft...",
            back: "Zurück zu Hediye Ofis",
          }
        : {
            badge: "Platform Yönetimi",
            title: "Süper Admin Girişi",
            subtitle: "Yalnızca yetkili Hediye Ofis sistem yöneticileri içindir.",
            invalidCreds: "E-posta adresi veya parola hatalı.",
            notAdmin: "Bu hesabın Süper Admin yetkisi bulunmamaktadır.",
            connErr: "Giriş sırasında bağlantı hatası oluştu.",
            submit: "Süper Admin Paneline Gir",
            submitting: "Doğrulanıyor...",
            back: "Hediye Ofis Ana Sayfası",
          };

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
        setError(copy.invalidCreds);
        setLoading(false);
        return;
      }

      const check = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!check.ok) {
        await signOut({ redirect: false });
        setError(copy.notAdmin);
        setLoading(false);
        return;
      }

      router.push("/sistem-yonetimi");
      router.refresh();
    } catch {
      setError(copy.connErr);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1C050E] via-[#2F0816] to-[#470E22] text-white flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3">
          <Link href="/">
            <Logo size="md" inverted showSlogan slogan={t.brand.slogan} />
          </Link>
          <LanguageSwitcher variant="dark" />
        </div>

        <div className="rounded-3xl border border-gold/35 bg-[#2A0815]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 border border-gold/40 text-gold">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
              {copy.badge}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
              {copy.title}
            </h1>
            <p className="text-xs text-white/70">{copy.subtitle}</p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-xs font-medium text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-semibold text-white/85">
                {t.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-gold/70" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@hediyeofis.com"
                  className="w-full rounded-xl border border-white/15 bg-white/8 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:border-gold focus:bg-white/12 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-semibold text-white/85">
                {t.auth.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-gold/70" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/15 bg-white/8 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:border-gold focus:bg-white/12 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F3D899] via-gold to-[#C8A14D] py-3 text-sm font-bold text-primary-deep hover:brightness-105 disabled:opacity-60 transition-all shadow-lg cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? copy.submitting : copy.submit}
            </button>
          </form>

          <div className="pt-2 text-center border-t border-white/10">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-gold transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {copy.back}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
