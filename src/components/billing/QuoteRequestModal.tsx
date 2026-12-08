"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Building2, CheckCircle2, FileText, Landmark, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useI18n } from "@/components/i18n/I18nProvider";

export type QuotePackageType =
  | "SINGLE_EVENT"
  | "STARTER_MONTHLY"
  | "STARTER_ANNUAL"
  | "PRO_MONTHLY"
  | "PRO_ANNUAL"
  | "ENTERPRISE";

interface QuoteRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultPackage?: QuotePackageType;
  defaultCompanyName?: string;
  defaultContactName?: string;
  defaultEmail?: string;
}

export function QuoteRequestModal({
  open,
  onOpenChange,
  defaultPackage = "SINGLE_EVENT",
  defaultCompanyName = "",
  defaultContactName = "",
  defaultEmail = "",
}: QuoteRequestModalProps) {
  const { locale } = useI18n();
  const [companyName, setCompanyName] = useState(defaultCompanyName);
  const [contactName, setContactName] = useState(defaultContactName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState("");
  const [employeeCount, setEmployeeCount] = useState("25-100");
  const [packageType, setPackageType] = useState<QuotePackageType>(defaultPackage);
  const [taxNumber, setTaxNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const c =
    locale === "tr"
      ? {
          title: "Kurumsal Teklif & Havale/EFT Talebi",
          desc: "Proforma e-Fatura ve kurumsal IBAN bilgileri 1 iş saati içinde e-postanıza gönderilir. Dekont sonrası paketiniz 10 dakikada aktif edilir.",
          companyLabel: "Şirket Ünvanı *",
          companyPh: "Örn: Anadolu Teknoloji A.Ş.",
          contactLabel: "Yetkili Ad Soyad *",
          contactPh: "Adınız Soyadınız",
          emailLabel: "İş E-postası *",
          emailPh: "ik@sirketiniz.com",
          phoneLabel: "Telefon / WhatsApp *",
          phonePh: "05XX XXX XX XX",
          sizeLabel: "Çalışan Sayısı",
          pkgLabel: "İlgilendiğiniz Paket",
          taxLabel: "Vergi No / Vergi Dairesi (e-Fatura için opsiyonel)",
          taxPh: "Örn: 1234567890 · Kadıköy VD",
          notesLabel: "Ek Not (Opsiyonel)",
          notesPh: "Etkinlik tarihiniz veya özel talebiniz...",
          submit: "Teklif & Havale Bilgisi İste",
          successTitle: "Talebiniz Başarıyla Alındı!",
          successBody:
            "Kurumsal satış ekibimiz Proforma e-Fatura ve Havale/EFT bilgilerini en kısa sürede e-posta adresinize iletecektir.",
          closeBtn: "Kapat",
          errGeneric: "Talep gönderilemedi.",
          packages: [
            { value: "SINGLE_EVENT", label: "Tek Etkinlik / Yılbaşı Paketi — 2.490 TL + KDV (Tek Seferlik)" },
            { value: "STARTER_ANNUAL", label: "Başlangıç Yıllık (2 Ay Bedava) — 6.900 TL / yıl + KDV" },
            { value: "PRO_ANNUAL", label: "Profesyonel Yıllık (2 Ay Bedava) — 16.900 TL / yıl + KDV" },
            { value: "STARTER_MONTHLY", label: "Başlangıç Aylık — 690 TL / ay + KDV" },
            { value: "PRO_MONTHLY", label: "Profesyonel Aylık — 1.690 TL / ay + KDV" },
            { value: "ENTERPRISE", label: "Kurumsal (150+ Çalışan) — Özel Teklif" },
          ],
          trust1: "Resmi e-Fatura",
          trust2: "Havale / EFT ile Ödeme",
          trust3: "10 Dk Aktivasyon",
        }
      : locale === "de"
        ? {
            title: "Firmenangebot & Rechnungsanfrage",
            desc: "Erhalten Sie innerhalb einer Geschäftsstunde eine Proforma-Rechnung per E-Mail. Aktivierung innerhalb von 10 Minuten nach Überweisung.",
            companyLabel: "Firmenname *",
            companyPh: "z. B. Acme GmbH",
            contactLabel: "Ansprechperson *",
            contactPh: "Vor- und Nachname",
            emailLabel: "Geschäftliche E-Mail *",
            emailPh: "hr@firma.de",
            phoneLabel: "Telefon *",
            phonePh: "+49 ...",
            sizeLabel: "Teamgröße",
            pkgLabel: "Gewünschtes Paket",
            taxLabel: "USt-IdNr. (Optional)",
            taxPh: "z. B. DE123456789",
            notesLabel: "Notiz (Optional)",
            notesPh: "Event-Datum oder besondere Wünsche...",
            submit: "Angebot & Rechnung anfordern",
            successTitle: "Anfrage erfolgreich gesendet!",
            successBody:
              "Unser Vertriebsteam sendet Ihnen in Kürze Ihr Angebot und die Rechnungsinformationen per E-Mail.",
            closeBtn: "Schließen",
            errGeneric: "Anfrage konnte nicht gesendet werden.",
            packages: [
              { value: "SINGLE_EVENT", label: "Einzel-Event-Pass — 69 € (Einmalig, bis 200 Pers.)" },
              { value: "STARTER_ANNUAL", label: "Starter Jährlich (2 Mon. gratis) — 150 € / Jahr" },
              { value: "PRO_ANNUAL", label: "Professional Jährlich (2 Mon. gratis) — 390 € / Jahr" },
              { value: "STARTER_MONTHLY", label: "Starter Monatlich — 15 € / Monat" },
              { value: "PRO_MONTHLY", label: "Professional Monatlich — 39 € / Monat" },
              { value: "ENTERPRISE", label: "Enterprise (150+ Pers.) — Individuelles Angebot" },
            ],
            trust1: "Offizielle Rechnung",
            trust2: "Banküberweisung",
            trust3: "Schnelle Aktivierung",
          }
        : {
            title: "Corporate Quote & Invoice Request",
            desc: "Receive a proforma invoice and bank transfer details within 1 business hour. Your workspace is activated in 10 minutes upon confirmation.",
            companyLabel: "Company Name *",
            companyPh: "e.g. Acme Corp",
            contactLabel: "Full Name *",
            contactPh: "Your full name",
            emailLabel: "Work Email *",
            emailPh: "hr@company.com",
            phoneLabel: "Phone / WhatsApp *",
            phonePh: "+1 / +90 ...",
            sizeLabel: "Team Size",
            pkgLabel: "Selected Package",
            taxLabel: "Tax ID / VAT Number (Optional)",
            taxPh: "For corporate invoicing",
            notesLabel: "Additional Notes (Optional)",
            notesPh: "Target event date or custom requirements...",
            submit: "Request Invoice & Quote",
            successTitle: "Request Received!",
            successBody:
              "Our corporate team will send your proforma invoice and bank transfer details to your email shortly.",
            closeBtn: "Close",
            errGeneric: "Could not submit request.",
            packages: [
              { value: "SINGLE_EVENT", label: "Single Event Pass — $69 one-time (up to 200 employees)" },
              { value: "STARTER_ANNUAL", label: "Starter Annual (2 Months Free) — $150 / year" },
              { value: "PRO_ANNUAL", label: "Professional Annual (2 Months Free) — $390 / year" },
              { value: "STARTER_MONTHLY", label: "Starter Monthly — $15 / month" },
              { value: "PRO_MONTHLY", label: "Professional Monthly — $39 / month" },
              { value: "ENTERPRISE", label: "Enterprise (150+ Employees) — Custom Quote" },
            ],
            trust1: "Official e-Invoice",
            trust2: "Bank Transfer / EFT",
            trust3: "10-Min Activation",
          };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/billing/quote-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          contactName,
          email,
          phone,
          employeeCount,
          packageType,
          paymentMethod: "EFT_INVOICE",
          taxNumber,
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || c.errGeneric);
        return;
      }
      setSubmitted(true);
      toast.success(c.successTitle);
    } finally {
      setSubmitting(false);
    }
  }

  function handleOpenChange(next: boolean) {
    if (!next) {
      setSubmitted(false);
    } else {
      setPackageType(defaultPackage);
    }
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <DialogHeader>
              <DialogTitle className="text-center">{c.successTitle}</DialogTitle>
              <DialogDescription className="text-center">{c.successBody}</DialogDescription>
            </DialogHeader>
            <Button onClick={() => handleOpenChange(false)} className="w-full sm:w-auto">
              {c.closeBtn}
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Landmark className="h-5 w-5 text-primary" />
                {c.title}
              </DialogTitle>
              <DialogDescription>{c.desc}</DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-primary-deep">
              <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-1 border border-gold/40">
                <FileText className="h-3 w-3" /> {c.trust1}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-1 border border-gold/40">
                <Landmark className="h-3 w-3" /> {c.trust2}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft text-success px-2.5 py-1">
                <Building2 className="h-3 w-3" /> {c.trust3}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 pt-1">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-foreground">{c.companyLabel}</label>
                  <Input
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={c.companyPh}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-foreground">{c.contactLabel}</label>
                  <Input
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder={c.contactPh}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-foreground">{c.emailLabel}</label>
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={c.emailPh}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-foreground">{c.phoneLabel}</label>
                  <Input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={c.phonePh}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-xs font-semibold text-foreground">{c.pkgLabel}</label>
                  <Select
                    value={packageType}
                    onChange={(e) => setPackageType(e.target.value as QuotePackageType)}
                  >
                    {c.packages.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-foreground">{c.sizeLabel}</label>
                  <Select
                    value={employeeCount}
                    onChange={(e) => setEmployeeCount(e.target.value)}
                  >
                    <option value="10-30">10 – 30</option>
                    <option value="31-100">31 – 100</option>
                    <option value="101-250">101 – 250</option>
                    <option value="251-500">251 – 500</option>
                    <option value="500+">500+</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-foreground">{c.taxLabel}</label>
                <Input
                  value={taxNumber}
                  onChange={(e) => setTaxNumber(e.target.value)}
                  placeholder={c.taxPh}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-foreground">{c.notesLabel}</label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={c.notesPh}
                  className="min-h-[64px]"
                />
              </div>

              <Button type="submit" loading={submitting} size="lg" className="w-full">
                <Send className="h-4 w-4" />
                {c.submit}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
