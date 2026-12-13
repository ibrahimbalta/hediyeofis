import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Clock,
  Globe,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { getServerI18n } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "İletişim, Kurumsal Destek & Yasal Künye (Impressum)",
  description:
    "Surprillo kurumsal satış, teknik destek, canlı demo talebi, KVKK/GDPR veri sorumlusu iletişim bilgileri ve yasal künye (Impressum).",
  alternates: { canonical: "/iletisim" },
};

export default async function ContactPage() {
  const { locale, t } = await getServerI18n();

  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "destek@surprillo.com";
  const salesEmail = process.env.NEXT_PUBLIC_SALES_EMAIL || "ibrahimbalta@surprillo.com";
  const whatsappUrl = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "";
  const companyLegalName =
    process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME || "Surprillo Teknoloji & Kurumsal SaaS";
  const companyAddress =
    process.env.NEXT_PUBLIC_LEGAL_ADDRESS || "İstanbul, Türkiye";

  const c =
    locale === "de"
      ? {
          back: "Zur Startseite",
          eyebrow: "Kontakt · Support · Impressum",
          title: "Unternehmens-Support & Rechtliches (Impressum)",
          subtitle:
            "Direkter Kontakt für HR-Teams, Enterprise-Angebote, offizielle Firmenrechnungen, Datenschutz (DSGVO) und technischen Support.",
          salesTitle: "Enterprise-Vertrieb & Angebote",
          salesDesc: "Individuelle Pakete für 100+ Mitarbeitende, Proforma-Rechnung & Onboarding.",
          supportTitle: "Technischer Support & HR-Hilfe",
          supportDesc: "Schnelle Unterstützung bei Einrichtung, Excel-Import, Slack/Teams & SSO.",
          slaTitle: "Antwortzeit",
          slaValue: "Werktags innerhalb von 2–4 Stunden",
          whatsappCta: "WhatsApp-Support öffnen",
          impressumTitle: "Impressum & Rechtliche Angaben",
          entityLabel: "Anbieter / Verantwortliche Stelle",
          locationLabel: "Standort",
          privacyLabel: "Datenschutz & Sicherheit",
          privacyText:
            "Multi-Tenant-Datenisolation, Zero-Knowledge-Auslosung, TLS-Verschlüsselung und vollständige DSGVO- / KVKK-Konformität.",
          demoCta: "50-Personen-Live-Demo testen",
        }
      : locale === "en"
        ? {
            back: "Back to Home",
            eyebrow: "Contact · Support · Legal Notice",
            title: "Corporate Contact, Support & Legal Notice",
            subtitle:
              "Direct channels for HR leaders, Enterprise quotes, official invoicing, GDPR/KVKK compliance inquiries, and technical onboarding.",
            salesTitle: "Enterprise Sales & Invoicing",
            salesDesc: "Custom plans for 100+ seats, proforma invoices, EFT/wire transfers, and onboarding.",
            supportTitle: "Technical & HR Support",
            supportDesc: "Fast assistance with setup, Excel import, Slack/Teams webhooks, and SSO.",
            slaTitle: "Response SLA",
            slaValue: "Within 2–4 business hours",
            whatsappCta: "Chat on WhatsApp Support",
            impressumTitle: "Legal Notice / Imprint",
            entityLabel: "Operator / Data Controller",
            locationLabel: "Headquarters",
            privacyLabel: "Security & Compliance",
            privacyText:
              "Multi-tenant isolation, zero-knowledge cryptographic matching, TLS encryption, and GDPR/KVKK data governance.",
            demoCta: "Explore 50-Person Live Demo",
          }
        : {
            back: "Ana Sayfaya Dön",
            eyebrow: "İletişim · Kurumsal Destek · Yasal Künye",
            title: "Kurumsal İletişim, Destek & Yasal Künye",
            subtitle:
              "İK ekipleri, 100+ çalışanlı kurumsal teklifler, resmi e-Fatura / Havale süreçleri, KVKK/GDPR başvuruları ve teknik destek için doğrudan ulaşın.",
            salesTitle: "Kurumsal Satış & Teklif",
            salesDesc: "Proforma e-Fatura, Havale/EFT, Tek Etkinlik Paketi ve özel kurumsal kurulum.",
            supportTitle: "Teknik Destek & İK Yardım",
            supportDesc: "Etkinlik kurulumu, toplu Excel aktarımı, Slack/Teams ve SSO desteği.",
            slaTitle: "Yanıt Süresi",
            slaValue: "Hafta içi 2–4 saat içinde geri dönüş",
            whatsappCta: "WhatsApp Destek Hattı",
            impressumTitle: "Yasal Künye & Veri Sorumlusu (Impressum)",
            entityLabel: "Hizmet Sağlayıcı / Veri Sorumlusu",
            locationLabel: "Merkez",
            privacyLabel: "Güvenlik & Uyumluluk",
            privacyText:
              "Çok kiracılı veri izolasyonu, yöneticiye bile gizli Zero-Knowledge eşleştirme, TLS şifreleme ve KVKK / GDPR tam uyumluluk.",
            demoCta: "50 Kişilik Canlı Demoyu İncele",
          };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/">
            <Logo size="md" showSlogan slogan={t.brand.slogan} />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            {c.back}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl w-full flex-1 px-4 py-12 sm:px-6 sm:py-16 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="section-eyebrow text-accent">{c.eyebrow}</p>
          <h1 className="section-heading text-3xl sm:text-4xl">{c.title}</h1>
          <p className="section-subheading text-sm sm:text-base">{c.subtitle}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="card-surface rounded-2xl p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-primary-deep">{c.salesTitle}</h2>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">{c.salesDesc}</p>
            <a
              href={`mailto:${salesEmail}`}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
            >
              <Mail className="h-4 w-4" />
              {salesEmail}
            </a>
          </div>

          <div className="card-surface rounded-2xl p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-dark border border-gold/40">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-primary-deep">{c.supportTitle}</h2>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">{c.supportDesc}</p>
            <div className="flex flex-col gap-2">
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
              >
                <Mail className="h-4 w-4" />
                {supportEmail}
              </a>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-success hover:underline"
                >
                  <MessageCircle className="h-4 w-4" />
                  {c.whatsappCta}
                </a>
              )}
            </div>
          </div>

          <div className="card-surface rounded-2xl p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-soft text-success">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-primary-deep">{c.slaTitle}</h2>
            <p className="text-sm font-semibold text-foreground">{c.slaValue}</p>
            <Link
              href="/giris"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-deep transition-colors"
            >
              {c.demoCta}
            </Link>
          </div>
        </div>

        {/* Legal Notice / Impressum */}
        <section className="card-surface rounded-3xl p-6 sm:p-8 space-y-5 border-gold/40">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-primary-deep">
              {c.impressumTitle}
            </h2>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2 text-sm">
            <div className="rounded-xl bg-background/70 border border-border p-4 space-y-1">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">
                {c.entityLabel}
              </dt>
              <dd className="font-semibold text-foreground">{companyLegalName}</dd>
            </div>
            <div className="rounded-xl bg-background/70 border border-border p-4 space-y-1">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">
                {c.locationLabel}
              </dt>
              <dd className="font-semibold text-foreground flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-primary" />
                {companyAddress} · surprillo.com
              </dd>
            </div>
            <div className="rounded-xl bg-background/70 border border-border p-4 space-y-1 sm:col-span-2">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">
                {c.privacyLabel}
              </dt>
              <dd className="text-xs sm:text-sm text-muted leading-relaxed">{c.privacyText}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-border text-xs font-semibold text-primary">
            <Link href="/kvkk" className="hover:underline">KVKK Aydınlatma Metni</Link>
            <Link href="/gizlilik" className="hover:underline">Gizlilik Politikası / Privacy</Link>
            <Link href="/ucretsiz-cekilis" className="hover:underline">Ücretsiz Hızlı Çekiliş</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
