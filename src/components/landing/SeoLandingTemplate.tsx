import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Gift,
  Lock,
  ShieldCheck,
  Sparkles,
  Tv,
  Users,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export interface SeoLandingConfig {
  lang: "tr" | "en" | "de";
  slug: string;
  eyebrow: string;
  h1: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  trustBadges: string[];
  featuresTitle: string;
  features: Array<{ title: string; desc: string }>;
  useCasesTitle: string;
  useCases: string[];
  faqTitle: string;
  faqs: Array<{ q: string; a: string }>;
  bottomBannerTitle: string;
  bottomBannerDesc: string;
  bottomBannerCta: string;
  backHomeLabel: string;
  slogan: string;
}

export function SeoLandingTemplate({ config }: { config: SeoLandingConfig }) {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://surprillo.com").replace(/\/+$/, "");

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Surprillo",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: config.lang,
      url: `${baseUrl}${config.slug}`,
      description: config.subtitle,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: config.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  const icons = [Lock, Tv, Gift, Users, ShieldCheck, Sparkles];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="shrink-0">
            <Logo size="md" showSlogan slogan={config.slogan} />
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              href="/ucretsiz-cekilis"
              className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full border border-gold/50 bg-gold-soft px-4 text-xs font-bold text-primary-deep hover:bg-gold/30 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
              {config.secondaryCta}
            </Link>
            <Link
              href="/kayit"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-accent px-4.5 text-xs font-bold text-white shadow-sm hover:brightness-105 transition-all"
            >
              {config.primaryCta}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#FFFDF9] via-[#FDF4E9] to-[#F6E4D8] border-b border-border">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-white/85 px-4 py-1.5 text-xs font-bold text-primary-deep shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
            {config.eyebrow}
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-[32px] sm:text-5xl font-bold tracking-[-0.02em] text-primary-deep leading-[1.12]">
            {config.h1}
          </h1>

          <p className="mx-auto max-w-2xl text-[15px] sm:text-lg text-foreground/75 leading-relaxed">
            {config.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/kayit"
              className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary via-[#8E1C42] to-accent px-7 py-3 text-sm font-bold text-white shadow-[0_12px_28px_rgba(123,23,56,0.24)] hover:brightness-105 transition-all"
            >
              {config.primaryCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ucretsiz-cekilis"
              className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-border-strong bg-white/90 px-6 py-3 text-sm font-semibold text-primary-deep hover:bg-white transition-colors"
            >
              <Gift className="h-4 w-4 text-primary" />
              {config.secondaryCta}
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-xs font-semibold text-foreground/80">
            {config.trustBadges.map((badge) => (
              <span key={badge} className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                {badge}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-6xl w-full px-4 py-16 sm:px-6">
        <h2 className="section-heading text-2xl sm:text-3xl text-center mb-10">
          {config.featuresTitle}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {config.features.map((f, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div
                key={f.title}
                className="card-surface rounded-2xl p-6 space-y-3 hover:border-border-strong hover:shadow-[var(--shadow-card-hover)] transition-all"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-foreground">{f.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Year-round Use Cases Strip */}
      <section className="border-y border-border bg-surface py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center space-y-5">
          <h2 className="section-heading text-xl sm:text-2xl">{config.useCasesTitle}</h2>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {config.useCases.map((uc) => (
              <span
                key={uc}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />
                {uc}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl w-full px-4 py-16 sm:px-6 space-y-6">
        <h2 className="section-heading text-2xl sm:text-3xl text-center">
          {config.faqTitle}
        </h2>
        <div className="space-y-3">
          {config.faqs.map((item) => (
            <div key={item.q} className="card-surface rounded-2xl p-5 space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-primary-deep">{item.q}</h3>
              <p className="text-sm text-muted leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-5xl w-full px-4 pb-16 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-primary-deep via-primary to-accent p-8 sm:p-10 text-white border border-gold/40 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold">
              {config.bottomBannerTitle}
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">{config.bottomBannerDesc}</p>
          </div>
          <Link
            href="/kayit"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-bold text-primary-deep hover:bg-[#e5c983] transition-colors shrink-0"
          >
            {config.bottomBannerCta}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="mt-auto border-t border-border bg-surface py-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <span>© {new Date().getFullYear()} Surprillo · {config.slogan}</span>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-primary font-semibold">
              {config.backHomeLabel}
            </Link>
            <Link href="/kvkk" className="hover:text-primary">KVKK</Link>
            <Link href="/gizlilik" className="hover:text-primary">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
