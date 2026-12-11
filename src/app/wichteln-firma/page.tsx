import type { Metadata } from "next";
import { SeoLandingTemplate } from "@/components/landing/SeoLandingTemplate";

export const metadata: Metadata = {
  title: "Betriebliches Wichteln für Firmen — DSGVO-konform & Werbefrei",
  description:
    "Organisieren Sie das Firmen-Wichteln in 3 Minuten: 100 % werbefrei, DSGVO-konform, geheim selbst für Admins, mit Slack/Teams-Integration, Remote-Lieferadressen und Büro-TV-Modus.",
  keywords: [
    "Wichteln Firma",
    "betriebliches Wichteln online",
    "Wichteln Unternehmen DSGVO",
    "Secret Santa Firma",
    "Wichtel Generator Büro werbefrei",
    "Surprillo",
  ],
  alternates: { canonical: "/wichteln-firma" },
};

export default function WichtelnFirmaPage() {
  return (
    <SeoLandingTemplate
      config={{
        lang: "de",
        slug: "/wichteln-firma",
        eyebrow: "B2B SaaS für moderne HR- & Teamkultur",
        h1: "DSGVO-konformes Firmen-Wichteln — 100 % werbefrei & geheim",
        subtitle:
          "Schluss mit Excel-Listen und werbeüberladenen Los-Seiten. Starten Sie Ihr betriebliches Wichteln in 3 Minuten mit kryptografischer Geheimhaltung, Slack- & Teams-Benachrichtigungen, privaten Lieferadressen und Live-Auslosung im Büro-TV-Modus.",
        primaryCta: "Kostenlos starten (bis 25 Personen)",
        secondaryCta: "Kostenlose Schnell-Auslosung",
        trustBadges: [
          "Selbst für Admins unsichtbar (Zero-Knowledge)",
          "100 % Werbefrei · DSGVO-konform",
          "Offizielle Firmenrechnung & Einzel-Event-Pass",
        ],
        featuresTitle: "Warum HR-Teams auf Surprillo wechseln",
        features: [
          {
            title: "Kryptografisch geheime Auslosung",
            desc: "Keine Einsicht für HR oder Admins. Ausschlussregeln, Abteilungsgrenzen und automatischer Vorjahres-Schutz verhindern Wiederholungen.",
          },
          {
            title: "Büro-TV & Zoom Live-Zeremonie",
            desc: "Starten Sie einen 3-2-1 Konfetti-Countdown auf dem Meetingraum-Bildschirm oder im Team-Call — ohne eine einzige Zuordnung zu verraten.",
          },
          {
            title: "Geheimer Umschlag 2.0 & Wunschlisten",
            desc: "Jedes Teammitglied öffnet seinen goldversiegelten Umschlag und sieht Wunschliste, Interessen und einen anonymen Chat für Rückfragen.",
          },
          {
            title: "Excel/CSV-Import & Abteilungsregeln",
            desc: "Laden Sie 25 bis 5.000+ Mitarbeitende per Excel hoch und definieren Sie abteilungsübergreifendes Wichteln mit klaren Rollenrechten.",
          },
          {
            title: "Private Lieferadressen für Remote-Teams",
            desc: "Homeoffice-Mitarbeitende hinterlegen ihre Adresse sicher — nur der zugeloste Wichtel sieht sie nach der Auslosung mit 1-Klick-Kopie.",
          },
          {
            title: "Slack & Microsoft Teams Integration",
            desc: "Neue Events und die Nachricht „Umschlag öffnen!“ landen automatisch als strukturierte Karte im Slack- oder Microsoft-Teams-Kanal.",
          },
        ],
        useCasesTitle: "Nicht nur für Weihnachten — 9 Team-Anlässe das ganze Jahr",
        useCases: [
          "Weihnachts-Wichteln",
          "Monatliche Geburtstage",
          "Onboarding-Überraschungen",
          "Mitarbeiter-Wertschätzung",
          "Firmenjubiläum",
          "Hybride Team-Events",
        ],
        faqTitle: "Häufige Fragen zum Firmen-Wichteln",
        faqs: [
          {
            q: "Ist Surprillo für kleine Teams kostenlos?",
            a: "Ja, bis 25 Mitarbeitende ist Surprillo dauerhaft kostenlos und ohne Kreditkarte nutzbar. Für größere Teams gibt es flexible Jahrespläne oder einen einmaligen Einzel-Event-Pass.",
          },
          {
            q: "Erfüllt Surprillo die Anforderungen der DSGVO?",
            a: "Ja. Jedes Unternehmen erhält einen isolierten Mandantenbereich, vollständig werbefrei und mit strenger Zugriffskontrolle.",
          },
          {
            q: "Können wir per offizieller Firmenrechnung zahlen?",
            a: "Selbstverständlich — für Unternehmen bieten wir offizielle Firmenrechnungen und Überweisung zusätzlich zur Kartenzahlung an.",
          },
        ],
        bottomBannerTitle: "Starten Sie Ihr Firmen-Wichteln in 3 Minuten",
        bottomBannerDesc:
          "Kostenlos bis 25 Personen, ohne Kreditkarte. Testen Sie unsere 50-Personen-Live-Demo mit nur einem Klick.",
        bottomBannerCta: "Kostenlosen Workspace erstellen",
        backHomeLabel: "Startseite",
        slogan: "Freude wird im Büro geteilt!",
      }}
    />
  );
}
