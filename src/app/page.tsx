import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Gift,
  Heart,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { HeroEnvelopeShowcase } from "@/components/landing/HeroEnvelopeShowcase";
import { CultureGallery } from "@/components/landing/CultureGallery";
import { PlatformShowcase } from "@/components/landing/PlatformShowcase";
import { ComparisonSection } from "@/components/landing/ComparisonSection";
import { CorporatePlanner } from "@/components/landing/CorporatePlanner";
import { EnterpriseTrustStrip } from "@/components/landing/EnterpriseTrustStrip";
import { BentoShowcase } from "@/components/landing/BentoShowcase";
import { PricingSection } from "@/components/landing/PricingSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { ScrollReveal } from "@/components/landing/ScrollReveal";
import {
  MobileLandingBottomBar,
  MobileLandingMenuButton,
} from "@/components/landing/MobileLandingNav";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { getSessionUser } from "@/lib/session";
import { getServerI18n } from "@/lib/i18n/server";
import { isManagerRole } from "@/modules/rbac/permissions";
import { PLAN_ORDER, PLANS } from "@/modules/billing/plans";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const STEP_ICONS = [Building2, Gift, Heart, Mail];

export default async function HomePage() {
  const [user, { locale, t }] = await Promise.all([
    getSessionUser(),
    getServerI18n(),
  ]);

  const primaryRole = user?.memberships[0]?.role;
  const dashboardHref = !user
    ? "/kayit"
    : !primaryRole
      ? "/sirket-olustur"
      : isManagerRole(primaryRole)
        ? "/yonetici"
        : "/panel";

  const STEP_IMAGES = [
    "/images/step-workspace.jpg",
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1513980297158-ac7902b06406?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=700&q=80",
  ];

  const steps = t.landing.steps.items.map((item, idx) => ({
    ...item,
    icon: STEP_ICONS[idx] ?? Gift,
    image: STEP_IMAGES[idx] ?? STEP_IMAGES[0],
  }));

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Surprillo",
      slogan: t.brand.slogan,
      url: baseUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Surprillo",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: locale,
      offers: PLAN_ORDER.filter((tier) => PLANS[tier].priceMonthlyKurus !== null).map((tier) => ({
        "@type": "Offer",
        name: t.landing.pricing.plans[tier].name,
        price:
          locale === "tr"
            ? ((PLANS[tier].priceMonthlyKurus ?? 0) / 100).toFixed(2)
            : tier === "STARTER"
              ? "15.00"
              : tier === "PRO"
                ? "39.00"
                : "0.00",
        priceCurrency: locale === "tr" ? "TRY" : locale === "de" ? "EUR" : "USD",
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: t.landing.faq.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* LUMINOUS WARM HERO STAGE WITH BESPOKE EDITORIAL GIFT PHOTOGRAPHY */}
      <div className="relative overflow-x-clip bg-[#FAF6EF] text-foreground">
        {/* Bespoke Editorial Gift Studio Photography Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-luxury-backdrop.jpg"
            alt=""
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-right lg:scale-[1.08] lg:-translate-x-[8%] transition-transform"
          />
          {/* Crisp warm ivory veil only over left text column so gift box, ribbon & plant stay vivid */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FAF6EF] via-[#FAF6EF]/92 via-36% to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FFFDF9]/45 via-transparent to-[#FAF6EF]/75" />
          {/* Subtle Editorial Hairline Arcs */}
          <svg
            className="hidden lg:block absolute inset-0 h-full w-full opacity-50"
            viewBox="0 0 1440 760"
            fill="none"
            preserveAspectRatio="none"
          >
            <circle cx="420" cy="680" r="560" stroke="#D7B66D" strokeOpacity="0.32" strokeWidth="1" />
            <circle cx="980" cy="720" r="640" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1" />
          </svg>
        </div>

        {/* Soft Champagne Sunlight Halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-[380px] w-[540px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(215,182,109,0.22),transparent_68%)] blur-3xl"
        />

        {/* Airy Frosted-Glass Top Navigation */}
        <header className="sticky top-0 z-40 border-b border-border/80 bg-white/85 backdrop-blur-xl shadow-[0_1px_3px_rgba(48,35,42,0.03)]">
          <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 lg:px-8">
            <Link href="/" className="shrink-0">
              <Logo size="md" showSlogan slogan={t.brand.slogan} />
            </Link>

            <nav className="hidden lg:flex items-center gap-1 rounded-full border border-border bg-surface-muted/75 p-1.5 shadow-2xs">
              <a
                href="#nasil-calisir"
                className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium text-foreground/80 hover:bg-white hover:text-primary-deep transition-all"
              >
                {t.landing.nav.howItWorks}
              </a>
              <a
                href="#ozellikler"
                className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium text-foreground/80 hover:bg-white hover:text-primary-deep transition-all"
              >
                {t.landing.nav.features}
              </a>
              <a
                href="#paketler"
                className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium text-foreground/80 hover:bg-white hover:text-primary-deep transition-all"
              >
                {t.landing.nav.pricing}
              </a>
              <a
                href="#sss"
                className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium text-foreground/80 hover:bg-white hover:text-primary-deep transition-all"
              >
                {t.landing.nav.faq}
              </a>
              <div className="relative group">
                <Link
                  href="/ucretsiz-cekilis"
                  className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold-soft px-3.5 py-1.5 text-[13px] font-semibold text-primary-deep hover:bg-gold/30 transition-all"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold-dark" />
                  {locale === "tr"
                    ? "Ücretsiz Araçlar"
                    : locale === "de"
                      ? "Gratis-Tools"
                      : "Free Tools"}
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-primary-deep/70 transition-transform group-hover:rotate-180" />
                </Link>
                <div className="pointer-events-none opacity-0 translate-y-1 group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 absolute right-0 top-full pt-2 w-72 z-50">
                  <div className="rounded-2xl border border-border bg-white/98 backdrop-blur-xl p-2 shadow-[0_18px_40px_rgba(48,35,42,0.14)] space-y-1">
                    <Link
                      href="/ucretsiz-cekilis"
                      className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-background transition-colors"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold-soft text-primary">
                        <Gift className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-primary-deep">
                          {locale === "tr"
                            ? "Aile & Arkadaş Çekilişi"
                            : locale === "de"
                              ? "Familien- & Freunde-Wichteln"
                              : "Family & Friends Secret Santa"}
                        </span>
                        <span className="block text-[11px] text-muted leading-snug mt-0.5">
                          {locale === "tr"
                            ? "Eş kısıtı & hediye ipucuyla 30 sn'de kura"
                            : locale === "de"
                              ? "Ausschlussregeln & Geschenktipps in 30 Sek."
                              : "Exclusions & gift hints in 30 seconds"}
                        </span>
                      </span>
                    </Link>
                    <Link
                      href="/birlikte-kutla"
                      className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-background transition-colors"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <Heart className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-primary-deep">
                          {locale === "tr"
                            ? "Birlikte Kutla: Tebrik Zarfı"
                            : locale === "de"
                              ? "Gemeinsam Feiern: Grußumschlag"
                              : "Celebrate Together: Group Card"}
                        </span>
                        <span className="block text-[11px] text-muted leading-snug mt-0.5">
                          {locale === "tr"
                            ? "Doğum günü & özel gün mühürlü anı panosu"
                            : locale === "de"
                              ? "Versiegelter Grußumschlag & PDF-Andenken"
                              : "Sealed keepsake envelope & printable PDF"}
                        </span>
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </nav>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <LanguageSwitcher variant="light" className="hidden sm:inline-flex" />
              <span
                aria-hidden="true"
                className="hidden md:block h-5 w-px bg-border-strong"
              />
              {user ? (
                <Link
                  href={dashboardHref}
                  className="hidden md:inline-flex h-10 whitespace-nowrap items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-accent px-4.5 text-[13px] font-bold text-white hover:brightness-105 active:scale-[0.985] transition-all shadow-[0_6px_20px_rgba(123,23,56,0.22)]"
                >
                  {t.landing.nav.goToPanel}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/giris"
                    className="hidden md:inline-flex h-10 items-center whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold text-foreground/85 hover:bg-surface-muted hover:text-primary-deep transition-colors"
                  >
                    {t.landing.nav.login}
                  </Link>
                  <Link
                    href="/kayit"
                    className="hidden md:inline-flex h-10 whitespace-nowrap items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-accent px-4.5 text-[13px] font-bold text-white hover:brightness-105 active:scale-[0.985] transition-all shadow-[0_6px_20px_rgba(123,23,56,0.22)]"
                  >
                    {t.landing.nav.startFree}
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </>
              )}
              <MobileLandingMenuButton
                isAuthenticated={Boolean(user)}
                dashboardHref={dashboardHref}
              />
            </div>
          </div>
        </header>

        {/* Hero Split Stage */}
        <section className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="grid gap-10 lg:gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-white/85 px-4 py-1.5 text-xs font-bold text-primary-deep shadow-2xs backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                {t.landing.hero.badge}
              </div>

              <h1 className="font-[family-name:var(--font-display)] text-[32px] font-bold tracking-[-0.02em] text-primary-deep sm:text-5xl lg:text-[54px] leading-[1.08]">
                {t.landing.hero.titlePrefix}
                <span className="italic inline-block pr-[0.18em] -mr-[0.18em] bg-gradient-to-r from-primary via-accent to-gold-dark bg-clip-text text-transparent">
                  {t.landing.hero.titleItalic}
                </span>
                {t.landing.hero.titleMid}
                <span className="underline decoration-gold decoration-3 underline-offset-8">
                  {t.landing.hero.titleUnderline}
                </span>
                {t.landing.hero.titleSuffix}
              </h1>

              <p className="max-w-xl text-[15px] sm:text-lg text-foreground/75 leading-relaxed">
                {t.landing.hero.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-3.5 pt-2">
                <Link
                  href={user ? dashboardHref : "/kayit"}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-[#8E1C42] to-accent px-7 py-3 text-sm font-bold text-white hover:brightness-105 active:scale-[0.985] transition-all shadow-[0_12px_28px_rgba(123,23,56,0.28)]"
                >
                  {user ? t.landing.hero.ctaAuthed : t.landing.hero.ctaGuest}
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <a
                  href="#planlayici"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border-strong/80 bg-white/90 px-6 py-3 text-sm font-semibold text-primary-deep hover:bg-white hover:border-primary/35 active:scale-[0.985] transition-all shadow-xs backdrop-blur-md"
                >
                  {t.landing.hero.ctaPlanner}
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-border-strong/60 text-xs font-medium text-foreground/80">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                  <span>{t.landing.hero.trust1}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary shrink-0" />
                  <span>{t.landing.hero.trust2}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary shrink-0" />
                  <span>{t.landing.hero.trust3}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end lg:pr-6">
              <div className="w-full max-w-[375px]">
                <HeroEnvelopeShowcase />
              </div>
            </div>
          </div>
        </section>

        <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
      </div>

      {/* EXECUTIVE PROOF METRICS STRIP */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {(locale === "tr"
              ? [
                  { val: "3 dk", label: "İK Kurulum Süresi" },
                  { val: "%0", label: "Yönetici Görme / Tekrar Riski" },
                  { val: "9 Modül", label: "Yıl Boyu Etkinlik Merkezi" },
                  { val: "EN · DE · TR", label: "Global Çok Dilli Deneyim" },
                ]
              : locale === "de"
                ? [
                    { val: "3 Min.", label: "HR-Einrichtungszeit" },
                    { val: "0 %", label: "Admin-Einblick & Wiederholungen" },
                    { val: "9 Events", label: "Ganzjährige Team-Anlässe" },
                    { val: "EN · DE · TR", label: "International & DSGVO-ready" },
                  ]
                : [
                    { val: "3 min", label: "Average HR Setup" },
                    { val: "0%", label: "Admin Peek & Repeat Risk" },
                    { val: "9 Types", label: "Year-Round Gifting Hub" },
                    { val: "EN · DE · TR", label: "Global Multi-Language Ready" },
                  ]
            ).map((stat) => (
              <div key={stat.label} className="space-y-1">
                <div className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep tabular-nums">
                  {stat.val}
                </div>
                <div className="text-xs font-medium text-muted">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Enterprise Workplace Ecosystem Strip */}
          <div className="mt-6 pt-5 border-t border-border/80 flex flex-col md:flex-row items-center justify-between gap-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted text-center md:text-left shrink-0">
              {locale === "tr"
                ? "Kurumsal ekosisteminizle uyumlu"
                : locale === "de"
                  ? "Nahtlos in Ihren Arbeitsalltag integriert"
                  : "Works with your enterprise stack"}
            </span>
            <div className="flex flex-wrap items-center justify-center md:justify-end gap-2">
              {[
                { name: "Slack", dot: "bg-[#4A154B]" },
                { name: "Microsoft Teams", dot: "bg-[#5B5FC7]" },
                { name: "Google Workspace", dot: "bg-[#4285F4]" },
                { name: "Microsoft 365 SSO", dot: "bg-[#00A4EF]" },
                { name: "Excel / CSV", dot: "bg-success" },
                { name: "KVKK · GDPR", dot: "bg-gold-dark" },
              ].map((item) => (
                <span
                  key={item.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/75 px-3 py-1 text-[11px] font-semibold text-foreground/85"
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
                  {item.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL CULTURE PHOTO GALLERY */}
      <section className="mx-auto max-w-6xl w-full px-4 pt-16 pb-4 sm:px-6 sm:pt-20">
        <ScrollReveal>
          <CultureGallery />
        </ScrollReveal>
      </section>

      {/* YEAR-ROUND OCCASIONS + INTERACTIVE 4-TAB PRODUCT TOUR */}
      <section className="mx-auto max-w-6xl w-full px-4 py-16 sm:px-6 sm:py-20">
        <ScrollReveal>
          <PlatformShowcase />
        </ScrollReveal>
      </section>

      {/* 4 STEPS */}
      <section id="nasil-calisir" className="border-t border-border bg-surface/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <p className="section-eyebrow text-accent">
            {t.landing.steps.eyebrow}
          </p>
          <h2 className="section-heading text-3xl sm:text-4xl">
            {t.landing.steps.heading}
          </h2>
          <p className="section-subheading text-sm sm:text-base">{t.landing.steps.subheading}</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="group card-surface rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-gold/70 hover:shadow-[var(--shadow-card-hover)]"
              >
                <div className="relative h-36 w-full overflow-hidden bg-surface-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={step.image}
                    alt={step.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#240611]/70 via-[#240611]/15 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/95 text-gold shadow-md backdrop-blur-sm">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="rounded-full bg-white/90 px-2.5 py-0.5 font-[family-name:var(--font-display)] text-sm font-bold text-primary-deep tabular-nums shadow-sm">
                      {step.num}
                    </span>
                  </div>
                </div>
                <div className="p-5 flex flex-col gap-2.5 flex-1">
                  <h3 className="text-base font-bold text-foreground">{step.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
        </div>
      </section>

      {/* BENTO SHOWCASE */}
      <section id="ozellikler" className="border-y border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="section-eyebrow text-gold-dark">
              {t.landing.bento.eyebrow}
            </p>
            <h2 className="section-heading text-3xl sm:text-4xl">
              {t.landing.bento.heading}
            </h2>
            <p className="section-subheading text-sm sm:text-base">{t.landing.bento.subheading}</p>
          </div>
          <BentoShowcase />
        </div>
      </section>

      {/* WHY COMPANIES SWITCH TO SURPRILLO — COMPARISON MATRIX */}
      <section className="mx-auto max-w-6xl w-full px-4 py-16 sm:px-6 sm:py-20">
        <ScrollReveal>
          <ComparisonSection />
        </ScrollReveal>
      </section>

      {/* INTERACTIVE CORPORATE PLANNER */}
      <section id="planlayici" className="mx-auto max-w-6xl w-full px-4 py-16 sm:px-6 sm:py-20">
        <ScrollReveal>
          <CorporatePlanner ctaHref={user ? dashboardHref : "/kayit"} />
        </ScrollReveal>
      </section>

      {/* ENTERPRISE SECURITY, COMPLIANCE & 1-CLICK LIVE DEMO */}
      <section className="mx-auto max-w-6xl w-full px-4 pb-16 sm:px-6 sm:pb-20">
        <ScrollReveal>
          <EnterpriseTrustStrip />
        </ScrollReveal>
      </section>

      {/* PRICING WITH MONTHLY/ANNUAL TOGGLE, SINGLE EVENT PASS & EFT QUOTE */}
      <section id="paketler" className="border-y border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <ScrollReveal>
            <PricingSection ctaHref={user ? dashboardHref : "/kayit"} />
          </ScrollReveal>
        </div>
      </section>

      {/* FAQ WITH EDITORIAL VISUAL SIDEBAR */}
      <section id="sss" className="mx-auto max-w-6xl w-full px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="section-eyebrow text-accent">
                {t.landing.faq.eyebrow}
              </p>
              <h2 className="section-heading text-3xl sm:text-4xl">
                {t.landing.faq.heading}
              </h2>
              <p className="section-subheading text-sm">
                {locale === "tr"
                  ? "Gizlilik mimarisi, çoklu departman kuralları ve kurumsal faturalandırma hakkında İK ekiplerinin en çok sorduğu sorular."
                  : locale === "de"
                    ? "Die häufigsten Fragen von HR-Teams zu Datenschutz, Abteilungsregeln und Unternehmens-Lizenzen."
                    : "Answers to the most common questions from HR, People Ops, and IT security teams."}
              </p>
            </div>

            <div className="group relative overflow-hidden rounded-3xl border border-gold/40 shadow-md min-h-[260px] flex flex-col justify-end p-6 text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80"
                alt={
                  locale === "tr"
                    ? "İK ekibi kurumsal etkinlik planlıyor"
                    : locale === "de"
                      ? "HR-Team plant Firmenevent"
                      : "HR team planning corporate gifting"
                }
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#240611]/92 via-[#240611]/45 to-transparent" />
              <div className="relative z-10 space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-bold text-gold backdrop-blur-md">
                  <Sparkles className="h-3 w-3" />
                  {locale === "tr"
                    ? "Kurumsal Destek"
                    : locale === "de"
                      ? "Enterprise-Support"
                      : "Dedicated HR Onboarding"}
                </span>
                <p className="font-[family-name:var(--font-display)] text-lg font-bold leading-snug">
                  {locale === "tr"
                    ? "100+ kişilik ekibiniz için dakikalar içinde özel kurulum yapın."
                    : locale === "de"
                      ? "Starten Sie mit Ihrem Team ab 100+ Personen in wenigen Minuten."
                      : "Launching for 100+ employees across multiple offices?"}
                </p>
                <Link
                  href={user ? dashboardHref : "/kayit"}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-gold hover:underline"
                >
                  {user ? t.landing.hero.ctaAuthed : t.landing.hero.ctaGuest}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <FaqSection />
          </div>
        </div>
      </section>

      {/* PERSONAL & FAMILY FREE TOOLS STRIP (B2C -> B2B VIRAL BRIDGE) */}
      <section className="mx-auto max-w-6xl w-full px-4 pb-16 sm:px-6">
        <div className="rounded-3xl border border-border bg-surface/90 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft/80 border border-gold/40 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary-deep">
                <Sparkles className="h-3 w-3 text-gold-dark" />
                {locale === "tr"
                  ? "Bireysel · Ücretsiz & Hesapsız"
                  : locale === "de"
                    ? "Privat · Kostenlos ohne Konto"
                    : "Personal · Free & No Sign-Up"}
              </span>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
                {locale === "tr"
                  ? "Şirket değil, aile veya arkadaş grubu için mi?"
                  : locale === "de"
                    ? "Für Familie, Freunde oder besondere Anlässe?"
                    : "Planning for family, friends, or a personal milestone?"}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-muted max-w-md">
              {locale === "tr"
                ? "Surprillo'nun altın mühürlü zarf deneyimini hesap açmadan saniyeler içinde sevdiklerinle ücretsiz kullan."
                : locale === "de"
                  ? "Nutzen Sie Surprillos goldversiegelte Umschläge kostenlos mit Familie und Freunden."
                  : "Enjoy Surprillo's gold-sealed envelope experience for free with family and friends — no account needed."}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Link
              href="/ucretsiz-cekilis"
              className="group rounded-2xl border border-border bg-background/70 p-5 hover:border-primary/40 hover:bg-white transition-all flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-primary">
                  <Gift className="h-5 w-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-primary-deep group-hover:text-primary transition-colors">
                    {locale === "tr"
                      ? "Akıllı Aile & Arkadaş Çekilişi"
                      : locale === "de"
                        ? "Smartes Familien- & Freunde-Wichteln"
                        : "Smart Family & Friends Secret Santa"}
                  </h3>
                  <p className="text-xs text-muted leading-relaxed">
                    {locale === "tr"
                      ? "Eşler birbirini çekmesin kuralı, kişisel hediye ipuçları ve tek tıkla WhatsApp zarf paylaşımı."
                      : locale === "de"
                        ? "Paar-Ausschlussregeln, persönliche Geschenktipps und 1-Klick-WhatsApp-Einladung."
                        : "Couple exclusions, personal gift hints, and 1-tap WhatsApp envelope sharing."}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all mt-1" />
            </Link>

            <Link
              href="/birlikte-kutla"
              className="group rounded-2xl border border-gold/45 bg-gold-soft/25 p-5 hover:border-primary/40 hover:bg-white transition-all flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-gold">
                  <Heart className="h-5 w-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-primary-deep group-hover:text-primary transition-colors">
                    {locale === "tr"
                      ? "Birlikte Kutla: Mühürlü Tebrik Zarfı"
                      : locale === "de"
                        ? "Gemeinsam Feiern: Versiegelter Grußumschlag"
                        : "Celebrate Together: Sealed Group Card"}
                  </h3>
                  <p className="text-xs text-muted leading-relaxed">
                    {locale === "tr"
                      ? "Doğum günü, mezuniyet veya öğretmenler günü için ortak tebrik notları topla; konfetili zarf ve PDF hatıra defteri oluştur."
                      : locale === "de"
                        ? "Sammeln Sie Glückwünsche für Geburtstage oder Abschiede in einem versiegelten Umschlag inkl. PDF."
                        : "Collect heartfelt group wishes for birthdays, graduations, or milestones in a sealed envelope + printable PDF."}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all mt-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* EXECUTIVE CONVERSION BANNER WITH PHOTO BACKDROP */}
      <section className="mx-auto max-w-6xl w-full px-4 pb-18 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#7B1738] via-[#9E2448] to-[#C88E45] p-8 sm:p-12 text-white border border-gold/50 shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1512909481869-0eaa1e9817ba?auto=format&fit=crop&w=1400&q=78"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#6B1532]/90 via-[#8F1F42]/80 to-[#B97B35]/75"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-gold">
                <Sparkles className="h-3.5 w-3.5" />
                Surprillo for Teams
              </span>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold leading-tight">
                {locale === "tr"
                  ? "Şirketinizde unutulmaz bir hediyeleşme kültürü başlatmaya hazır mısınız?"
                  : locale === "de"
                    ? "Bereit für eine unvergessliche Geschenkekultur in Ihrem Unternehmen?"
                    : "Ready to transform how your company celebrates together?"}
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                {locale === "tr"
                  ? "25 çalışana kadar kredi kartı gerektirmeden ücretsiz başlayın; ilk etkinliğinizi 3 dakikada yayınlayın."
                  : locale === "de"
                    ? "Starten Sie kostenlos für bis zu 25 Mitarbeitende ohne Kreditkarte — Ihr erstes Event ist in 3 Minuten live."
                    : "Start free for up to 25 employees with no credit card required — launch your first corporate event in 3 minutes."}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <Link
                href={user ? dashboardHref : "/kayit"}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F3D899] via-gold to-[#C8A14D] px-7 py-3.5 text-sm font-bold text-primary-deep hover:brightness-105 transition-all shadow-lg"
              >
                {user ? t.landing.hero.ctaAuthed : t.landing.hero.ctaGuest}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/ucretsiz-cekilis"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
              >
                {t.landing.nav.quickDraw}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4-COLUMN CORPORATE SAAS FOOTER */}
      <footer className="mt-auto bg-gradient-to-b from-[#FAF3EA] to-[#F3E6D8] text-foreground border-t border-gold/30 pb-24 md:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 space-y-10">
          <div className="grid gap-10 md:grid-cols-12 pb-10 border-b border-border-strong/60">
            {/* Col 1: Brand + Slogan + Language Switcher */}
            <div className="md:col-span-5 space-y-4">
              <Logo size="md" showSlogan slogan={t.brand.slogan} />
              <p className="text-xs sm:text-sm text-muted max-w-sm leading-relaxed">
                {t.landing.footer.desc}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <LanguageSwitcher variant="light" />
                <Link
                  href={user ? dashboardHref : "/kayit"}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-deep transition-colors shadow-xs"
                >
                  {user ? t.landing.footer.ctaAuthed : t.landing.footer.ctaGuest}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Social Media Links */}
              <div className="flex flex-wrap items-center gap-2 pt-1" aria-label="Sosyal Medya">
                {[
                  {
                    label: "LinkedIn",
                    href:
                      process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN ||
                      "https://www.linkedin.com/company/surprillo",
                    icon: (
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                      </svg>
                    ),
                  },
                  {
                    label: "X (Twitter)",
                    href: process.env.NEXT_PUBLIC_SOCIAL_X || "https://x.com/surprillo",
                    icon: (
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    ),
                  },
                  {
                    label: "Instagram",
                    href:
                      process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM ||
                      "https://www.instagram.com/surprillo",
                    icon: (
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
                      </svg>
                    ),
                  },
                  {
                    label: "Facebook",
                    href:
                      process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK ||
                      "https://www.facebook.com/surprillo",
                    icon: (
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
                      </svg>
                    ),
                  },
                  {
                    label: "YouTube",
                    href:
                      process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE ||
                      "https://www.youtube.com/@surprillo",
                    icon: (
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                    ),
                  },
                ].map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-white/80 text-primary-deep/80 shadow-2xs hover:border-primary/40 hover:bg-primary hover:text-white active:scale-95 transition-all"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Col 2: Platform */}
            <div className="md:col-span-2 space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary-deep">
                Platform
              </h3>
              <ul className="space-y-2 text-xs text-muted">
                <li>
                  <a href="#nasil-calisir" className="hover:text-primary transition-colors">
                    {t.landing.nav.howItWorks}
                  </a>
                </li>
                <li>
                  <a href="#ozellikler" className="hover:text-primary transition-colors">
                    {t.landing.nav.features}
                  </a>
                </li>
                <li>
                  <a href="#paketler" className="hover:text-primary transition-colors">
                    {t.landing.nav.pricing}
                  </a>
                </li>
                <li>
                  <a href="#sss" className="hover:text-primary transition-colors">
                    {t.landing.nav.faq}
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Tools & Access */}
            <div className="md:col-span-2 space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary-deep">
                {locale === "tr" ? "Çözümler" : locale === "de" ? "Lösungen" : "Solutions"}
              </h3>
              <ul className="space-y-2 text-xs text-muted">
                <li>
                  <Link href="/ucretsiz-cekilis" className="hover:text-primary transition-colors">
                    {t.landing.footer.quickDraw}
                  </Link>
                </li>
                <li>
                  <Link href="/birlikte-kutla" className="hover:text-primary transition-colors">
                    {locale === "tr"
                      ? "Birlikte Kutla (Tebrik Zarfı)"
                      : locale === "de"
                        ? "Gemeinsam Feiern (Grußkarte)"
                        : "Celebrate Together (Group Card)"}
                  </Link>
                </li>
                <li>
                  <a href="#planlayici" className="hover:text-primary transition-colors">
                    {t.landing.hero.ctaPlanner}
                  </a>
                </li>
                <li>
                  <Link href="/giris" className="hover:text-primary transition-colors">
                    {t.landing.nav.login}
                  </Link>
                </li>
                <li>
                  <Link href="/kayit" className="hover:text-primary transition-colors">
                    {t.landing.nav.startFree}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Legal & Security */}
            <div className="md:col-span-3 space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary-deep">
                {locale === "tr" ? "Güven & Yasal" : locale === "de" ? "Rechtliches" : "Trust & Legal"}
              </h3>
              <ul className="space-y-2 text-xs text-muted">
                <li>
                  <Link href="/kvkk" className="hover:text-primary transition-colors">
                    {t.landing.footer.kvkk}
                  </Link>
                </li>
                <li>
                  <Link href="/gizlilik" className="hover:text-primary transition-colors">
                    {t.landing.footer.privacy}
                  </Link>
                </li>
                <li>
                  <Link href="/iletisim" className="hover:text-primary transition-colors">
                    {locale === "tr"
                      ? "İletişim & Künye"
                      : locale === "de"
                        ? "Kontakt & Impressum"
                        : "Contact & Legal Notice"}
                  </Link>
                </li>
                <li className="flex items-center gap-1.5 text-foreground/80 font-medium pt-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-success shrink-0" />
                  <span>Zero-Knowledge · GDPR / KVKK</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted text-center sm:text-left">
            <span>
              © {new Date().getFullYear()} Surprillo. {t.landing.footer.rights}
            </span>
            <span className="text-[11px] font-medium text-foreground/70">
              surprillo.com · {t.brand.slogan}
            </span>
          </div>
        </div>
      </footer>

      <MobileLandingBottomBar
        isAuthenticated={Boolean(user)}
        dashboardHref={dashboardHref}
      />
    </div>
  );
}
