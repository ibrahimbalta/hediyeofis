"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Building2, CheckCircle2, Loader2, LogOut, XCircle } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useI18n } from "@/components/i18n/I18nProvider";

interface InviteInfo {
  id: string;
  email: string;
  role: string;
  status: string;
  expiresAt: string;
  company: { id: string; name: string; industry: string | null };
  invitedByName: string;
}

export default function AcceptInvitePage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const { locale } = useI18n();
  const token = params.token;

  const [invite, setInvite] = useState<InviteInfo | null>(null);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const c =
    locale === "tr"
      ? {
          notFound: "Davet bulunamadı.",
          acceptErr: "Davet kabul edilemedi.",
          connErr: "Bağlantı hatası oluştu.",
          verifying: "Davet doğrulanıyor...",
          invalidTitle: "Davet Geçersiz",
          homeBtn: "Ana Sayfaya Dön",
          welcome: "Hoş Geldiniz!",
          eyebrow: "Şirket Daveti",
          invitedDesc: "sizi Surprillo çalışma alanına davet etti.",
          invitedEmail: "Davet edilen e-posta:",
          inactive: (st: string) => `Bu davet artık aktif değil (${st}).`,
          mismatchWarn: (curr: string, target: string) =>
            `Şu an ${curr} hesabıyla oturumunuz açık. Bu davet ${target} adresi için oluşturuldu.`,
          switchBtn: "Mevcut Oturumdan Çık ve Bu Hesapla Devam Et",
          acceptBtn: "Daveti Kabul Et",
          registerBtn: "Yeni Hesap Oluşturarak Katıl",
        }
      : locale === "de"
        ? {
            notFound: "Einladung nicht gefunden.",
            acceptErr: "Einladung konnte nicht angenommen werden.",
            connErr: "Verbindungsfehler.",
            verifying: "Einladung wird geprüft...",
            invalidTitle: "Ungültige Einladung",
            homeBtn: "Zur Startseite",
            welcome: "Willkommen!",
            eyebrow: "Unternehmenseinladung",
            invitedDesc: "hat Sie zum Surprillo-Workspace eingeladen.",
            invitedEmail: "Eingeladene E-Mail:",
            inactive: (st: string) => `Diese Einladung ist nicht mehr aktiv (${st}).`,
            mismatchWarn: (curr: string, target: string) =>
              `Sie sind aktuell als ${curr} angemeldet. Diese Einladung gilt für ${target}.`,
            switchBtn: "Abmelden & mit diesem Konto fortfahren",
            acceptBtn: "Einladung annehmen",
            registerBtn: "Neues Konto erstellen & beitreten",
          }
        : {
            notFound: "Invitation not found.",
            acceptErr: "Could not accept invitation.",
            connErr: "Connection error.",
            verifying: "Verifying invitation...",
            invalidTitle: "Invalid Invitation",
            homeBtn: "Back to Home",
            welcome: "Welcome!",
            eyebrow: "Company Invitation",
            invitedDesc: "invited you to join their Surprillo workspace.",
            invitedEmail: "Invited email:",
            inactive: (st: string) => `This invitation is no longer active (${st}).`,
            mismatchWarn: (curr: string, target: string) =>
              `You are currently signed in as ${curr}. This invitation was created for ${target}.`,
            switchBtn: "Sign Out & Continue with This Account",
            acceptBtn: "Accept Invitation",
            registerBtn: "Create Account & Join",
          };

  useEffect(() => {
    fetch(`/api/invitations/${token}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || c.notFound);
        setInvite(d.invitation);
        setCurrentUserEmail(d.currentUserEmail ?? null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const isWrongAccount = Boolean(
    invite &&
      currentUserEmail &&
      invite.email.toLowerCase() !== currentUserEmail.toLowerCase()
  );

  async function handleSwitchAccount() {
    setSwitchingAccount(true);
    await signOut({ callbackUrl: `/davet/${encodeURIComponent(token)}` });
  }

  async function handleAccept() {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/invitations/${token}`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push(
          `/kayit?davet=${encodeURIComponent(token)}&email=${encodeURIComponent(
            invite?.email ?? ""
          )}`
        );
        return;
      }
      if (!res.ok) {
        setError(data.error || c.acceptErr);
        setSubmitting(false);
        return;
      }
      setSuccess(data.message);
      setTimeout(() => {
        router.push("/panel");
        router.refresh();
      }, 1200);
    } catch {
      setError(c.connErr);
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-krem flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Link href="/">
            <Logo size="lg" showSlogan />
          </Link>
        </div>

        <div className="card-surface rounded-2xl p-6 sm:p-8 text-center space-y-5">
          {loading ? (
            <div className="py-8 flex flex-col items-center gap-3 text-bordo-dark/70">
              <Loader2 className="h-7 w-7 animate-spin text-bordo" />
              <p className="text-sm">{c.verifying}</p>
            </div>
          ) : error && !invite ? (
            <div className="space-y-3 py-4">
              <XCircle className="mx-auto h-12 w-12 text-kirmizi" />
              <h1 className="text-lg font-bold text-bordo-dark">{c.invalidTitle}</h1>
              <p className="text-sm text-bordo-dark/70">{error}</p>
              <Link
                href="/"
                className="inline-block rounded-xl bg-bordo px-5 py-2.5 text-sm font-semibold text-white"
              >
                {c.homeBtn}
              </Link>
            </div>
          ) : success ? (
            <div className="space-y-3 py-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h1 className="text-lg font-bold text-bordo-dark">{c.welcome}</h1>
              <p className="text-sm text-bordo-dark/80">{success}</p>
            </div>
          ) : invite ? (
            <>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-bordo/10 text-bordo">
                <Building2 className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-altin-dark">
                  {c.eyebrow}
                </p>
                <h1 className="text-2xl font-bold text-bordo-dark">
                  {invite.company.name}
                </h1>
                <p className="text-sm text-bordo-dark/75">
                  <strong>{invite.invitedByName}</strong> {c.invitedDesc}
                </p>
              </div>

              <div className="rounded-xl bg-krem p-3.5 text-xs text-bordo-dark/80 border border-krem-border">
                {c.invitedEmail} <strong>{invite.email}</strong>
              </div>

              {isWrongAccount && currentUserEmail && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900 space-y-3">
                  <p className="text-xs leading-relaxed">
                    {c.mismatchWarn(currentUserEmail, invite.email)}
                  </p>
                  <button
                    type="button"
                    disabled={switchingAccount}
                    onClick={handleSwitchAccount}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-2.5 px-4 text-xs font-semibold text-white hover:bg-bordo-dark disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {switchingAccount ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <LogOut className="h-3.5 w-3.5" />
                    )}
                    {c.switchBtn}
                  </button>
                </div>
              )}

              {error && !isWrongAccount && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {invite.status !== "PENDING" ? (
                <p className="text-sm font-semibold text-kirmizi">
                  {c.inactive(invite.status)}
                </p>
              ) : !isWrongAccount ? (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleAccept}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white hover:bg-bordo-dark disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {c.acceptBtn}
                  </button>
                  <Link
                    href={`/kayit?davet=${encodeURIComponent(token)}&email=${encodeURIComponent(
                      invite.email
                    )}`}
                    className="block w-full rounded-xl border border-krem-border bg-white py-2.5 text-sm font-semibold text-bordo-dark hover:bg-krem-soft transition-colors"
                  >
                    {c.registerBtn}
                  </Link>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
