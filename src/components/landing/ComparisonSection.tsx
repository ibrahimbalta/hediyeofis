"use client";

import { Check, Minus, ShieldCheck, X } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

export function ComparisonSection() {
  const { locale } = useI18n();

  const copy =
    locale === "tr"
      ? {
          eyebrow: "Neden Şirketler Surprillo'yu Seçiyor?",
          heading: "Ücretsiz kura sitelerinden ve karmaşık Excel tablolarından farkımız",
          subheading:
            "Surprillo tek seferlik bir yılbaşı çekiliş aracı değil; kurumsal güvenlik, sıfır reklam ve yıl boyu çalışan mutluluğu sunan gerçek bir B2B SaaS platformudur.",
          colFeature: "Özellik",
          colExcel: "Excel & Kağıt Kura",
          colFree: "Ücretsiz Çekiliş Siteleri",
          colSurprillo: "Surprillo",
          rows: [
            { label: "Yöneticiye bile gizli kriptografik çekiliş", excel: false, free: "partial", surprillo: true },
            { label: "Sıfır reklam & kurumsal marka (Logo & Renkler)", excel: false, free: false, surprillo: true },
            { label: "Yıl boyu 9 etkinlik türü (Doğum günü, Takdir, Hoş Geldin)", excel: false, free: false, surprillo: true },
            { label: "Departman kuralları, yasaklı çiftler & tekrar önleme", excel: false, free: "partial", surprillo: true },
            { label: "Toplu Excel/CSV çalışan aktarımı & rol yetkileri (RBAC)", excel: false, free: false, surprillo: true },
            { label: "Gizemli Zarf 2.0, Anonim Sohbet & Dijital Hediye Kartı", excel: false, free: false, surprillo: true },
            { label: "Ofis TV / Büyük Ekran Canlı Çekiliş Modu (3-2-1 Tören)", excel: false, free: false, surprillo: true },
            { label: "Hibrit / Uzaktan Çalışanlar İçin Gizli Kargo Adresi Toplama", excel: false, free: false, surprillo: true },
            { label: "GDPR / KVKK izole şirket alanı & denetim kayıtları", excel: false, free: false, surprillo: true },
            { label: "Çok dilli global deneyim (EN · DE · TR) & Mobil PWA", excel: false, free: "partial", surprillo: true },
          ],
          trustNote:
            "İK ekipleri, teknoloji şirketleri ve hibrit ofisler için kurumsal güvenlik standartlarında geliştirildi.",
        }
      : locale === "de"
        ? {
            eyebrow: "Warum Unternehmen zu Surprillo wechseln",
            heading: "Der klare Unterschied zu Excel und kostenlosen Los-Seiten",
            subheading:
              "Surprillo ist kein einmaliger Zufallsgenerator — sondern eine werbefreie B2B-SaaS-Plattform für ganzjährige Teamkultur und höchste Datensicherheit.",
            colFeature: "Funktion",
            colExcel: "Excel & Zettel",
            colFree: "Kostenlose Los-Seiten",
            colSurprillo: "Surprillo",
            rows: [
              { label: "Kryptografisch geheim — selbst für Admins unsichtbar", excel: false, free: "partial", surprillo: true },
              { label: "100 % werbefrei & eigenes Firmen-Branding", excel: false, free: false, surprillo: true },
              { label: "9 Event-Typen das ganze Jahr (Geburtstage, Onboarding, Dank)", excel: false, free: false, surprillo: true },
              { label: "Abteilungsregeln, Ausschlüsse & Vorjahres-Schutz", excel: false, free: "partial", surprillo: true },
              { label: "Excel/CSV-Mitarbeiterimport & Rollenrechte (RBAC)", excel: false, free: false, surprillo: true },
              { label: "Geheimer Umschlag 2.0, Anonymer Chat & PDF-Karten", excel: false, free: false, surprillo: true },
              { label: "Büro-TV / Großbildschirm Live-Auslosungsmodus", excel: false, free: false, surprillo: true },
              { label: "Private Lieferadressen für Remote- & Hybrid-Teams", excel: false, free: false, surprillo: true },
              { label: "DSGVO-konforme Mandantentrennung & Prüfprotokoll", excel: false, free: false, surprillo: true },
              { label: "Mehrsprachig (EN · DE · TR) & Mobile App (PWA)", excel: false, free: "partial", surprillo: true },
            ],
            trustNote:
              "Entwickelt für HR-Teams, moderne Unternehmen und hybride Büros in Europa und weltweit.",
          }
        : {
            eyebrow: "Why Companies Switch to Surprillo",
            heading: "Built for real businesses — not ad-filled holiday drawers",
            subheading:
              "Surprillo isn't a one-off December raffle tool. It's an ad-free, enterprise-ready B2B SaaS platform built for privacy, scale, and year-round team happiness.",
            colFeature: "Capability",
            colExcel: "Paper & Spreadsheets",
            colFree: "Free Ad-Heavy Sites",
            colSurprillo: "Surprillo",
            rows: [
              { label: "Cryptographically private — secret even from HR admins", excel: false, free: "partial", surprillo: true },
              { label: "100% ad-free with custom company branding & logo", excel: false, free: false, surprillo: true },
              { label: "9 year-round event types (Birthdays, Welcome, Appreciation)", excel: false, free: false, surprillo: true },
              { label: "Department rules, exclusion pairs & no-repeat history", excel: false, free: "partial", surprillo: true },
              { label: "Bulk Excel/CSV employee import & 5-role RBAC", excel: false, free: false, surprillo: true },
              { label: "Mystery Envelope 2.0, Anonymous Chat & Printable Cards", excel: false, free: false, surprillo: true },
              { label: "Office TV / Big Screen Live Draw Mode (3-2-1 Ceremony)", excel: false, free: false, surprillo: true },
              { label: "Private Remote Shipping Address Collection for Hybrid Teams", excel: false, free: false, surprillo: true },
              { label: "GDPR multi-tenant isolation & full audit logging", excel: false, free: false, surprillo: true },
              { label: "Multi-language (EN · DE · TR) & Mobile PWA App", excel: false, free: "partial", surprillo: true },
            ],
            trustNote:
              "Engineered to enterprise security standards for HR leaders, distributed startups, and global teams.",
          };

  const renderCell = (val: boolean | string, highlight = false) => {
    if (val === true) {
      return (
        <span
          className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
            highlight ? "bg-gold text-primary-deep" : "bg-success-soft text-success"
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.8]" />
        </span>
      );
    }
    if (val === "partial") {
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface-muted text-muted">
          <Minus className="h-3.5 w-3.5" />
        </span>
      );
    }
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-error-soft/70 text-error/80">
        <X className="h-3.5 w-3.5" />
      </span>
    );
  };

  return (
    <div className="space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="section-eyebrow text-accent">
          {copy.eyebrow}
        </p>
        <h2 className="section-heading text-3xl sm:text-4xl">
          {copy.heading}
        </h2>
        <p className="section-subheading text-sm sm:text-base">{copy.subheading}</p>
      </div>

      <div className="rounded-3xl border border-border bg-surface shadow-[0_16px_48px_rgba(84,19,41,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-border bg-background/80">
                <th className="sticky left-0 z-10 min-w-[200px] sm:min-w-0 bg-background/95 backdrop-blur-sm py-4 px-4 sm:px-5 font-bold text-foreground border-r border-border/60 sm:border-r-0">
                  {copy.colFeature}
                </th>
                <th className="py-4 px-4 text-center font-semibold text-muted whitespace-nowrap">
                  {copy.colExcel}
                </th>
                <th className="py-4 px-4 text-center font-semibold text-muted whitespace-nowrap">
                  {copy.colFree}
                </th>
                <th className="py-4 px-5 text-center font-bold text-gold bg-primary-deep whitespace-nowrap">
                  {copy.colSurprillo}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {copy.rows.map((row) => (
                <tr key={row.label} className="group hover:bg-background/40 transition-colors">
                  <td className="sticky left-0 z-10 bg-surface group-hover:bg-[#fcfaf6] py-3.5 px-4 sm:px-5 font-medium text-foreground border-r border-border/60 sm:border-r-0 transition-colors">
                    {row.label}
                  </td>
                  <td className="py-3.5 px-4 text-center">{renderCell(row.excel)}</td>
                  <td className="py-3.5 px-4 text-center">{renderCell(row.free)}</td>
                  <td className="py-3.5 px-5 text-center bg-primary-deep/[0.04]">
                    {renderCell(row.surprillo, true)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-muted text-center">
        <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
        <span>{copy.trustNote}</span>
      </div>
    </div>
  );
}
