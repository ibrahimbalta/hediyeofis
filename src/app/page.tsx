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
import { CorporatePlanner } from "@/components/landing/CorporatePlanner";
import { BentoShowcase } from "@/components/landing/BentoShowcase";
import { FaqSection } from "@/components/landing/FaqSection";
import { FAQ_ITEMS } from "@/components/landing/faq-data";
import { getSessionUser } from "@/lib/session";
import { isManagerRole } from "@/modules/rbac/permissions";
import { formatPriceKurus, PLAN_ORDER, PLANS } from "@/modules/billing/plans";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const user = await getSessionUser();
  const primaryRole = user?.memberships[0]?.role;
  const dashboardHref = !user
    ? "/kayit"
    : !primaryRole
      ? "/sirket-olustur"
      : isManagerRole(primaryRole)
        ? "/yonetici"
        : "/panel";

  const steps = [
    {
      num: "01",
      title: "Şirket Alanınızı Açın",
      desc: "Bir dakikada şirketinizi oluşturun, çalışanlarınızı güvenli davet bağlantısıyla ekleyin.",
      icon: Building2,
    },
    {
      num: "02",
      title: "Etkinliği Planlayın",
      desc: "Bütçe aralığını, katılım son tarihini, yasaklı eşleşmeleri ve teslim gününü belirleyin.",
      icon: Gift,
    },
    {
      num: "03",
      title: "Tercihleri Toplayın",
      desc: "Her çalışan hobilerini ve hediye notunu yalnızca kendi gizli eşleşmesine özel paylaşsın.",
      icon: Heart,
    },
    {
      num: "04",
      title: "Gizemli Zarf Sürprizi",
      desc: "Kriptografik çekilişle herkes eşleşsin; çalışanlar altın mühürlü zarfı konfetiyle açsın.",
      icon: Mail,
    },
  ];

  const plans = PLAN_ORDER.map((tier) => {
    const p = PLANS[tier];
    return {
      name: p.name,
      price: formatPriceKurus(p.priceMonthlyKurus),
      period: p.maxMembers ? `${p.maxMembers} çalışana kadar` : "Sınırsız çalışan",
      desc: p.tagline,
      featured: tier === "PRO",
      cta: tier === "ENTERPRISE" ? "Kurumsal Hesap Aç" : tier === "FREE" ? "Ücretsiz Başla" : "Hemen Başla",
      features: p.highlights,
    };
  });

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Hediye Ofis",
      slogan: "Ofiste mutluluk paylaşılır!",
      url: baseUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Hediye Ofis",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: "tr",
      offers: PLAN_ORDER.filter((t) => PLANS[t].priceMonthlyKurus !== null).map((t) => ({
        "@type": "Offer",
        name: PLANS[t].name,
        price: ((PLANS[t].priceMonthlyKurus ?? 0) / 100).toFixed(2),
        priceCurrency: "TRY",
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map((item) => ({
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
      {/* =====================================================================
          HERO STAGE — DEEP VELVET BURGUNDY & CHAMPAGNE GOLD LUXURY EDITORIAL
         ===================================================================== */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#240611] via-[#3E0D1F] to-[#541329] text-white">
        {/* Subtle Architectural Hairline Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #D7B66D 1px, transparent 1px), linear-gradient(to bottom, #D7B66D 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        {/* Radial Champagne Aurora */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[480px] w-[900px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(215,182,109,0.20),transparent_68%)] blur-2xl"
        />

        {/* Glass Top Navigation */}
        <header className="relative z-30 border-b border-white/10 bg-[#240611]/55 backdrop-blur-md">
          <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link href="/">
              <Logo size="md" showSlogan inverted />
            </Link>

            <nav className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-[0.12em] text-white/75">
              <a href="#nasil-calisir" className="hover:text-gold transition-colors">
                Nasıl Çalışır
              </a>
              <a href="#ozellikler" className="hover:text-gold transition-colors">
                Özellikler
              </a>
              <a href="#paketler" className="hover:text-gold transition-colors">
                Paketler
              </a>
              <Link href="/ucretsiz-cekilis" className="text-gold hover:underline">
                Ücretsiz Çekiliş Yap
              </Link>
              <a href="#sss" className="hover:text-gold transition-colors">
                SSS
              </a>
            </nav>

            <div className="flex items-center gap-2.5">
              {user ? (
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-xs sm:text-sm font-bold text-primary-deep hover:bg-[#e5c983] transition-colors shadow-md"
                >
                  Panele Git
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/giris"
                    className="rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-white/85 hover:bg-white/10 transition-colors"
                  >
                    Giriş Yap
                  </Link>
                  <Link
                    href="/kayit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2.5 text-xs sm:text-sm font-bold text-primary-deep hover:bg-[#e5c983] transition-colors shadow-[0_6px_20px_rgba(215,182,109,0.28)]"
                  >
                    Ücretsiz Başla
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Hero Split Stage */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Editorial Narrative */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/8 px-4 py-1.5 text-xs font-semibold text-gold backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Kurumsal Gizli Hediyeleşme Platformu
              </div>

              <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[58px] leading-[1.08]">
                Şirket içi gizli hediyeleşmenin{" "}
                <span className="italic text-gold">en zarif</span> ve{" "}
                <span className="underline decoration-gold/60 decoration-2 underline-offset-8">
                  güvenli
                </span>{" "}
                yolu.
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-white/78 leading-relaxed">
                Hediye Ofis ile birkaç dakikada yılbaşı veya ekip hediyeleşme
                etkinliğinizi kurun. Çalışanlarınızın hediye tercihlerini paylaşmasını
                sağlayın, kriptografik gizli çekilişi başlatın ve mutluluğu birlikte
                yaşayın.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
                <Link
                  href={user ? dashboardHref : "/kayit"}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F3D899] via-gold to-[#C8A14D] px-7 py-3.5 text-sm font-bold text-primary-deep hover:brightness-105 transition-all shadow-[0_10px_30px_rgba(215,182,109,0.32)]"
                >
                  {user ? "Çalışma Alanıma Git" : "Şirket Hesabı Oluştur"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#planlayici"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/8 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors backdrop-blur-sm"
                >
                  Kurumsal Planlayıcıyı Dene
                </a>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-white/12 text-xs text-white/80">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-gold shrink-0" />
                  <span>KVKK & Şirket İzolasyonu</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-gold shrink-0" />
                  <span>Yöneticiye Bile Gizli</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gold shrink-0" />
                  <span>2&apos;den 1.000+ Çalışana</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Playable Mystery Envelope */}
            <div className="lg:col-span-5">
              <HeroEnvelopeShowcase />
            </div>
          </div>
        </section>

        {/* Bottom Gold Hairline Divider */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      </div>

      {/* =====================================================================
          4 ADIMDA HEDİYELEŞME
         ===================================================================== */}
      <section id="nasil-calisir" className="mx-auto max-w-6xl px-4 py-18 sm:px-6 sm:py-22">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            4 Adımda Kusursuz Deneyim
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
            Kağıt kuralara ve karmaşık Excel dosyalarına veda edin
          </h2>
          <p className="text-sm sm:text-base text-muted">
            İK ekipleri için 3 dakikalık zahmetsiz yönetim; çalışanlar için ofiste
            yıllarca konuşulacak unutulmaz bir sürpriz.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="group card-surface rounded-2xl p-6 flex flex-col gap-4 transition-all duration-200 hover:-translate-y-1 hover:border-gold/70"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-gold shadow-sm group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-[family-name:var(--font-display)] text-2xl font-bold text-gold/80 tabular-nums">
                    {step.num}
                  </span>
                </div>
                <h3 className="text-base font-bold text-foreground">{step.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          ASYMMETRIC LUXURY BENTO SHOWCASE
         ===================================================================== */}
      <section id="ozellikler" className="border-y border-border bg-surface py-18 sm:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
              Neden Hediye Ofis?
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
              Modern ekipler için özenle tasarlanmış kurumsal hediyeleşme deneyimi
            </h2>
            <p className="text-sm sm:text-base text-muted">
              Sıradan bir kura sitesi değil; kurumsal güvenlik, kriptografik gizlilik
              ve lüks kullanıcı deneyimini birleştiren gerçek bir SaaS platformu.
            </p>
          </div>
          <BentoShowcase />
        </div>
      </section>

      {/* =====================================================================
          INTERACTIVE CORPORATE EVENT & ROI PLANNER
         ===================================================================== */}
      <section id="planlayici" className="mx-auto max-w-6xl w-full px-4 py-18 sm:px-6 sm:py-22">
        <CorporatePlanner ctaHref={user ? dashboardHref : "/kayit"} />
      </section>

      {/* =====================================================================
          B2B KURUMSAL PAKETLER
         ===================================================================== */}
      <section id="paketler" className="border-y border-border bg-surface py-18 sm:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
              Şeffaf Kurumsal Planlar
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
              Her ölçekte ofis ve şirket için hazır
            </h2>
            <p className="text-sm sm:text-base text-muted">
              25 çalışana kadar tamamen ücretsiz başlayın; ekibiniz büyüdükçe kurumsal
              özelliklerle ölçeklenin.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-3xl p-7 flex flex-col justify-between gap-6 transition-all ${
                  plan.featured
                    ? "bg-gradient-to-b from-primary-deep to-primary text-white border-2 border-gold shadow-2xl lg:-translate-y-2"
                    : "bg-background border border-border text-foreground"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-sm font-bold ${
                        plan.featured ? "text-gold" : "text-primary"
                      }`}
                    >
                      {plan.name}
                    </span>
                    {plan.featured && (
                      <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-deep">
                        En Çok Tercih Edilen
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

      {/* =====================================================================
          FAQ SECTION
         ===================================================================== */}
      <section id="sss" className="mx-auto max-w-3xl w-full px-4 py-18 sm:px-6 sm:py-22">
        <div className="text-center space-y-2 mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            Sık Sorulan Sorular
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-primary-deep">
            Kurumların en çok merak ettikleri
          </h2>
        </div>
        <FaqSection />
      </section>

      {/* =====================================================================
          LUXURY VELVET FOOTER
         ===================================================================== */}
      <footer className="mt-auto bg-[#240611] text-white border-t border-gold/30">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-8 border-b border-white/10">
            <div className="space-y-2">
              <Logo size="md" showSlogan inverted />
              <p className="text-xs text-white/65 max-w-md">
                Modern şirketler için güvenli, gizli ve unutulmaz ofis içi hediyeleşme
                platformu.
              </p>
            </div>
            <Link
              href={user ? dashboardHref : "/kayit"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-bold text-primary-deep hover:bg-[#e5c983] transition-colors self-start md:self-auto"
            >
              {user ? "Panele Git" : "Şirket Hesabınızı Oluşturun"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55">
            <span>© {new Date().getFullYear()} Hediye Ofis. Tüm hakları saklıdır.</span>
            <div className="flex items-center gap-4">
              <Link href="/ucretsiz-cekilis" className="hover:text-gold">
                Ücretsiz Çekiliş
              </Link>
              <Link href="/kvkk" className="hover:text-gold">
                KVKK Aydınlatma Metni
              </Link>
              <Link href="/gizlilik" className="hover:text-gold">
                Gizlilik Politikası
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
