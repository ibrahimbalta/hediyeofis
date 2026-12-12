"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { CheckCircle2, Loader2, Lock, Mail, PlayCircle, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const magicParam = searchParams.get("magic");
  const { locale, t } = useI18n();

  const [mode, setMode] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [magicSuccess, setMagicSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [redeemingMagic, setRedeemingMagic] = useState(Boolean(magicParam));

  async function redirectAfterLogin() {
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
  }

  // Auto-redeem ?magic=<token> link from email
  useEffect(() => {
    if (!magicParam) return;
    let active = true;
    setRedeemingMagic(true);
    setError(null);

    signIn("magic-link", { token: magicParam, redirect: false })
      .then(async (res) => {
        if (!active) return;
        if (res?.error) {
          setError(
            locale === "tr"
              ? "Tek tıkla giriş bağlantısı geçersiz veya süresi dolmuş. Yeni bir bağlantı isteyebilirsiniz."
              : locale === "de"
                ? "Der Anmeldelink ist ungültig oder abgelaufen."
                : "This sign-in link is invalid or has expired."
          );
          setRedeemingMagic(false);
          return;
        }
        await redirectAfterLogin();
      })
      .catch(() => {
        if (!active) return;
        setError(
          locale === "tr"
            ? "Bağlantı doğrulanırken bir hata oluştu."
            : "Could not verify sign-in link."
        );
        setRedeemingMagic(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [magicParam]);

  async function handleDemoLogin() {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await signIn("credentials", {
        email: "demo@novatech.com.tr",
        password: "Demo2026!",
        redirect: false,
      });
      if (res?.error) {
        setError(
          locale === "tr"
            ? "Demo hesabı şu an aktif değil."
            : "Demo workspace is currently unavailable."
        );
        setDemoLoading(false);
        return;
      }
      router.push("/yonetici");
      router.refresh();
    } catch {
      setError(
        locale === "tr"
          ? "Demo girişi sırasında hata oluştu."
          : "Could not sign into demo workspace."
      );
      setDemoLoading(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMagicSuccess(null);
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

      await redirectAfterLogin();
    } catch {
      setError("Giriş sırasında bir bağlantı hatası oluştu.");
      setLoading(false);
    }
  }

  async function handleMagicSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMagicSuccess(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), locale }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Bağlantı gönderilemedi.");
      } else {
        setMagicSuccess(json.message);
      }
    } catch {
      setError("Bağlantı gönderilirken hata oluştu.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card-surface rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold text-bordo-dark">{t.auth.loginTitle}</h1>
        <p className="text-sm text-bordo-dark/70">{t.auth.loginSubtitle}</p>
      </div>

      {redeemingMagic && (
        <div className="rounded-xl border border-gold/50 bg-gold-soft/70 px-4 py-3 text-sm text-primary-deep flex items-center justify-center gap-2 font-semibold">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          {locale === "tr"
            ? "Tek tıkla giriş doğrulanıyor..."
            : locale === "de"
              ? "1-Klick-Anmeldung wird geprüft..."
              : "Verifying your 1-click sign-in link..."}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-error/25 bg-error-soft px-4 py-3 text-sm text-error">
          {error}
        </div>
      )}

      {magicSuccess && (
        <div className="rounded-xl border border-success/30 bg-success-soft px-4 py-3 text-sm text-success flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{magicSuccess}</span>
        </div>
      )}

      <GoogleAuthButton callbackUrl="/panel" />

      {/* Password vs Passwordless Magic Link Toggle */}
      <div className="grid grid-cols-2 rounded-xl border border-border bg-surface-muted/80 p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            setMode("password");
            setError(null);
            setMagicSuccess(null);
          }}
          className={`rounded-lg py-2 transition-all cursor-pointer ${
            mode === "password"
              ? "bg-surface text-primary-deep shadow-2xs"
              : "text-muted hover:text-foreground"
          }`}
        >
          {locale === "tr" ? "Parola ile Giriş" : locale === "de" ? "Mit Passwort" : "Password"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("magic");
            setError(null);
            setMagicSuccess(null);
          }}
          className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 transition-all cursor-pointer ${
            mode === "magic"
              ? "bg-surface text-primary-deep shadow-2xs"
              : "text-muted hover:text-foreground"
          }`}
        >
          <Sparkles className="h-3 w-3 text-gold-dark" />
          {locale === "tr"
            ? "Şifresiz Link"
            : locale === "de"
              ? "1-Klick-Link"
              : "Magic Link"}
        </button>
      </div>

      {mode === "password" ? (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-semibold text-bordo-dark">
              {t.auth.emailLabel}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-bordo/50" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="min-h-11 w-full rounded-xl border border-border bg-background/55 py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted/70 transition-[border-color,background-color,box-shadow] duration-150 hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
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
              <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-bordo/50" />
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-11 w-full rounded-xl border border-border bg-background/55 py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted/70 transition-[border-color,background-color,box-shadow] duration-150 hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || redeemingMagic}
            className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(84,19,41,0.18)] hover:bg-bordo-dark hover:shadow-[0_4px_12px_rgba(84,19,41,0.22)] active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? t.auth.loggingIn : t.auth.loginButton}
          </button>
        </form>
      ) : (
        <form onSubmit={handleMagicSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="magic-email" className="block text-sm font-semibold text-bordo-dark">
              {t.auth.emailLabel}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-bordo/50" />
              <input
                id="magic-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="min-h-11 w-full rounded-xl border border-border bg-background/55 py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted/70 transition-[border-color,background-color,box-shadow] duration-150 hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
            <p className="text-[11px] text-muted">
              {locale === "tr"
                ? "E-posta adresinize 15 dakika geçerli tek tıkla giriş bağlantısı göndeririz — parola gerekmez."
                : locale === "de"
                  ? "Wir senden Ihnen einen 15 Minuten gültigen 1-Klick-Link — kein Passwort nötig."
                  : "We'll email you a 15-minute 1-click sign-in link — no password required."}
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || redeemingMagic}
            className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(84,19,41,0.18)] hover:bg-bordo-dark hover:shadow-[0_4px_12px_rgba(84,19,41,0.22)] active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-gold" />
            )}
            {locale === "tr"
              ? "Tek Tıkla Giriş Linki Gönder"
              : locale === "de"
                ? "1-Klick-Link senden"
                : "Send 1-Click Sign-In Link"}
          </button>
        </form>
      )}

      <p className="text-center text-sm text-bordo-dark/75">
        {t.auth.noAccount}{" "}
        <Link href="/kayit" className="font-semibold text-kirmizi hover:underline">
          {t.auth.createAccountLink}
        </Link>
      </p>

      {/* 1-Click 50-Employee Live Corporate Demo Box */}
      <div className="rounded-xl border border-gold/55 bg-gold-soft/60 p-4 space-y-2.5 text-center">
        <p className="text-xs font-bold text-primary-deep">
          {locale === "tr"
            ? "Kayıt olmadan 50 kişilik kurumsal demoyu inceleyin"
            : locale === "de"
              ? "50-Personen-Live-Demo ohne Registrierung testen"
              : "Explore our 50-employee corporate demo — no signup needed"}
        </p>
        <p className="text-[11px] text-primary-deep/75">
          {locale === "tr"
            ? "NovaTech Yazılım A.Ş. · 6 Departman · 3 Etkinlik · Canlı Zarf & TV Modu"
            : locale === "de"
              ? "NovaTech GmbH · 6 Abteilungen · 3 Events · Umschlag & TV-Modus"
              : "NovaTech Inc. · 6 Departments · 3 Events · Live Envelope & TV Mode"}
        </p>
        <button
          type="button"
          disabled={demoLoading || loading || redeemingMagic}
          onClick={handleDemoLogin}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gold py-2.5 px-4 text-xs font-bold text-primary-deep hover:bg-[#dfbf73] disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
        >
          {demoLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <PlayCircle className="h-4 w-4" />
          )}
          {locale === "tr"
            ? "50 Kişilik Canlı Demoya Tek Tıkla Gir"
            : locale === "de"
              ? "Mit 1 Klick zur Live-Demo"
              : "Enter 50-Person Live Demo (1 Click)"}
        </button>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-krem flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3">
          <Link href="/">
            <Logo size="lg" showSlogan slogan={t.brand.slogan} />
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
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
