"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Building2, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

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
  const token = params.token;

  const [invite, setInvite] = useState<InviteInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/invitations/${token}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Davet bulunamadı.");
        setInvite(d.invitation);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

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
        setError(data.error || "Davet kabul edilemedi.");
        setSubmitting(false);
        return;
      }
      setSuccess(data.message);
      setTimeout(() => {
        router.push("/panel");
        router.refresh();
      }, 1200);
    } catch {
      setError("Bağlantı hatası oluştu.");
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
              <p className="text-sm">Davet doğrulanıyor...</p>
            </div>
          ) : error && !invite ? (
            <div className="space-y-3 py-4">
              <XCircle className="mx-auto h-12 w-12 text-kirmizi" />
              <h1 className="text-lg font-bold text-bordo-dark">Davet Geçersiz</h1>
              <p className="text-sm text-bordo-dark/70">{error}</p>
              <Link
                href="/"
                className="inline-block rounded-xl bg-bordo px-5 py-2.5 text-sm font-semibold text-white"
              >
                Ana Sayfaya Dön
              </Link>
            </div>
          ) : success ? (
            <div className="space-y-3 py-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h1 className="text-lg font-bold text-bordo-dark">Hoş Geldiniz!</h1>
              <p className="text-sm text-bordo-dark/80">{success}</p>
            </div>
          ) : invite ? (
            <>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-bordo/10 text-bordo">
                <Building2 className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-altin-dark">
                  Şirket Daveti
                </p>
                <h1 className="text-2xl font-bold text-bordo-dark">
                  {invite.company.name}
                </h1>
                <p className="text-sm text-bordo-dark/75">
                  <strong>{invite.invitedByName}</strong> sizi Hediye Ofis çalışma
                  alanına davet etti.
                </p>
              </div>

              <div className="rounded-xl bg-krem p-3.5 text-xs text-bordo-dark/80 border border-krem-border">
                Davet edilen e-posta: <strong>{invite.email}</strong>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {invite.status !== "PENDING" ? (
                <p className="text-sm font-semibold text-kirmizi">
                  Bu davet artık aktif değil ({invite.status}).
                </p>
              ) : (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleAccept}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-bordo py-3 text-sm font-semibold text-white hover:bg-bordo-dark disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Daveti Kabul Et
                  </button>
                  <Link
                    href={`/kayit?davet=${encodeURIComponent(token)}&email=${encodeURIComponent(
                      invite.email
                    )}`}
                    className="block w-full rounded-xl border border-krem-border bg-white py-2.5 text-sm font-semibold text-bordo-dark hover:bg-krem-soft transition-colors"
                  >
                    Yeni Hesap Oluşturarak Katıl
                  </Link>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
