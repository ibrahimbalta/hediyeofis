"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, Lock } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { useI18n } from "@/components/i18n/I18nProvider";

function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const { locale } = useI18n();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const c =
    locale === "tr"
      ? {
          title: "Yeni Şifre Belirle",
          subtitle: "Hesabınız için en az 8 karakterli yeni bir şifre oluşturun.",
          pwLabel: "Yeni Şifre",
          confirmLabel: "Yeni Şifre (Tekrar)",
          submit: "Şifremi Güncelle",
          saving: "Güncelleniyor...",
          mismatch: "Şifreler eşleşmiyor.",
          tooShort: "Şifre en az 8 karakter olmalıdır.",
          missingToken: "Geçersiz veya eksik şifre sıfırlama bağlantısı.",
          successTitle: "Şifreniz Güncellendi!",
          successDesc: "Artık yeni şifrenizle hesabınıza giriş yapabilirsiniz.",
          loginBtn: "Giriş Yap",
        }
      : locale === "de"
        ? {
            title: "Neues Passwort festlegen",
            subtitle: "Wählen Sie ein neues Passwort mit mindestens 8 Zeichen.",
            pwLabel: "Neues Passwort",
            confirmLabel: "Passwort bestätigen",
            submit: "Passwort speichern",
            saving: "Wird gespeichert...",
            mismatch: "Passwörter stimmen nicht überein.",
            tooShort: "Das Passwort muss mindestens 8 Zeichen lang sein.",
            missingToken: "Ungültiger oder fehlender Link zum Zurücksetzen.",
            successTitle: "Passwort aktualisiert!",
            successDesc: "Sie können sich jetzt mit Ihrem neuen Passwort anmelden.",
            loginBtn: "Anmelden",
          }
        : {
            title: "Set New Password",
            subtitle: "Create a new password with at least 8 characters.",
            pwLabel: "New Password",
            confirmLabel: "Confirm New Password",
            submit: "Update Password",
            saving: "Updating...",
            mismatch: "Passwords do not match.",
            tooShort: "Password must be at least 8 characters.",
            missingToken: "Invalid or missing password reset link.",
            successTitle: "Password Updated!",
            successDesc: "You can now sign in with your new password.",
            loginBtn: "Sign In",
          };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError(c.missingToken);
      return;
    }
    if (password.length < 8) {
      setError(c.tooShort);
      return;
    }
    if (password !== confirm) {
      setError(c.mismatch);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || c.missingToken);
        return;
      }
      setDone(true);
    } catch {
      setError(c.missingToken);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold text-bordo-dark">{c.title}</h1>
        <p className="text-sm text-bordo-dark/70">{c.subtitle}</p>
      </div>

      {done ? (
        <div className="space-y-4 text-center py-2">
          <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-bordo-dark">{c.successTitle}</h2>
            <p className="text-sm text-bordo-dark/75">{c.successDesc}</p>
          </div>
          <Link
            href="/giris"
            className="inline-flex w-full items-center justify-center rounded-xl bg-bordo py-3 text-sm font-semibold text-white hover:bg-bordo-dark transition-colors"
          >
            {c.loginBtn}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="pw" className="block text-sm font-semibold text-bordo-dark">
              {c.pwLabel}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-bordo/50" />
              <input
                id="pw"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-krem-border bg-krem/40 py-2.5 pl-10 pr-4 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirm" className="block text-sm font-semibold text-bordo-dark">
              {c.confirmLabel}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-bordo/50" />
              <input
                id="confirm"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-krem-border bg-krem/40 py-2.5 pl-10 pr-4 text-sm text-bordo-dark focus:border-bordo focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white hover:bg-bordo-dark disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? c.saving : c.submit}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-krem flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Logo size="md" showSlogan />
          </Link>
          <LanguageSwitcher variant="light" />
        </div>
        <Suspense fallback={<div className="card-surface rounded-2xl p-8 text-center text-sm">...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
