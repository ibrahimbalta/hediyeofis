"use client";

import Link from "next/link";
import { ArrowRight, Heart, Printer, Sparkles } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

export function TeamCelebrationPanel({
  eventId,
  honoreeName,
  celebrationNote,
}: {
  eventId: string;
  honoreeName: string;
  celebrationNote?: string;
}) {
  const { locale } = useI18n();

  const ui =
    locale === "tr"
      ? {
          badge: "Ekip Kutlaması · Tüm Ekip → 1 Kişi",
          heading: (name: string) => `${name} İçin Ortak Kutlama Panosu`,
          desc: "Bu etkinlikte kura çekilmez — tüm ekip tek bir dijital tebrik panosunda buluşur, notlarını bırakır ve kutlama günü PDF hatıra defteri olarak hediye edilir.",
          ctaBoard: "Tebrik Panosuna Not Bırak",
          ctaPdf: "Hatıra Panosunu Aç / PDF",
        }
      : locale === "de"
        ? {
            badge: "Team-Feier · Alle → 1 Person",
            heading: (name: string) => `Gemeinsame Grußwand für ${name}`,
            desc: "Keine Auslosung — das gesamte Team sammelt Glückwünsche auf einer digitalen Grußwand inkl. druckbarem PDF-Andenken.",
            ctaBoard: "Gruß auf die Wand schreiben",
            ctaPdf: "Grußwand öffnen / PDF",
          }
        : {
            badge: "Team Celebration · Team → 1 Person",
            heading: (name: string) => `Shared Celebration Board for ${name}`,
            desc: "No secret draw — the whole team gathers on one digital Kudoboard to leave wishes and gift a printable PDF keepsake.",
            ctaBoard: "Leave a Wish on the Board",
            ctaPdf: "Open Keepsake Board / PDF",
          };

  return (
    <div className="rounded-[26px] bg-gradient-to-br from-[#7B1738] via-[#65122D] to-[#4A0E22] p-6 sm:p-8 text-white shadow-xl ring-1 ring-gold/30 relative overflow-hidden space-y-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-gold/20 blur-3xl"
      />
      <div className="relative z-10 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-gold/30 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gold">
          <Sparkles className="h-3 w-3" />
          {ui.badge}
        </span>
        <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold leading-snug">
          {ui.heading(honoreeName || "Ekibimiz")}
        </h2>
        <p className="text-xs sm:text-sm text-white/80 max-w-2xl leading-relaxed">
          {celebrationNote || ui.desc}
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-3">
        <Link
          href={`/etkinlikler/${eventId}/topluluk`}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E2C47C] via-[#D7B66D] to-[#CCA758] px-6 py-3 text-sm font-bold text-primary-deep hover:brightness-105 transition-all shadow-lg"
        >
          <Heart className="h-4 w-4" />
          {ui.ctaBoard}
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href={`/etkinlikler/${eventId}/topluluk`}
          className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/20 px-5 py-3 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
        >
          <Printer className="h-4 w-4 text-gold" />
          {ui.ctaPdf}
        </Link>
      </div>
    </div>
  );
}
