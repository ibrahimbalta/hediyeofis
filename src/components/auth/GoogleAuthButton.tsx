"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

interface GoogleAuthButtonProps {
  callbackUrl?: string;
}

export function GoogleAuthButton({ callbackUrl = "/panel" }: GoogleAuthButtonProps) {
  const { locale } = useI18n();
  const [providers, setProviders] = useState<{ google: boolean; microsoft: boolean }>({
    google: false,
    microsoft: false,
  });
  const [loadingProvider, setLoadingProvider] = useState<"google" | "microsoft" | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/providers-status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) {
          setProviders({
            google: Boolean(d.google),
            microsoft: Boolean(d.microsoft),
          });
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  if (!providers.google && !providers.microsoft) return null;

  const googleLabel =
    locale === "tr"
      ? "Google ile Devam Et"
      : locale === "de"
        ? "Mit Google fortfahren"
        : "Continue with Google";

  const microsoftLabel =
    locale === "tr"
      ? "Microsoft 365 ile Devam Et"
      : locale === "de"
        ? "Mit Microsoft 365 fortfahren"
        : "Continue with Microsoft 365";

  const divider =
    locale === "tr"
      ? "veya e-posta ile"
      : locale === "de"
        ? "oder mit E-Mail"
        : "or continue with email";

  async function handleOAuth(provider: "google" | "microsoft") {
    setLoadingProvider(provider);
    await signIn(provider === "microsoft" ? "microsoft-entra-id" : "google", {
      callbackUrl,
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        {providers.google && (
          <button
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleOAuth("google")}
            className="min-h-11 w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-border-strong bg-white py-2.5 px-4 text-sm font-semibold text-foreground shadow-2xs hover:bg-surface-muted/70 active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer"
          >
            {loadingProvider === "google" ? (
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
            ) : (
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
            )}
            <span>{googleLabel}</span>
          </button>
        )}

        {providers.microsoft && (
          <button
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleOAuth("microsoft")}
            className="min-h-11 w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-border-strong bg-white py-2.5 px-4 text-sm font-semibold text-foreground shadow-2xs hover:bg-surface-muted/70 active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer"
          >
            {loadingProvider === "microsoft" ? (
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
            ) : (
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 21 21" aria-hidden="true">
                <rect x="1" y="1" width="9" height="9" fill="#F25022" />
                <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
                <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
                <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
              </svg>
            )}
            <span>{microsoftLabel}</span>
          </button>
        )}
      </div>

      <div className="relative flex items-center">
        <div className="flex-1 border-t border-border" />
        <span className="px-3 text-[11px] font-medium text-muted">{divider}</span>
        <div className="flex-1 border-t border-border" />
      </div>
    </div>
  );
}
