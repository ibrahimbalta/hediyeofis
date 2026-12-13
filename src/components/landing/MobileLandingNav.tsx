"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Gift, Heart, LogIn, Menu, Sparkles, X } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";

export function MobileLandingMenuButton({
  isAuthenticated,
  dashboardHref,
}: {
  isAuthenticated: boolean;
  dashboardHref: string;
}) {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const links = [
    { href: "#nasil-calisir", label: t.landing.nav.howItWorks },
    { href: "#ozellikler", label: t.landing.nav.features },
    { href: "#paketler", label: t.landing.nav.pricing },
    { href: "#sss", label: t.landing.nav.faq },
  ];

  const drawer = (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm lg:hidden"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-[100] flex h-[100dvh] w-[85vw] max-w-xs flex-col justify-between bg-[#240611] text-white border-l-2 border-gold/50 p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[0_0_50px_rgba(0,0,0,0.85)] lg:hidden"
          >
            <div className="space-y-5 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <span className="font-[family-name:var(--font-display)] text-lg font-bold text-gold whitespace-nowrap">
                  Surprillo
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Kapat"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex justify-center">
                <LanguageSwitcher variant="dark" />
              </div>

              <nav className="space-y-1.5">
                {links.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center rounded-xl bg-white/5 px-4 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.99] transition-all"
                  >
                    {item.label}
                  </a>
                ))}
                <Link
                  href="/ucretsiz-cekilis"
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center gap-2 rounded-xl bg-gold/15 border border-gold/40 px-4 text-sm font-bold text-gold hover:bg-gold/25"
                >
                  <Sparkles className="h-4 w-4" />
                  {t.landing.nav.quickDraw}
                </Link>
                <Link
                  href="/birlikte-kutla"
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center gap-2 rounded-xl bg-white/8 border border-white/15 px-4 text-sm font-bold text-white hover:bg-white/15"
                >
                  <Heart className="h-4 w-4 text-gold" />
                  {locale === "tr"
                    ? "Birlikte Kutla (Tebrik Zarfı)"
                    : locale === "de"
                      ? "Gemeinsam Feiern"
                      : "Celebrate Together"}
                </Link>
              </nav>
            </div>

            <div className="space-y-2.5 border-t border-white/15 pt-4">
              {isAuthenticated ? (
                <Link
                  href={dashboardHref}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold text-sm font-bold text-primary-deep shadow-md"
                >
                  {t.landing.nav.goToPanel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/kayit"
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold text-sm font-bold text-primary-deep shadow-md"
                  >
                    {t.landing.nav.startFree}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/giris"
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 text-sm font-semibold text-white"
                  >
                    <LogIn className="h-4 w-4" />
                    {t.landing.nav.login}
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.nav.menu}
        className="inline-flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary text-white shadow-sm active:scale-95 transition-transform cursor-pointer"
      >
        <Menu className="h-5 w-5" />
      </button>
      {typeof document !== "undefined" ? createPortal(drawer, document.body) : null}
    </>
  );
}

export function MobileLandingBottomBar({
  isAuthenticated,
  dashboardHref,
}: {
  isAuthenticated: boolean;
  dashboardHref: string;
}) {
  const { locale, t } = useI18n();

  return (
    <div className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 rounded-2xl border border-gold/40 bg-[#240611]/95 backdrop-blur-xl p-2 shadow-[0_10px_32px_rgba(0,0,0,0.45)] md:hidden">
      <div
        className={`mx-auto grid max-w-md gap-2 ${
          isAuthenticated ? "grid-cols-2" : "grid-cols-3"
        }`}
      >
        <Link
          href="/ucretsiz-cekilis"
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-gold/45 bg-[#3E0D1F] px-2 text-xs font-bold text-gold active:scale-95 transition-transform"
        >
          <Gift className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{t.landing.footer.quickDraw}</span>
        </Link>

        {isAuthenticated ? (
          <Link
            href={dashboardHref}
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-gold px-2 text-xs font-bold text-primary-deep shadow-md active:scale-95 transition-transform"
          >
            <span className="truncate">{t.landing.nav.goToPanel}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        ) : (
          <>
            <Link
              href="/giris"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-white/25 bg-[#3E0D1F] px-2 text-xs font-semibold text-white active:scale-95 transition-transform"
            >
              <span className="truncate">{t.landing.nav.login}</span>
            </Link>
            <Link
              href="/kayit"
              className="inline-flex h-11 w-full items-center justify-center gap-1 rounded-xl bg-gold px-2 text-xs font-bold text-primary-deep shadow-md active:scale-95 transition-transform"
            >
              <span className="truncate">{t.landing.nav.startFree}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
