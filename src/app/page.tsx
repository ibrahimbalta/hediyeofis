import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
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
import { BentoShowcase } from "@/components/landing/BentoShowcase";
import { FaqSection } from "@/components/landing/FaqSection";
import {
  MobileLandingBottomBar,
  MobileLandingMenuButton,
} from "@/components/landing/MobileLandingNav";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { getSessionUser } from "@/lib/session";
import { getServerI18n } from "@/lib/i18n/server";
import { isManagerRole } from "@/modules/rbac/permissions";
import { formatPriceKurus, PLAN_ORDER, PLANS } from "@/modules/billing/plans";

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
    "https://images.unsplash.com/photo-1542744094-3a31243264d0?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1512909481869-0eaa1e9817ba?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=700&q=80",
  ];

  const steps = t.landing.steps.items.map((item, idx) => ({
    ...item,
    icon: STEP_ICONS[idx] ?? Gift,
    image: STEP_IMAGES[idx] ?? STEP_IMAGES[0],
  }));

  const globalPrices: Record<string, { en: string; de: string }> = {
    STARTER: { en: "$19/mo", de: "19 €/Monat" },
    PRO: { en: "$49/mo", de: "49 €/Monat" },
  };

  const plans = PLAN_ORDER.map((tier) => {
    const p = PLANS[tier];
    const lp = t.landing.pricing.plans[tier];
    const price =
      p.priceMonthlyKurus === null
        ? t.landing.pricing.customOffer
        : p.priceMonthlyKurus === 0
          ? t.landing.pricing.freePrice
          : locale === "tr"
            ? formatPriceKurus(p.priceMonthlyKurus)
            : globalPrices[tier]?.[locale] ?? formatPriceKurus(p.priceMonthlyKurus);
    return {
      tier,
      name: lp.name,
      price,
      period: p.maxMembers
        ? `${p.maxMembers} ${t.landing.pricing.upToMembers}`
        : t.landing.pricing.unlimitedMembers,
      desc: lp.tagline,
      featured: tier === "PRO",
      cta:
        tier === "ENTERPRISE"
          ? t.landing.pricing.ctaEnterprise
          : tier === "FREE"
            ? t.landing.pricing.ctaFree
            : t.landing.pricing.ctaPaid,
      features: lp.highlights,
    };
  });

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
              ? "19.00"
              : tier === "PRO"
                ? "49.00"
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

      {/* LUMINOUS WARM HERO STAGE WITH SOFT BACKGROUND PHOTOGRAPHY */}
      <div className="relative overflow-x-clip bg-gradient-to-br from-[#FFFDF9] via-[#FDF4E9] to-[#F6E4D8] text-foreground">
        {/* Soft Editorial Background Photography Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1758691737584-a8f17fb34475?auto=format&fit=crop&w=1600&q=80"
            alt=""
            className="h-full w-full object-cover opacity-[0.13] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFFDF9]/95 via-[#FDF4E9]/82 to-[#F7E6D8]/70" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FFFDF9]/75 via-transparent to-[#FAF6EF]" />
        </div>

        {/* Soft Champagne & Rose Sunlight Halos */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/4 h-[420px] w-[620px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(215,182,109,0.28),transparent_68%)] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-24 right-0 h-[380px] w-[520px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(197,45,73,0.12),transparent_68%)] blur-3xl"
        />

        {/* Airy Frosted-Glass Top Navigation */}
        <header className="sticky top-0 z-40 border-b border-border/80 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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
              <Link
                href="/ucretsiz-cekilis"
                className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold-soft px-3.5 py-1.5 text-[13px] font-semibold text-primary-deep hover:bg-gold/30 transition-all"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold-dark" />
                {t.landing.footer.quickDraw}
              </Link>
            </nav>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <LanguageSwitcher variant="light" />
              <span
                aria-hidden="true"
                className="hidden md:block h-5 w-px bg-border-strong"
              />
              {user ? (
                <Link
                  href={dashboardHref}
                  className="hidden md:inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-accent px-4.5 py-2 text-[13px] font-bold text-white hover:brightness-105 transition-all shadow-[0_6px_20px_rgba(123,23,56,0.22)]"
                >
                  {t.landing.nav.goToPanel}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/giris"
                    className="hidden md:inline-flex whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold text-foreground/85 hover:bg-surface-muted hover:text-primary-deep transition-colors"
                  >
                    {t.landing.nav.login}
                  </Link>
                  <Link
                    href="/kayit"
                    className="hidden md:inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-accent px-4.5 py-2 text-[13px] font-bold text-white hover:brightness-105 transition-all shadow-[0_6px_20px_rgba(123,23,56,0.22)]"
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
        <section className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-white/85 px-4 py-1.5 text-xs font-bold text-primary-deep shadow-2xs backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
                {t.landing.hero.badge}
              </div>

              <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-primary-deep sm:text-5xl lg:text-[58px] leading-[1.08]">
                {t.landing.hero.titlePrefix}
                <span className="italic bg-gradient-to-r from-primary via-accent to-gold-dark bg-clip-text text-transparent">
                  {t.landing.hero.titleItalic}
                </span>
                {t.landing.hero.titleMid}
                <span className="underline decoration-gold decoration-3 underline-offset-8">
                  {t.landing.hero.titleUnderline}
                </span>
                {t.landing.hero.titleSuffix}
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-foreground/75 leading-relaxed">
                {t.landing.hero.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
                <Link
                  href={user ? dashboardHref : "/kayit"}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary via-[#8E1C42] to-accent px-7 py-3.5 text-sm font-bold text-white hover:brightness-105 transition-all shadow-[0_12px_28px_rgba(123,23,56,0.26)]"
                >
                  {user ? t.landing.hero.ctaAuthed : t.landing.hero.ctaGuest}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#planlayici"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-strong bg-white/85 px-6 py-3.5 text-sm font-semibold text-primary-deep hover:bg-white transition-colors shadow-2xs backdrop-blur-sm"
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

            <div className="lg:col-span-5">
              <HeroEnvelopeShowcase />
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
        </div>
      </section>

      {/* EDITORIAL CULTURE PHOTO GALLERY */}
      <section className="mx-auto max-w-6xl w-full px-4 pt-18 pb-4 sm:px-6 sm:pt-22">
        <CultureGallery />
      </section>

      {/* YEAR-ROUND OCCASIONS + INTERACTIVE 4-TAB PRODUCT TOUR */}
      <section className="mx-auto max-w-6xl w-full px-4 py-18 sm:px-6 sm:py-22">
        <PlatformShowcase />
      </section>

      {/* 4 STEPS */}
      <section id="nasil-calisir" className="border-t border-border bg-surface/60">
        <div className="mx-auto max-w-6xl px-4 py-18 sm:px-6 sm:py-22">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            {t.landing.steps.eyebrow}
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
            {t.landing.steps.heading}
          </h2>
          <p className="text-sm sm:text-base text-muted">{t.landing.steps.subheading}</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="group card-surface rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-gold/70 shadow-xs"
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
      <section id="ozellikler" className="border-y border-border bg-surface py-18 sm:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
              {t.landing.bento.eyebrow}
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
              {t.landing.bento.heading}
            </h2>
            <p className="text-sm sm:text-base text-muted">{t.landing.bento.subheading}</p>
          </div>
          <BentoShowcase />
        </div>
      </section>

      {/* WHY COMPANIES SWITCH TO SURPRILLO — COMPARISON MATRIX */}
      <section className="mx-auto max-w-6xl w-full px-4 py-18 sm:px-6 sm:py-22">
        <ComparisonSection />
      </section>

      {/* INTERACTIVE CORPORATE PLANNER */}
      <section id="planlayici" className="mx-auto max-w-6xl w-full px-4 py-18 sm:px-6 sm:py-22">
        <CorporatePlanner ctaHref={user ? dashboardHref : "/kayit"} />
      </section>

      {/* PRICING */}
      <section id="paketler" className="border-y border-border bg-surface py-18 sm:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
              {t.landing.pricing.eyebrow}
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
              {t.landing.pricing.heading}
            </h2>
            <p className="text-sm sm:text-base text-muted">{t.landing.pricing.subheading}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
            {plans.map((plan) => (
              <div
                key={plan.tier}
                className={`rounded-3xl p-7 flex flex-col justify-between gap-6 transition-all ${
                  plan.featured
                    ? "bg-gradient-to-b from-primary-deep to-primary text-white border-2 border-gold shadow-2xl lg:-translate-y-2"
                    : "bg-background border border-border text-foreground"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-bold ${
                        plan.featured ? "text-gold" : "text-primary"
                      }`}
                    >
                      {plan.name}
                    </span>
                    {plan.featured && (
                      <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-deep">
                        {t.landing.pricing.popularBadge}
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="font-[family-name:var(--font-display)] text-3xl font-bold">
                      {plan.price}
                    </div>
                    <div
                      className={`text-xs mt-1 ${
                        plan.featured ? "text-white/75" : "text-muted"
                      }`}
                    >
                      {plan.period}
                    </div>
                  </div>

                  <p
                    className={`text-xs leading-relaxed ${
                      plan.featured ? "text-white/80" : "text-muted"
                    }`}
                  >
                    {plan.desc}
                  </p>

                  <ul className="space-y-2.5 pt-2 border-t border-current/10 text-xs">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            plan.featured ? "text-gold" : "text-success"
                          }`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={user ? dashboardHref : "/kayit"}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-colors ${
                    plan.featured
                      ? "bg-gold text-primary-deep hover:bg-[#e5c983]"
                      : "bg-primary text-white hover:bg-primary-deep"
                  }`}
                >
                  {plan.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ WITH EDITORIAL VISUAL SIDEBAR */}
      <section id="sss" className="mx-auto max-w-6xl w-full px-4 py-18 sm:px-6 sm:py-22">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
                {t.landing.faq.eyebrow}
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep leading-tight">
                {t.landing.faq.heading}
              </h2>
              <p className="text-sm text-muted leading-relaxed">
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

      {/* EXECUTIVE CONVERSION BANNER WITH PHOTO BACKDROP */}
      <section className="mx-auto max-w-6xl w-full px-4 pb-18 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#7B1738] via-[#9E2448] to-[#C88E45] p-8 sm:p-12 text-white border border-gold/50 shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1512909481869-0eaa1e9817ba?auto=format&fit=crop&w=1400&q=80"
            alt=""
            aria-hidden="true"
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

      {/* WARM LIGHT FOOTER */}
      <footer className="mt-auto bg-gradient-to-b from-[#FAF3EA] to-[#F3E6D8] text-foreground border-t border-gold/30 pb-20 md:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-8 border-b border-border-strong/60">
            <div className="space-y-2">
              <Logo size="md" showSlogan slogan={t.brand.slogan} />
              <p className="text-xs text-muted max-w-md">{t.landing.footer.desc}</p>
            </div>
            <Link
              href={user ? dashboardHref : "/kayit"}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-6 py-3.5 text-sm font-bold text-white hover:brightness-105 transition-all shadow-md"
            >
              {user ? t.landing.footer.ctaAuthed : t.landing.footer.ctaGuest}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted text-center sm:text-left">
            <span>
              © {new Date().getFullYear()} Surprillo. {t.landing.footer.rights}
            </span>
            <div className="grid grid-cols-3 sm:flex items-center gap-2 sm:gap-5 w-full sm:w-auto">
              <Link
                href="/ucretsiz-cekilis"
                className="inline-flex items-center justify-center rounded-lg py-1.5 hover:text-primary font-medium"
              >
                {t.landing.footer.quickDraw}
              </Link>
              <Link
                href="/kvkk"
                className="inline-flex items-center justify-center rounded-lg py-1.5 hover:text-primary font-medium"
              >
                {t.landing.footer.kvkk}
              </Link>
              <Link
                href="/gizlilik"
                className="inline-flex items-center justify-center rounded-lg py-1.5 hover:text-primary font-medium"
              >
                {t.landing.footer.privacy}
              </Link>
            </div>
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
