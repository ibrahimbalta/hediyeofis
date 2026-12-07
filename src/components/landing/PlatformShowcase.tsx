"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BarChart3,
  Cake,
  CalendarDays,
  CheckCircle2,
  Gift,
  Heart,
  Lock,
  MessageSquare,
  PartyPopper,
  Shuffle,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

type TabId = "hr" | "matching" | "assistant" | "community";

export function PlatformShowcase() {
  const { locale } = useI18n();
  const [activeTab, setActiveTab] = useState<TabId>("hr");

  const copy =
    locale === "tr"
      ? {
          occasionsLabel: "Sadece Aralık ayında değil — 12 ay boyunca canlı kurum kültürü",
          occasions: [
            { label: "Secret Santa / Yılbaşı", icon: Gift },
            { label: "Aylık Doğum Günleri", icon: Cake },
            { label: "Yeni Çalışan Hoş Geldin", icon: UserPlus },
            { label: "Çalışan Takdir Günü", icon: Award },
            { label: "Ekip Başarı Sürprizleri", icon: PartyPopper },
            { label: "Şirket Yıldönümü", icon: CalendarDays },
          ],
          eyebrow: "Ürünü Canlı İnceleyin",
          heading: "Tek platformda tüm kurumsal hediyeleşme deneyimi",
          subheading:
            "İK yöneticilerinin neden Excel ve ücretsiz kura sitelerini bırakıp Surprillo'ya geçtiğini aşağıdan canlı olarak keşfedin.",
          tabs: [
            { id: "hr" as TabId, label: "İK Kontrol Merkezi", icon: BarChart3 },
            { id: "matching" as TabId, label: "Akıllı Eşleştirme", icon: Shuffle },
            { id: "assistant" as TabId, label: "Hediye Asistanı & Sohbet", icon: MessageSquare },
            { id: "community" as TabId, label: "Dijital Kart & Topluluk", icon: Heart },
          ],
          hr: {
            title: "Tüm şirket katılımını anlık izleyin",
            desc: "Kimler katıldı, kimler tercihlerini doldurdu, kaç zarf açıldı ve kaç hediye teslim edildi — üstelik kimin kime çıktığını görmeden.",
            kpi1Label: "Katılım Oranı",
            kpi2Label: "Tercih Tamamlama",
            kpi3Label: "Gizlilik Kilidi",
            kpi3Val: "Aktif",
            depts: [
              { name: "Yazılım & Ürün", pct: 96 },
              { name: "Pazarlama & Marka", pct: 100 },
              { name: "Satış & Operasyon", pct: 89 },
            ],
            badge: "Yöneticiye Bile Gizli (Zero-Knowledge)",
          },
          matching: {
            title: "Sıfır hata, sıfır tekrar, tam adalet",
            desc: "Kriptografik rastgelelik motoru departman kurallarını, yasaklı çiftleri ve geçmiş yıl eşleşmelerini tek tıkla dengeler.",
            rules: [
              "Kendine eşleşme matematiksel olarak imkânsız (%0)",
              "Önceki yıl eşleşmelerini otomatik olarak tekrarlamaz",
              "Yasaklı çiftler (eşler, yönetici-ekip) tanımlanabilir",
              "Departmanlar arası kaynaşma veya departman içi mod",
            ],
            status: "148 çalışan · 0 çakışma · 42 ms'de kilitlendi",
          },
          assistant: {
            title: "Kimliğini açıklamadan sor, bütçeye göre öneri al",
            desc: "Çalışanlar eşleşmelerine anonim soru sorabilir ve hobi/bütçe bilgilerine göre kişiselleştirilmiş hediye önerileri görebilir.",
            q: "Kahve sevdiğini gördüm — filtre kahve mi yoksa espresso çekirdeği mi tercih edersin?",
            a: "Harika soru! Orta kavrum Etiyopya filtre kahve çekirdeğine bayılırım ☕",
            ideasLabel: "Bütçeye Uygun Öneriler ($25 – $50)",
            ideas: ["Nitelikli Filtre Kahve Seti", "El Yapımı Seramik Kupa", "Minimalist Masaüstü Organizer"],
          },
          community: {
            title: "Altın yaldızlı dijital kartlar & teşekkür duvarı",
            desc: "Hediye tesliminden önce yazdırılabilir PDF kartlar oluşturun, etkinlik sonrası teşekkür ve anıları şirket topluluk duvarında paylaşın.",
            cardTitle: "Mutlu Yıllar & Harika Bir Sene!",
            cardBody: "Bu yılki emeğin ve enerjin için teşekkürler. Yeni yılın kahve kokulu ve keyifli geçsin!",
            cardFrom: "— Gizli Surprillo Arkadaşın",
            posts: [
              "\"Ofiste yıllardır yaşadığımız en heyecanlı zarf açılışıydı!\"",
              "\"Tercihlerime tam uyan harika bir hediye aldım, çok teşekkürler!\"",
            ],
          },
        }
      : locale === "de"
        ? {
            occasionsLabel: "Nicht nur im Dezember — lebendige Teamkultur das ganze Jahr",
            occasions: [
              { label: "Wichteln / Secret Santa", icon: Gift },
              { label: "Monatliche Geburtstage", icon: Cake },
              { label: "Onboarding-Willkommen", icon: UserPlus },
              { label: "Wertschätzungstag", icon: Award },
              { label: "Team-Meilensteine", icon: PartyPopper },
              { label: "Firmenjubiläum", icon: CalendarDays },
            ],
            eyebrow: "Interaktive Produkt-Tour",
            heading: "Die komplette Plattform für moderne Firmen-Geschenke",
            subheading:
              "Entdecken Sie live, warum HR-Teams von Excel und werbelastigen Los-Seiten zu Surprillo wechseln.",
            tabs: [
              { id: "hr" as TabId, label: "HR-Kontrollzentrum", icon: BarChart3 },
              { id: "matching" as TabId, label: "Smart-Matching", icon: Shuffle },
              { id: "assistant" as TabId, label: "Assistent & Chat", icon: MessageSquare },
              { id: "community" as TabId, label: "Karten & Community", icon: Heart },
            ],
            hr: {
              title: "Volle Transparenz bei 100 % Geheimhaltung",
              desc: "Verfolgen Sie Teilnahmequoten, ausgefüllte Wunschlisten, geöffnete Umschläge und Lieferstatus — ohne jemals Zuordnungen zu sehen.",
              kpi1Label: "Teilnahmequote",
              kpi2Label: "Wunschlisten",
              kpi3Label: "Datenschutz",
              kpi3Val: "Versiegelt",
              depts: [
                { name: "Engineering & Produkt", pct: 96 },
                { name: "Marketing & Marke", pct: 100 },
                { name: "Vertrieb & Ops", pct: 89 },
              ],
              badge: "Selbst für Admins geheim (Zero-Knowledge)",
            },
            matching: {
              title: "Null Fehler, null Wiederholungen, volle Fairness",
              desc: "Unsere kryptografische Engine berücksichtigt Abteilungen, Ausschlussregeln und Vorjahres-Matches automatisch.",
              rules: [
                "Selbstzuordnung mathematisch ausgeschlossen (0 %)",
                "Vermeidet automatisch Wiederholungen aus dem Vorjahr",
                "Ausschlussregeln für Paare oder Vorgesetzte",
                "Abteilungsübergreifendes oder teaminternes Matching",
              ],
              status: "148 Mitarbeitende · 0 Konflikte · in 42 ms versiegelt",
            },
            assistant: {
              title: "Anonym nachfragen & smarte Geschenkideen erhalten",
              desc: "Stellen Sie anonyme Rückfragen ohne Ihre Identität preiszugeben und erhalten Sie budgetgerechte Vorschläge.",
              q: "Ich habe gesehen, du liebst Kaffee — lieber Filterkaffee oder Espressobohnen?",
              a: "Super Frage! Ich liebe mittelgerösteten äthiopischen Filterkaffee ☕",
              ideasLabel: "Passende Ideen (25 € – 50 €)",
              ideas: ["Spezialitäten-Kaffee-Set", "Handgefertigte Keramiktasse", "Minimalistischer Desk-Organizer"],
            },
            community: {
              title: "Digitale Grußkarten & Dankeschön-Pinnwand",
              desc: "Erstellen Sie druckbare PDF-Karten und teilen Sie nach dem Event Dankesnachrichten im internen Team-Feed.",
              cardTitle: "Frohe Festtage & ein tolles Jahr!",
              cardBody: "Danke für deinen großartigen Einsatz im Team. Genieße deine Überraschung!",
              cardFrom: "— Dein geheimer Surprillo-Wichtel",
              posts: [
                "\"Der schönste Wichtel-Moment, den wir je im Büro hatten!\"",
                "\"Das Geschenk hat genau meine Wünsche getroffen — vielen Dank!\"",
              ],
            },
          }
        : {
            occasionsLabel: "Not just for December — year-round workplace culture & joy",
            occasions: [
              { label: "Holiday Secret Santa", icon: Gift },
              { label: "Monthly Birthdays", icon: Cake },
              { label: "New Hire Welcome", icon: UserPlus },
              { label: "Appreciation Day", icon: Award },
              { label: "Team Milestones", icon: PartyPopper },
              { label: "Company Anniversary", icon: CalendarDays },
            ],
            eyebrow: "Interactive Product Tour",
            heading: "Everything HR & teams need — in one refined workspace",
            subheading:
              "Explore why modern companies leave messy spreadsheets and ad-filled draw websites behind for Surprillo.",
            tabs: [
              { id: "hr" as TabId, label: "HR Command Center", icon: BarChart3 },
              { id: "matching" as TabId, label: "Smart Matching", icon: Shuffle },
              { id: "assistant" as TabId, label: "Gift Assistant & Chat", icon: MessageSquare },
              { id: "community" as TabId, label: "Cards & Community", icon: Heart },
            ],
            hr: {
              title: "Real-time visibility with zero privacy compromises",
              desc: "Monitor participation rates, wishlist completion, opened envelopes, and gift delivery statuses — without ever seeing who matched with whom.",
              kpi1Label: "Participation",
              kpi2Label: "Wishlists Ready",
              kpi3Label: "Privacy Lock",
              kpi3Val: "Sealed",
              depts: [
                { name: "Engineering & Product", pct: 96 },
                { name: "Marketing & Brand", pct: 100 },
                { name: "Sales & Operations", pct: 89 },
              ],
              badge: "Zero-Knowledge Server Lock Active",
            },
            matching: {
              title: "Zero errors, zero repeats, mathematically fair",
              desc: "Our cryptographic engine balances exclusion pairs, department mixing rules, and historical matches in milliseconds.",
              rules: [
                "Self-matching mathematically impossible (0%)",
                "Automatically avoids repeating previous years' pairs",
                "Custom exclusion rules (spouses, direct reports, etc.)",
                "Cross-department mingling or intra-team matching modes",
              ],
              status: "148 employees · 0 conflicts · sealed in 42ms",
            },
            assistant: {
              title: "Ask anonymously & get budget-aware gift ideas",
              desc: "Employees message their match privately without revealing who they are, paired with curated ideas that fit the event budget.",
              q: "Saw you love coffee — do you prefer pour-over beans or espresso roast?",
              a: "Great question! I love light-medium Ethiopian pour-over beans ☕",
              ideasLabel: "Budget-Matched Ideas ($25 – $50)",
              ideas: ["Specialty Pour-Over Coffee Set", "Artisan Ceramic Mug", "Minimalist Desk Organizer"],
            },
            community: {
              title: "Printable digital cards & company thank-you wall",
              desc: "Create luxury printable PDF gift cards before exchange day and celebrate memories together on your private team wall.",
              cardTitle: "Wishing You a Wonderful Season!",
              cardBody: "Thank you for bringing so much energy to the team this year. Hope this brightens your desk!",
              cardFrom: "— Your Secret Surprillo Match",
              posts: [
                "\"Best mystery envelope reveal we've ever done as a remote team!\"",
                "\"My gift matched my wishlist spot-on — thank you so much!\"",
              ],
            },
          };

  return (
    <div className="space-y-16">
      {/* Year-Round Occasions Strip */}
      <div className="space-y-4 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
          {copy.occasionsLabel}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {copy.occasions.map((occ) => {
            const Icon = occ.icon;
            return (
              <span
                key={occ.label}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground shadow-2xs"
              >
                <Icon className="h-3.5 w-3.5 text-primary" />
                {occ.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Interactive 4-Tab Product Showcase */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            {copy.eyebrow}
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
            {copy.heading}
          </h2>
          <p className="text-sm sm:text-base text-muted">{copy.subheading}</p>
        </div>

        {/* Tab Pills */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center gap-2">
          {copy.tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl sm:rounded-full px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-center transition-all cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-md"
                    : "bg-surface border border-border text-foreground hover:border-gold/70 hover:bg-surface-muted"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-gold" : "text-primary"}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Stage */}
        <div className="rounded-3xl border border-gold/35 bg-surface p-5 sm:p-8 lg:p-10 shadow-[0_20px_60px_rgba(84,19,41,0.08)] overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === "hr" && (
              <motion.div
                key="hr"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                className="grid gap-8 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-5 space-y-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-[11px] font-bold text-success">
                    <Lock className="h-3 w-3" />
                    {copy.hr.badge}
                  </span>
                  <h3 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
                    {copy.hr.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{copy.hr.desc}</p>
                </div>

                <div className="lg:col-span-7 rounded-2xl border border-border bg-background p-5 space-y-5">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl bg-surface p-3.5 border border-border">
                      <div className="text-[11px] text-muted">{copy.hr.kpi1Label}</div>
                      <div className="text-2xl font-bold text-primary-deep mt-1 tabular-nums">94%</div>
                    </div>
                    <div className="rounded-xl bg-surface p-3.5 border border-border">
                      <div className="text-[11px] text-muted">{copy.hr.kpi2Label}</div>
                      <div className="text-2xl font-bold text-primary-deep mt-1 tabular-nums">139/148</div>
                    </div>
                    <div className="rounded-xl bg-primary-deep p-3.5 text-white">
                      <div className="text-[11px] text-gold">{copy.hr.kpi3Label}</div>
                      <div className="text-lg font-bold mt-1 flex items-center gap-1">
                        <Lock className="h-4 w-4 text-gold" />
                        {copy.hr.kpi3Val}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl bg-surface p-4 border border-border">
                    {copy.hr.depts.map((d) => (
                      <div key={d.name} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-foreground">{d.name}</span>
                          <span className="text-primary tabular-nums">{d.pct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-gold"
                            style={{ width: `${d.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "matching" && (
              <motion.div
                key="matching"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                className="grid gap-8 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-5 space-y-4">
                  <h3 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
                    {copy.matching.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{copy.matching.desc}</p>
                </div>
                <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#240611] via-[#450E22] to-primary p-6 text-white space-y-4 border border-gold/30">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-gold">
                    <Sparkles className="h-3.5 w-3.5" />
                    {copy.matching.status}
                  </div>
                  <ul className="space-y-3 text-sm">
                    {copy.matching.rules.map((rule) => (
                      <li
                        key={rule}
                        className="flex items-center gap-3 rounded-xl bg-white/8 border border-white/10 px-4 py-3"
                      >
                        <CheckCircle2 className="h-4 w-4 text-gold shrink-0" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}

            {activeTab === "assistant" && (
              <motion.div
                key="assistant"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                className="grid gap-8 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-5 space-y-4">
                  <h3 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
                    {copy.assistant.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{copy.assistant.desc}</p>
                </div>
                <div className="lg:col-span-7 space-y-4">
                  <div className="rounded-2xl border border-border bg-background p-4 space-y-3">
                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-xs text-white">
                      {copy.assistant.q}
                    </div>
                    <div className="mr-auto max-w-[85%] rounded-2xl rounded-bl-sm bg-surface border border-border px-4 py-2.5 text-xs text-foreground">
                      {copy.assistant.a}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-gold/40 bg-gold-soft/50 p-4 space-y-2.5">
                    <div className="text-xs font-bold text-primary-deep flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
                      {copy.assistant.ideasLabel}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {copy.assistant.ideas.map((idea) => (
                        <span
                          key={idea}
                          className="rounded-xl bg-surface border border-gold/40 px-3 py-1.5 text-xs font-semibold text-foreground"
                        >
                          {idea}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "community" && (
              <motion.div
                key="community"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                className="grid gap-8 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-5 space-y-4">
                  <h3 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
                    {copy.community.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{copy.community.desc}</p>
                </div>
                <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-gradient-to-br from-primary-deep to-primary p-5 text-white border border-gold/40 flex flex-col justify-between gap-4 shadow-md">
                    <Gift className="h-7 w-7 text-gold" />
                    <div className="space-y-1.5">
                      <h4 className="font-[family-name:var(--font-display)] text-lg font-bold text-gold">
                        {copy.community.cardTitle}
                      </h4>
                      <p className="text-xs text-white/85 leading-relaxed">
                        {copy.community.cardBody}
                      </p>
                    </div>
                    <p className="text-[11px] font-semibold text-gold/90">
                      {copy.community.cardFrom}
                    </p>
                  </div>
                  <div className="space-y-3 flex flex-col justify-center">
                    {copy.community.posts.map((post) => (
                      <div
                        key={post}
                        className="rounded-2xl border border-border bg-background p-4 text-xs font-medium text-foreground leading-relaxed"
                      >
                        {post}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
