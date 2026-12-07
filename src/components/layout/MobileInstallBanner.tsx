"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "ho_pwa_banner_dismissed_v1";

export function MobileInstallBanner() {
  const { locale } = useI18n();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // ignore storage errors
    }

    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) && !("MSStream" in window);
    const isMobile = /Android|iPhone|iPad|iPod/i.test(ua);

    let iosTimer: number | undefined;
    if (isIos) {
      iosTimer = window.setTimeout(() => {
        setShowIosHint(true);
        setDismissed(false);
      }, 1200);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      if (!isMobile) return;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => {
      if (iosTimer !== undefined) window.clearTimeout(iosTimer);
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  function handleDismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  }

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDeferredPrompt(null);
      setDismissed(true);
    }
  }

  if (dismissed || (!deferredPrompt && !showIosHint)) return null;

  const copy =
    locale === "en"
      ? {
          title: "Install Hediye Ofis App",
          desc: showIosHint
            ? "Tap Share → Add to Home Screen for app experience."
            : "Add to your home screen for instant 1-tap access.",
          btn: "Install",
        }
      : locale === "de"
        ? {
            title: "Hediye Ofis App installieren",
            desc: showIosHint
              ? "Tippe auf Teilen → Zum Home-Bildschirm für App-Feeling."
              : "Für sofortigen Zugriff zum Startbildschirm hinzufügen.",
            btn: "Installieren",
          }
        : {
            title: "Hediye Ofis Uygulamasını Yükle",
            desc: showIosHint
              ? "Paylaş → Ana Ekrana Ekle ile uygulama gibi kullanın."
              : "Tek dokunuşla telefonunuza uygulama olarak ekleyin.",
            btn: "Yükle",
          };

  return (
    <div className="fixed inset-x-3 bottom-32 z-40 lg:hidden print:hidden">
      <div className="flex items-center gap-3 rounded-2xl border border-gold/50 bg-primary-deep/95 px-3.5 py-3 text-white shadow-2xl backdrop-blur-md">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/20 text-gold">
          <Smartphone className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-white truncate">{copy.title}</p>
          <p className="text-[11px] text-white/75 leading-snug">{copy.desc}</p>
        </div>
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstall}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-gold px-3 py-2 text-xs font-bold text-primary-deep active:scale-95 transition-transform cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {copy.btn}
          </button>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Kapat"
          className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
