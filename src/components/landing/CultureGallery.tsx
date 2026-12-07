"use client";

import { Gift, Heart, Sparkles, Users } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

const PHOTOS = {
  team: "https://images.unsplash.com/photo-1758691737584-a8f17fb34475?auto=format&fit=crop&w=1200&q=85",
  exchange:
    "https://images.unsplash.com/photo-1661501724795-585275270f09?auto=format&fit=crop&w=1000&q=85",
  giftBox:
    "https://images.unsplash.com/photo-1513980297158-ac7902b06406?auto=format&fit=crop&w=1000&q=85",
  presents:
    "https://images.unsplash.com/photo-1512909481869-0eaa1e9817ba?auto=format&fit=crop&w=1000&q=85",
};

export function CultureGallery() {
  const { locale } = useI18n();

  const copy =
    locale === "tr"
      ? {
          eyebrow: "Ofiste Gerçek Mutluluk",
          heading: "Ekibinizin yüzündeki gülümsemeyi büyüten sürprizler",
          subheading:
            "Yılbaşı çekilişinden aylık doğum günlerine, hibrit ekiplerden yüz yüze ofis kutlamalarına kadar her anı özel kılın.",
          card1Badge: "Ekip Ruhu & Kutlama",
          card1Title: "Birlikte gülen, birbirini tanıyan daha güçlü takımlar",
          card1Sub: "Departmanlar arası kaynaşma ve yıl boyu sıcak ofis kültürü.",
          card2Badge: "Sürpriz Anı",
          card2Title: "Kişiye özel tercihler, tam isabet hediyeler",
          card3Badge: "Zarif Detaylar",
          card3Title: "Altın mühürlü zarftan teslim anına kadar kusursuz deneyim",
          card4Quote:
            "\"Çalışanların birbirine ne alacağını düşünürken yaşadığı heyecan ofisin bütün havasını değiştirdi.\"",
          card4Author: "İK & Kurum Kültürü Ekipleri",
        }
      : locale === "de"
        ? {
            eyebrow: "Echte Freude im Büro",
            heading: "Überraschungen, die Ihr gesamtes Team zum Lächeln bringen",
            subheading:
              "Vom Weihnachts-Wichteln über monatliche Geburtstage bis hin zu hybriden Team-Feiern — jeder Moment zählt.",
            card1Badge: "Teamgeist & Kultur",
            card1Title: "Stärkere Teams, die gemeinsam feiern und lachen",
            card1Sub: "Abteilungsübergreifender Zusammenhalt das ganze Jahr über.",
            card2Badge: "Überraschungsmoment",
            card2Title: "Persönliche Wünsche, treffsichere Geschenke",
            card3Badge: "Stilvolle Details",
            card3Title: "Vom goldversiegelten Umschlag bis zur Übergabe",
            card4Quote:
              "\"Die Vorfreude im Team beim Auswählen der Geschenke hat die Stimmung im gesamten Büro verwandelt.\"",
            card4Author: "HR- & People-Culture-Teams",
          }
        : {
            eyebrow: "Real Joy at Work",
            heading: "Moments of genuine delight that bring your team closer",
            subheading:
              "From holiday Secret Santa to monthly birthdays and hybrid office celebrations — turn everyday milestones into lasting memories.",
            card1Badge: "Team Culture",
            card1Title: "Happier teams that connect, celebrate, and stay",
            card1Sub: "Cross-department bonding built for both in-office and distributed teams.",
            card2Badge: "The Surprise Moment",
            card2Title: "Thoughtful wishlists, spot-on gifts every time",
            card3Badge: "Refined Experience",
            card3Title: "From gold-sealed envelope to gift exchange day",
            card4Quote:
              "\"The excitement of choosing something thoughtful for a teammate transformed the energy across our entire office.\"",
            card4Author: "People Ops & HR Leaders",
          };

  return (
    <div className="space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
          {copy.eyebrow}
        </p>
        <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
          {copy.heading}
        </h2>
        <p className="text-sm sm:text-base text-muted">{copy.subheading}</p>
      </div>

      {/* Editorial Asymmetric Photo Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Main Lifestyle Feature */}
        <div className="group relative lg:col-span-7 min-h-[340px] sm:min-h-[430px] rounded-3xl overflow-hidden border border-gold/35 shadow-[0_18px_50px_rgba(84,19,41,0.12)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PHOTOS.team}
            alt={copy.card1Title}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#240611]/90 via-[#240611]/30 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 text-white">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-gold/45 bg-[#240611]/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-gold backdrop-blur-md">
              <Users className="h-3.5 w-3.5" />
              {copy.card1Badge}
            </span>
            <div className="space-y-1.5 max-w-lg">
              <h3 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold leading-snug">
                {copy.card1Title}
              </h3>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                {copy.card1Sub}
              </p>
            </div>
          </div>
        </div>

        {/* Right Stacked Editorial Cards */}
        <div className="lg:col-span-5 grid gap-5 grid-rows-[1fr_1fr]">
          {/* Top Right: Happy Gifting Person */}
          <div className="group relative min-h-[205px] rounded-3xl overflow-hidden border border-border shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={PHOTOS.exchange}
              alt={copy.card2Title}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#240611]/88 via-[#240611]/25 to-transparent" />
            <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-6 text-white">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 bg-[#240611]/65 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gold backdrop-blur-md">
                <Gift className="h-3 w-3" />
                {copy.card2Badge}
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-bold leading-snug">
                {copy.card2Title}
              </h3>
            </div>
          </div>

          {/* Bottom Right: Split Photo + Warm Burgundy Quote */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="group relative min-h-[195px] rounded-3xl overflow-hidden border border-border shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PHOTOS.giftBox}
                alt={copy.card3Title}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#240611]/88 via-[#240611]/25 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-between p-4 text-white">
                <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#240611]/65 px-2.5 py-1 text-[10px] font-bold text-gold backdrop-blur-md">
                  <Sparkles className="h-3 w-3" />
                  {copy.card3Badge}
                </span>
                <p className="text-xs font-bold leading-snug">{copy.card3Title}</p>
              </div>
            </div>

            <div className="relative rounded-3xl bg-gradient-to-br from-primary-deep via-primary to-[#5E122B] p-5 text-white border border-gold/40 flex flex-col justify-between gap-3 shadow-md overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-gold/20 blur-xl"
              />
              <Heart className="h-5 w-5 text-gold relative z-10" />
              <p className="text-xs leading-relaxed text-white/90 font-medium relative z-10">
                {copy.card4Quote}
              </p>
              <p className="text-[11px] font-bold text-gold relative z-10">
                — {copy.card4Author}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
