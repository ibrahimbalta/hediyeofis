"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { motion } from "framer-motion";
import { LogOut, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { useI18n } from "@/components/i18n/I18nProvider";

export function SuperAdminShell({
  user,
  children,
}: {
  user: { name: string; email: string };
  children: React.ReactNode;
}) {
  const { t } = useI18n();

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-background flex flex-col">
      <header className="sticky top-0 z-30 border-b border-gold/30 bg-[#240611] text-white pt-[env(safe-area-inset-top)] shadow-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/sistem-yonetimi" className="shrink-0">
              <Logo size="sm" inverted />
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.superAdmin.badge}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSwitcher variant="dark" />
            <div className="hidden md:block text-right">
              <p className="text-xs font-semibold text-white leading-tight">{user.name}</p>
              <p className="text-[10px] text-white/65 leading-tight">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/super-admin/giris" })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-gold" />
              <span className="hidden sm:inline">{t.nav.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-3 sm:px-6 py-5 sm:py-8 overflow-x-clip">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
