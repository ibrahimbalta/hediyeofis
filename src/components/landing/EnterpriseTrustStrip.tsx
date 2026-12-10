"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  FileCheck2,
  Lock,
  PlayCircle,
  Server,
  ShieldCheck,
} from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

export function EnterpriseTrustStrip() {
  const { locale } = useI18n();

  const c =
    locale === "tr"
      ? {
          eyebrow: "Kurumsal Güvenlik & IT Uyumluluğu",
          heading: "Bilgi güvenliği ve İK ekiplerinin ilk günden onaylayacağı mimari",
          subheading:
            "Surprillo yalnızca eğlenceli bir çekiliş aracı değil; çoklu şirket izolasyonu, KVKK/GDPR uyumluluğu ve resmi e-Fatura altyapısıyla kurumsal ölçekte tasarlandı.",
          demoCta: "50 Kişilik Canlı Demoyu Gör (NovaTech)",
          demoSub: "Kayıt formu doldurmadan 6 departmanlı gerçek paneli 1 tıkla inceleyin.",
          items: [
            {
              icon: Lock,
              title: "Sıfır-Bilgi (Zero-Knowledge)",
              desc: "Şirket yöneticisi ve Süper Admin dahil hiç kimse kimin kimle eşleştiğini göremez.",
            },
            {
              icon: ShieldCheck,
              title: "KVKK & GDPR Uyumlu",
              desc: "Çalışanlar kişisel verilerini tek tıkla JSON olarak indirebilir ve hesaplarını silebilir.",
            },
            {
              icon: Server,
              title: "Multi-Tenant Veri İzolasyonu",
              desc: "Her şirketin verileri, departmanları, kuralları ve denetim kayıtları tamamen izole tutulur.",
            },
            {
              icon: FileCheck2,
              title: "Resmi e-Fatura & 10 Dk Aktivasyon",
              desc: "Kredi kartı veya kurumsal Havale/EFT + proforma e-Fatura ile anında kurulum.",
            },
          ],
        }
      : locale === "de"
        ? {
            eyebrow: "Enterprise-Sicherheit & Compliance",
            heading: "Entwickelt für IT-Sicherheit, Datenschutz und anspruchsvolle HR-Teams",
            subheading:
              "Mandantenfähige Datenisolation, Zero-Knowledge-Auslosung und DSGVO-konformer Datenexport — bereit für Unternehmen jeder Größe.",
            demoCta: "Live-Demo mit 50 Mitarbeitenden ansehen",
            demoSub: "Erkunden Sie einen vollständigen Workspace mit 6 Abteilungen mit 1 Klick.",
            items: [
              {
                icon: Lock,
                title: "Zero-Knowledge-Datenschutz",
                desc: "Niemand — nicht einmal Admins — kann fremde Wichtel-Zuordnungen einsehen.",
              },
              {
                icon: ShieldCheck,
                title: "DSGVO- & KVKK-konform",
                desc: "1-Klick-Datenexport, Audit-Logs und sichere Kontolöschung für alle Mitarbeitenden.",
              },
              {
                icon: Server,
                title: "Multi-Tenant-Isolation",
                desc: "Jedes Unternehmen arbeitet in einem streng getrennten Workspace mit Rollenrechten (RBAC).",
              },
              {
                icon: FileCheck2,
                title: "Firmenrechnung & Sofortstart",
                desc: "Bequeme Zahlung per Karte oder offizieller Firmenrechnung mit 10-Minuten-Aktivierung.",
              },
            ],
          }
        : {
            eyebrow: "Enterprise Security & Compliance",
            heading: "Architecture built to pass IT security and People Ops review on day one",
            subheading:
              "Multi-tenant isolation, zero-knowledge cryptographic matching, GDPR/KVKK data controls, and corporate invoicing — ready for teams from 10 to 1,000+.",
            demoCta: "Explore 50-Person Live Demo (NovaTech)",
            demoSub: "Tour a fully populated 6-department workspace in 1 click — no signup required.",
            items: [
              {
                icon: Lock,
                title: "Zero-Knowledge Privacy",
                desc: "Not even company admins or platform operators can ever inspect secret match assignments.",
              },
              {
                icon: ShieldCheck,
                title: "GDPR & KVKK Ready",
                desc: "Built-in 1-click personal data export, audit trails, and compliant account deletion.",
              },
              {
                icon: Server,
                title: "Multi-Tenant Isolation",
                desc: "Strict workspace separation, role-based access control (RBAC), and TLS encryption.",
              },
              {
                icon: FileCheck2,
                title: "Corporate Invoicing & Fast Setup",
                desc: "Pay online by card or request a proforma invoice / EFT with 10-minute activation.",
              },
            ],
          };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#240611] via-[#460B20] to-[#6A1331] p-6 sm:p-10 text-white border border-gold/35 shadow-2xl relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl"
      />

      <div className="relative z-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-gold">
              <Building2 className="h-3.5 w-3.5" />
              {c.eyebrow}
            </span>
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl font-bold leading-tight">
              {c.heading}
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">{c.subheading}</p>
          </div>

          <div className="shrink-0 space-y-1.5 lg:text-right">
            <Link
              href="/giris?demo=1"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-primary-deep hover:bg-[#e4c67f] transition-colors shadow-lg"
            >
              <PlayCircle className="h-4 w-4 shrink-0" />
              {c.demoCta}
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
            <p className="text-[11px] text-white/65">{c.demoSub}</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-white/12 bg-white/7 p-5 space-y-2.5 backdrop-blur-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/18 text-gold border border-gold/30">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-white/75 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
