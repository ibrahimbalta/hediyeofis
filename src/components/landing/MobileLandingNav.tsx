"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Gift, LogIn, Menu, Sparkles, X } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";

export function MobileLandingMenuButton({
  isAuthenticated,
  dashboardHref,
}: {
  isAuthenticated: boolean;
  dashboardHref: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "#nasil-calisir", label: t.landing.nav.howItWorks },
    { href: "#ozellikler", label: t.landing.nav.features },
    { href: "#paketler", label: t.landing.nav.pricing },
    { href: "#sss", label: t.landing.nav.faq },
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.nav.menu}
        className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white active:scale-95 transition-transform cursor-pointer"
      >
        <Menu className="h-5 w-5" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs lg:hidden"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 right-0 z-50 flex w-[84vw] max-w-xs flex-col justify-between bg-[#240611] text-white border-l border-gold/30 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl lg:hidden"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-[family-name:var(--font-display)] text-lg font-bold text-gold">
                    Hediye Ofis
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Kapat"
                    className="rounded-xl p-2 text-white/80 hover:bg-white/10 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex justify-center">
                  <LanguageSwitcher variant="dark" />
                </div>

                <nav className="space-y-1">
                  {links.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 items-center rounded-xl px-3.5 text-sm font-semibold text-white/90 hover:bg-white/10 active:scale-[0.99] transition-all"
                    >
                      {item.label}
                    </a>
                  ))}
                  <Link
                    href="/ucretsiz-cekilis"
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center gap-2 rounded-xl px-3.5 text-sm font-bold text-gold hover:bg-white/10"
                  >
                    <Sparkles className="h-4 w-4" />
                    {t.landing.nav.quickDraw}
                  </Link>
                </nav>
              </div>

              <div className="space-y-2.5 border-t border-white/10 pt-4">
                {isAuthenticated ? (
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold text-sm font-bold text-primary-deep"
                  >
                    {t.landing.nav.goToPanel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/kayit"
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold text-sm font-bold text-primary-deep"
                    >
                      {t.landing.nav.startFree}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/giris"
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/8 text-sm font-semibold text-white"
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
  const { t } = useI18n();

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/25 bg-[#240611]/95 px-3 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-xl shadow-[0_-8px_28px_rgba(0,0,0,0.35)] md:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2">
        <Link
          href="/ucretsiz-cekilis"
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-gold/40 bg-white/8 px-3 text-xs font-bold text-gold active:scale-95 transition-transform"
        >
          <Gift className="h-4 w-4 shrink-0" />
          <span className="truncate">{t.landing.footer.quickDraw}</span>
        </Link>

        {isAuthenticated ? (
          <Link
            href={dashboardHref}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gold px-3 text-xs font-bold text-primary-deep shadow-md active:scale-95 transition-transform"
          >
            <span className="truncate">{t.landing.nav.goToPanel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        ) : (
          <>
            <Link
              href="/giris"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 bg-white/8 px-3.5 text-xs font-semibold text-white active:scale-95 transition-transform"
            >
              {t.landing.nav.login}
            </Link>
            <Link
              href="/kayit"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-gold px-3 text-xs font-bold text-primary-deep shadow-md active:scale-95 transition-transform"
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
