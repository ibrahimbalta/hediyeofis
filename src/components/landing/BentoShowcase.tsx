"use client";

import {
  Ban,
  BarChart3,
  Bell,
  Building2,
  Cake,
  Copy,
  Heart,
  Lock,
  MapPin,
  MessageSquare,
  Printer,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Truck,
  Tv,
} from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

export function BentoShowcase() {
  const { locale, t } = useI18n();
  const c = t.landing.bento.cards;

  const tags = t.landing.envelope.hobbies;
  const calendarPills =
    locale === "en"
      ? ["Holiday", "Anniversary", "Team Day", "Hybrid Office"]
      : locale === "de"
        ? ["Weihnachten", "Jubiläum", "Team-Tag", "Hybrides Büro"]
        : ["Yılbaşı", "Yıldönümü", "Takım İçi", "Hibrit Ofis"];

  const newFeatures =
    locale === "tr"
      ? {
          tvBadge: "Yeni · Toplantı Odası & Zoom",
          tvTitle: "Ofis TV / Büyük Ekran Canlı Çekiliş Modu",
          tvDesc:
            "Toplantı odası ekranına veya Zoom paylaşımına yansıtın: saniye saniye geri sayım, canlı katılımcı duvarı ve 3-2-1 konfetili çekiliş töreni. Eşleşmeler ekranda asla görünmez.",
          tvLive: "CANLI YAYIN",
          tvSub: "Zero-Knowledge · 148 Katılımcı Hazır",
          shipBadge: "Yeni · Hibrit & Uzaktan Ekipler",
          shipTitle: "Gizli Kargo Adresi Toplama (KVKK Güvenli)",
          shipDesc:
            "Uzaktan çalışan ekip arkadaşlarınız tercih formunda kargo adresini ve telefonunu güvenle paylaşır. Adres yöneticilere değil, yalnızca hediyeyi alacak kişiye tek tıkla kopyalanabilir şekilde açılır.",
          shipTag: "Yalnızca Eşleşmeye Açık",
          shipSampleCity: "İstanbul / Kadıköy",
          shipSampleAddr: "Caferağa Mah. Moda Cad. No:42 D:5",
          shipCopy: "Adresi Kopyala",
          slackBadge: "Kurumsal Entegrasyon · Slack & Teams",
          slackTitle: "Slack & Microsoft Teams Kanal Bildirimleri",
          slackDesc:
            "Yeni etkinlik duyuruları, gizli çekiliş tamamlandı bildirimleri ve doğum günü kutlamaları (eşleşmeleri ifşa etmeden) şık kartlarla doğrudan ekip kanalına düşer.",
          slackChannel: "#genel-duyurular · Surprillo Bot",
          slackMsgTitle: "🎁 Yılbaşı Hediye Çekilişi Tamamlandı!",
          slackMsgSub: "148 katılımcının gizli zarfı hazır — eşleşmeler yalnızca kendi hesabınızda görünür.",
          slackCta: "Gizemli Zarfı Aç",
          kudoBadge: "12 Ay Tutunma · Kudoboard & Takvim",
          kudoTitle: "Grup Tebrik Kartı (PDF) & Kutlama Takvimi",
          kudoDesc:
            "Yıllık doğum günü ve iş yıldönümü takvimiyle özel günleri kaçırmayın; tüm ekibin imzaladığı teşekkür panosunu tek tıkla bordo-altın Hatıra PDF Kartı olarak kaydedin.",
          kudoSample1: "Doğum Günü · 2 gün kaldı",
          kudoSample2: "3. İş Yıldönümü · 5 gün kaldı",
          kudoPdf: "Hatıra PDF Kartı",
        }
      : locale === "de"
        ? {
            tvBadge: "Neu · Meetingraum & Zoom",
            tvTitle: "Büro-TV / Großbildschirm-Modus",
            tvDesc:
              "Für TV-Bildschirme im Büro oder Team-Calls: Live-Countdown, Teilnehmer-Wand und 3-2-1 Konfetti-Auslosung — komplett ohne Zuordnungen zu verraten.",
            tvLive: "LIVE-SYNC",
            tvSub: "Zero-Knowledge · 148 Teilnehmende bereit",
            shipBadge: "Neu · Remote & Hybride Teams",
            shipTitle: "Private Lieferadressen (DSGVO-sicher)",
            shipDesc:
              "Remote-Mitarbeitende hinterlegen ihre Paketadresse sicher in der Wunschliste. Nur der zugeloste Wichtel sieht sie nach der Auslosung mit 1-Klick-Kopie.",
            shipTag: "Nur für dein Match sichtbar",
            shipSampleCity: "10115 Berlin",
            shipSampleAddr: "Torstraße 114, 3. OG",
            shipCopy: "Adresse kopieren",
            slackBadge: "Enterprise-Integration · Slack & Teams",
            slackTitle: "Slack & Microsoft Teams Benachrichtigungen",
            slackDesc:
              "Neue Events, Auslosungs-Alerts und Geburtstagsgrüße landen automatisch als strukturierte Karte direkt im Team-Kanal — komplett ohne Spoiler.",
            slackChannel: "#team-allgemein · Surprillo Bot",
            slackMsgTitle: "🎁 Firmen-Wichteln ausgelost!",
            slackMsgSub: "148 geheime Umschläge sind bereit — Zuordnungen bleiben strikt privat.",
            slackCta: "Umschlag öffnen",
            kudoBadge: "Ganzjährig · Gruppengrußkarte & Kalender",
            kudoTitle: "Gruppen-Grußkarte (PDF) & Feier-Kalender",
            kudoDesc:
              "Verpassen Sie keine Geburtstage oder Firmenjubiläen mehr und exportieren Sie gemeinsame Team-Dankeskarten mit 1 Klick als edles PDF.",
            kudoSample1: "Geburtstag · in 2 Tagen",
            kudoSample2: "3. Firmenjubiläum · in 5 Tagen",
            kudoPdf: "PDF-Erinnerungskarte",
          }
        : {
            tvBadge: "New · Office TV & Zoom",
            tvTitle: "Office TV / Big Screen Live Draw Mode",
            tvDesc:
              "Cast to your meeting room TV or Zoom screen share: giant live countdown, real-time participant wall, and a 3-2-1 confetti draw ceremony — with zero match spoilers.",
            tvLive: "LIVE SYNC",
            tvSub: "Zero-Knowledge · 148 Employees Ready",
            shipBadge: "New · Hybrid & Remote Teams",
            shipTitle: "Private Remote Shipping Address Collection",
            shipDesc:
              "Remote teammates optionally enter their delivery address in their wishlist. It stays hidden from HR and admins — unlocked only for their secret giver with 1-click copy.",
            shipTag: "Visible Only to Secret Giver",
            shipSampleCity: "London / Shoreditch",
            shipSampleAddr: "42 Redchurch St, Apt 5B",
            shipCopy: "Copy Address",
            slackBadge: "Enterprise Integration · Slack & Teams",
            slackTitle: "Slack & Microsoft Teams Channel Alerts",
            slackDesc:
              "Automatically post new event launches, draw-completed alerts, and team celebrations directly into Slack or Microsoft Teams with zero match spoilers.",
            slackChannel: "#company-announcements · Surprillo",
            slackMsgTitle: "🎁 Secret Santa Draw Completed!",
            slackMsgSub: "148 mystery envelopes are ready — matches stay strictly private.",
            slackCta: "Open Mystery Envelope",
            kudoBadge: "Year-Round · Group Card & Calendar",
            kudoTitle: "Group Celebration Card (PDF) & Calendar",
            kudoDesc:
              "Track team birthdays and work anniversaries year-round, and export your team's signed thank-you board as a luxury keepsake PDF in 1 click.",
            kudoSample1: "Birthday · in 2 days",
            kudoSample2: "3-Year Anniversary · in 5 days",
            kudoPdf: "Keepsake PDF Card",
          };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Large Feature 1: Zero-Knowledge Cryptographic Engine */}
      <div className="lg:col-span-7 rounded-3xl border border-border bg-surface p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-xs hover:border-gold/60 transition-colors">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <Shuffle className="h-3.5 w-3.5" />
            {c.privacyBadge}
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-primary-deep">
            {c.privacyTitle}
          </h3>
          <p className="text-sm text-muted leading-relaxed max-w-xl">
            {c.privacyDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl bg-background p-4 border border-border">
          <div className="rounded-xl bg-surface p-3 border border-border text-center space-y-1">
            <Lock className="mx-auto h-4 w-4 text-primary" />
            <div className="text-xs font-bold text-foreground">{c.privacyPoints[0]}</div>
          </div>
          <div className="rounded-xl bg-surface p-3 border border-border text-center space-y-1">
            <Ban className="mx-auto h-4 w-4 text-accent" />
            <div className="text-xs font-bold text-foreground">{c.privacyPoints[1]}</div>
          </div>
          <div className="rounded-xl bg-surface p-3 border border-border text-center space-y-1">
            <Sparkles className="mx-auto h-4 w-4 text-gold-dark" />
            <div className="text-xs font-bold text-foreground">{c.privacyPoints[2]}</div>
          </div>
        </div>
      </div>

      {/* Feature 2: Gift Assistant & Wishlist */}
      <div className="lg:col-span-5 rounded-3xl bg-primary-deep text-white p-7 sm:p-8 flex flex-col justify-between gap-6 border border-gold/30 relative overflow-hidden group">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1513980297158-ac7902b06406?auto=format&fit=crop&w=900&q=80"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 transition-transform duration-700 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#3D0B1D]/92 via-[#5E122B]/85 to-[#7B1738]/75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-8 h-40 w-40 rounded-full bg-gold/20 blur-2xl"
        />
        <div className="space-y-3 relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold backdrop-blur-sm">
            <Heart className="h-3.5 w-3.5" />
            {c.assistantBadge}
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-snug">
            {c.assistantTitle}
          </h3>
          <p className="text-sm text-white/85 leading-relaxed">{c.assistantDesc}</p>
        </div>

        <div className="flex flex-wrap gap-2 relative z-10">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white/12 border border-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Feature 3: Mystery Envelope 2.0 */}
      <div className="lg:col-span-4 rounded-3xl border border-border bg-surface p-6 sm:p-7 space-y-4 shadow-[var(--shadow-card)] hover:border-border-strong hover:shadow-[var(--shadow-card-hover)] transition-all duration-200">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold-dark border border-gold/40">
          <BarChart3 className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold tracking-tight text-foreground">{c.envelopeTitle}</h3>
        <p className="text-sm text-muted leading-relaxed">{c.envelopeDesc}</p>
      </div>

      {/* Feature 4: Smart Engine */}
      <div className="lg:col-span-4 rounded-3xl border border-border bg-surface p-6 sm:p-7 space-y-4 shadow-[var(--shadow-card)] hover:border-border-strong hover:shadow-[var(--shadow-card-hover)] transition-all duration-200">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
          <Bell className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold tracking-tight text-foreground">{c.smartTitle}</h3>
        <p className="text-sm text-muted leading-relaxed">{c.smartDesc}</p>
      </div>

      {/* Feature 5: Corporate Suite */}
      <div className="lg:col-span-4 rounded-3xl border border-border bg-surface p-6 sm:p-7 space-y-4 shadow-[var(--shadow-card)] hover:border-border-strong hover:shadow-[var(--shadow-card-hover)] transition-all duration-200">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-success-soft text-success">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold tracking-tight text-foreground">{c.corporateTitle}</h3>
        <p className="text-sm text-muted leading-relaxed">{c.corporateDesc}</p>
      </div>

      {/* Feature 5b: Office TV / Big Screen Mode */}
      <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#2A0714] via-[#4D1025] to-[#230610] text-white p-6 sm:p-7 border border-gold/40 shadow-lg flex flex-col justify-between gap-5 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-gold/15 blur-2xl"
        />
        <div className="space-y-2.5 relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-gold/35 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold">
            <Tv className="h-3.5 w-3.5" />
            {newFeatures.tvBadge}
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold leading-snug">
            {newFeatures.tvTitle}
          </h3>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
            {newFeatures.tvDesc}
          </p>
        </div>

        {/* Mini Cinema TV Preview */}
        <div className="relative z-10 rounded-2xl border border-gold/30 bg-black/30 p-4 space-y-3 backdrop-blur-sm">
          <div className="flex items-center justify-between text-[10px] font-bold tracking-widest">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {newFeatures.tvLive}
            </span>
            <span className="text-white/65">{newFeatures.tvSub}</span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { v: "02", l: locale === "tr" ? "GÜN" : locale === "de" ? "TAGE" : "DAYS" },
              { v: "14", l: locale === "tr" ? "SAAT" : locale === "de" ? "STD" : "HRS" },
              { v: "38", l: locale === "tr" ? "DK" : locale === "de" ? "MIN" : "MIN" },
              { v: "09", l: locale === "tr" ? "SN" : locale === "de" ? "SEK" : "SEC" },
            ].map((item) => (
              <div key={item.l} className="rounded-xl bg-white/10 border border-white/10 py-2">
                <div className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-bold text-gold tabular-nums">
                  {item.v}
                </div>
                <div className="text-[9px] font-bold text-white/60">{item.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feature 5c: Remote Shipping Address Collection */}
      <div className="lg:col-span-6 rounded-3xl border border-gold/45 bg-gradient-to-br from-[#FFFDF9] via-[#FAF3E8] to-[#F5E8D8] p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <Truck className="h-3.5 w-3.5" />
            {newFeatures.shipBadge}
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-primary-deep leading-snug">
            {newFeatures.shipTitle}
          </h3>
          <p className="text-xs sm:text-sm text-foreground/75 leading-relaxed">
            {newFeatures.shipDesc}
          </p>
        </div>

        {/* Mini Shipping Card Preview */}
        <div className="rounded-2xl border border-primary/20 bg-white/90 p-4 space-y-2.5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-success">
              <Lock className="h-3 w-3" />
              {newFeatures.shipTag}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[10px] font-bold text-primary">
              <Copy className="h-3 w-3" />
              {newFeatures.shipCopy}
            </span>
          </div>
          <div className="flex items-start gap-2.5 text-xs">
            <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-foreground">{newFeatures.shipSampleCity}</p>
              <p className="text-muted">{newFeatures.shipSampleAddr}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Feature 5d: Slack & Microsoft Teams Channel Alerts */}
      <div className="lg:col-span-6 rounded-3xl border border-border bg-surface p-6 sm:p-7 shadow-[var(--shadow-card)] hover:border-border-strong hover:shadow-[var(--shadow-card-hover)] transition-all duration-200 flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <MessageSquare className="h-3.5 w-3.5" />
            {newFeatures.slackBadge}
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-primary-deep leading-snug">
            {newFeatures.slackTitle}
          </h3>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            {newFeatures.slackDesc}
          </p>
        </div>

        {/* Mini Slack/Teams Adaptive Card Preview */}
        <div className="rounded-2xl border border-border bg-background/80 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-[10px] font-bold text-muted">
            <span>{newFeatures.slackChannel}</span>
            <span className="rounded-full bg-success-soft text-success px-2 py-0.5">Webhook Live</span>
          </div>
          <div className="rounded-xl border-l-4 border-primary bg-surface p-3 space-y-1.5 shadow-2xs">
            <p className="text-xs font-bold text-primary-deep">{newFeatures.slackMsgTitle}</p>
            <p className="text-[11px] text-muted leading-relaxed">{newFeatures.slackMsgSub}</p>
            <span className="inline-flex items-center rounded-lg bg-primary px-2.5 py-1 text-[10px] font-bold text-white">
              {newFeatures.slackCta}
            </span>
          </div>
        </div>
      </div>

      {/* Feature 5e: Kudoboard Group PDF Card & Celebration Calendar */}
      <div className="lg:col-span-6 rounded-3xl border border-gold/45 bg-gradient-to-br from-[#FFFDF9] via-gold-soft/45 to-[#F7EADA] p-6 sm:p-7 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all duration-200 flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft border border-gold/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary-deep">
            <Cake className="h-3.5 w-3.5 text-gold-dark" />
            {newFeatures.kudoBadge}
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-primary-deep leading-snug">
            {newFeatures.kudoTitle}
          </h3>
          <p className="text-xs sm:text-sm text-foreground/75 leading-relaxed">
            {newFeatures.kudoDesc}
          </p>
        </div>

        {/* Mini Celebration Calendar + PDF Card Preview */}
        <div className="rounded-2xl border border-gold/40 bg-white/90 p-4 space-y-2.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-foreground">Ayşe Yılmaz</span>
            <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-[10px] font-bold text-primary-deep">
              {newFeatures.kudoSample1}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs border-t border-border/70 pt-2">
            <span className="font-bold text-foreground">Mert Kaya</span>
            <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[10px] font-semibold text-muted">
              {newFeatures.kudoSample2}
            </span>
          </div>
          <div className="flex items-center justify-end pt-1">
            <span className="inline-flex items-center gap-1 rounded-lg bg-primary-deep px-2.5 py-1 text-[10px] font-bold text-gold">
              <Printer className="h-3 w-3" />
              {newFeatures.kudoPdf}
            </span>
          </div>
        </div>
      </div>

      {/* Feature 6: Calendar Banner with Editorial Office Photo */}
      <div className="lg:col-span-12 rounded-3xl border border-border bg-background overflow-hidden grid lg:grid-cols-12 items-center">
        <div className="lg:col-span-8 p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-gold shadow-sm">
              <Building2 className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-primary-deep">
                {c.corporateBadge} — {c.corporateTitle}
              </h3>
              <p className="text-sm text-muted max-w-2xl leading-relaxed">{c.corporateDesc}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {calendarPills.map((pill) => (
              <span
                key={pill}
                className="rounded-full bg-surface border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-2xs"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 relative h-52 lg:h-full min-h-[210px] w-full overflow-hidden group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80"
            alt={c.corporateTitle}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#240611]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-background/40 lg:via-transparent lg:to-transparent" />
          <div className="absolute bottom-3.5 left-3.5 right-3.5 flex justify-end">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-primary-deep shadow-sm backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-gold-dark" />
              {locale === "tr"
                ? "12 Ay Canlı Kültür"
                : locale === "de"
                  ? "12 Monate Teamkultur"
                  : "12 Months of Culture"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
