"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Landmark,
  Send,
} from "lucide-react";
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
import type { BankSettings } from "@/lib/bank-settings";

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
  const [activeTab, setActiveTab] = useState<"EFT" | "INVOICE">("EFT");
  const [bankInfo, setBankInfo] = useState<BankSettings | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [companyName, setCompanyName] = useState(defaultCompanyName);
  const [contactName, setContactName] = useState(defaultContactName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState("");
  const [employeeCount, setEmployeeCount] = useState("10-30");
  const [packageType, setPackageType] = useState<QuotePackageType>(defaultPackage);
  const [taxNumber, setTaxNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    fetch("/api/billing/bank-info")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.bankInfo) setBankInfo(d.bankInfo);
      })
      .catch(() => undefined);
  }, [open]);

  const c =
    locale === "tr"
      ? {
          title: "Kurumsal Teklif & Havale / EFT",
          desc: "Aşağıdaki banka bilgilerine doğrudan Havale/EFT yapabilir veya Proforma e-Fatura talebi oluşturabilirsiniz. Dekont sonrası paketiniz 10 dakikada aktif edilir.",
          tabEft: "Havale / EFT Bilgileri",
          tabInvoice: "Resmi e-Fatura & Teklif",
          bankCardTitle: "Kurumsal Banka Hesap Bilgileri",
          bankNotSet:
            "IBAN bilgileri proforma e-faturanız ile birlikte 1 iş saati içinde e-postanıza iletilecektir.",
          bankNameLbl: "Banka",
          holderLbl: "Alıcı Ünvanı",
          ibanTryLbl: "TL IBAN",
          ibanEurLbl: "EUR / USD IBAN",
          swiftLbl: "Şube / SWIFT",
          copiedToast: "Panoya kopyalandı.",
          afterTransferHint: "Ödemenizi yaptıysanız veya proforma istiyorsanız aşağıdaki formu gönderin:",
          companyLabel: "Şirket Ünvanı *",
          companyPh: "Örn: Anadolu Teknoloji A.Ş.",
          contactLabel: "Yetkili Ad Soyad *",
          contactPh: "Adınız Soyadınız",
          emailLabel: "İş E-postası *",
          emailPh: "ik@sirketiniz.com",
          phoneLabel: "Telefon / WhatsApp *",
          phonePh: "05XX XXX XX XX",
          sizeLabel: "Çalışan Sayısı",
          pkgLabel: "Seçilen Paket",
          taxLabel: "Vergi No / Vergi Dairesi (e-Fatura için)",
          taxPh: "Örn: 1234567890 · Kadıköy VD",
          notesLabel: "Ek Not / Dekont Bilgisi (Opsiyonel)",
          notesPh: "Etkinlik tarihiniz, havale dekont notu veya özel talebiniz...",
          submitEft: "Ödeme Bildirimi & Aktivasyon İste",
          submitInvoice: "Proforma e-Fatura & Teklif İste",
          successTitle: "Talebiniz Başarıyla Alındı!",
          successBody:
            "Ekibimiz talebinizi inceleyip Proforma e-Faturanızı ve paket aktivasyonunuzu en kısa sürede tamamlayacaktır.",
          closeBtn: "Kapat",
          errGeneric: "Talep gönderilemedi.",
          packages: [
            { value: "SINGLE_EVENT", label: "Tek Etkinlik / Yılbaşı — 2.490 TL + KDV" },
            { value: "STARTER_ANNUAL", label: "Başlangıç Yıllık (2 Ay Bedava) — 6.900 TL/yıl" },
            { value: "PRO_ANNUAL", label: "Profesyonel Yıllık (2 Ay Bedava) — 16.900 TL/yıl" },
            { value: "STARTER_MONTHLY", label: "Başlangıç Aylık — 690 TL/ay" },
            { value: "PRO_MONTHLY", label: "Profesyonel Aylık — 1.690 TL/ay" },
            { value: "ENTERPRISE", label: "Kurumsal (150+ Çalışan) — Özel Teklif" },
          ],
          trust3: "10 Dk Aktivasyon",
        }
      : locale === "de"
        ? {
            title: "Firmenangebot & Banküberweisung",
            desc: "Überweisen Sie direkt auf unser Firmenkonto oder fordern Sie eine offizielle Proforma-Rechnung an. Aktivierung in 10 Minuten.",
            tabEft: "Banküberweisung (IBAN)",
            tabInvoice: "Offizielle Rechnung / Angebot",
            bankCardTitle: "Bankverbindung",
            bankNotSet:
              "Unsere IBAN-Daten werden Ihnen zusammen mit der Proforma-Rechnung innerhalb 1 Geschäftsstunde zugesendet.",
            bankNameLbl: "Bank",
            holderLbl: "Kontoinhaber",
            ibanTryLbl: "TRY IBAN",
            ibanEurLbl: "EUR / USD IBAN",
            swiftLbl: "Filiale / SWIFT",
            copiedToast: "In die Zwischenablage kopiert.",
            afterTransferHint: "Bitte senden Sie das Formular für Rechnung & Freischaltung ab:",
            companyLabel: "Firmenname *",
            companyPh: "z. B. Acme GmbH",
            contactLabel: "Ansprechperson *",
            contactPh: "Vor- und Nachname",
            emailLabel: "Geschäftliche E-Mail *",
            emailPh: "hr@firma.de",
            phoneLabel: "Telefon *",
            phonePh: "+49 ...",
            sizeLabel: "Teamgröße",
            pkgLabel: "Gewähltes Paket",
            taxLabel: "USt-IdNr. (Für Firmenrechnung)",
            taxPh: "z. B. DE123456789",
            notesLabel: "Notiz / Überweisungsreferenz (Optional)",
            notesPh: "Event-Datum oder besondere Wünsche...",
            submitEft: "Überweisung melden & aktivieren",
            submitInvoice: "Proforma-Rechnung anfordern",
            successTitle: "Anfrage erfolgreich gesendet!",
            successBody:
              "Unser Team sendet Ihnen in Kürze Ihre Rechnung und aktiviert Ihren Workspace.",
            closeBtn: "Schließen",
            errGeneric: "Anfrage konnte nicht gesendet werden.",
            packages: [
              { value: "SINGLE_EVENT", label: "Einzel-Event-Pass — 69 € (Einmalig)" },
              { value: "STARTER_ANNUAL", label: "Starter Jährlich — 150 € / Jahr" },
              { value: "PRO_ANNUAL", label: "Professional Jährlich — 390 € / Jahr" },
              { value: "STARTER_MONTHLY", label: "Starter Monatlich — 15 € / Monat" },
              { value: "PRO_MONTHLY", label: "Professional Monatlich — 39 € / Monat" },
              { value: "ENTERPRISE", label: "Enterprise (150+ Pers.) — Individuell" },
            ],
            trust3: "10-Min. Aktivierung",
          }
        : {
            title: "Corporate Quote & Bank Transfer",
            desc: "Transfer directly using our corporate bank details or request an official proforma invoice. Activated within 10 minutes of confirmation.",
            tabEft: "Bank Transfer / EFT",
            tabInvoice: "Official e-Invoice & Quote",
            bankCardTitle: "Corporate Bank Details",
            bankNotSet:
              "Bank transfer details will be emailed along with your proforma invoice within 1 business hour.",
            bankNameLbl: "Bank",
            holderLbl: "Account Holder",
            ibanTryLbl: "TRY IBAN",
            ibanEurLbl: "EUR / USD IBAN",
            swiftLbl: "Branch / SWIFT",
            copiedToast: "Copied to clipboard.",
            afterTransferHint: "Submit your details below for invoicing & instant activation:",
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
            taxLabel: "Tax ID / VAT Number (For e-Invoice)",
            taxPh: "For corporate invoicing",
            notesLabel: "Notes / Transfer Reference (Optional)",
            notesPh: "Event date, transfer reference, or custom requirements...",
            submitEft: "Confirm Transfer & Request Activation",
            submitInvoice: "Request Proforma Invoice & Quote",
            successTitle: "Request Received!",
            successBody:
              "Our corporate team will send your proforma invoice and activate your workspace shortly.",
            closeBtn: "Close",
            errGeneric: "Could not submit request.",
            packages: [
              { value: "SINGLE_EVENT", label: "Single Event Pass — $69 one-time" },
              { value: "STARTER_ANNUAL", label: "Starter Annual (2 Mo. Free) — $150/yr" },
              { value: "PRO_ANNUAL", label: "Professional Annual (2 Mo. Free) — $390/yr" },
              { value: "STARTER_MONTHLY", label: "Starter Monthly — $15/mo" },
              { value: "PRO_MONTHLY", label: "Professional Monthly — $39/mo" },
              { value: "ENTERPRISE", label: "Enterprise (150+ Seats) — Custom Quote" },
            ],
            trust3: "10-Min Activation",
          };

  const hasBankDetails = Boolean(
    bankInfo && (bankInfo.ibanTry || bankInfo.ibanEur || bankInfo.bankName)
  );

  function copyValue(key: string, val: string) {
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    toast.success(c.copiedToast);
    setTimeout(() => setCopiedKey(null), 1800);
  }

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
          paymentMethod: activeTab === "EFT" ? "EFT_TRANSFER" : "PROFORMA_INVOICE",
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
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto p-5 sm:p-6">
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
          <div className="space-y-4">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <DialogTitle className="flex items-center gap-2 text-lg">
                  <Landmark className="h-5 w-5 text-primary shrink-0" />
                  {c.title}
                </DialogTitle>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-success-soft text-success px-2.5 py-1 text-[11px] font-semibold shrink-0">
                  <Building2 className="h-3 w-3" /> {c.trust3}
                </span>
              </div>
              <DialogDescription className="text-xs leading-relaxed">
                {c.desc}
              </DialogDescription>
            </DialogHeader>

            {/* Interactive Mode Switcher: Bank Transfer (IBAN) vs Official e-Invoice */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-background p-1">
              <button
                type="button"
                onClick={() => setActiveTab("EFT")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === "EFT"
                    ? "bg-primary text-white shadow-xs"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <Landmark className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{c.tabEft}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("INVOICE")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === "INVOICE"
                    ? "bg-primary text-white shadow-xs"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <FileText className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{c.tabInvoice}</span>
              </button>
            </div>

            {/* Live Admin-Editable Bank / IBAN Card when EFT tab is active */}
            {activeTab === "EFT" && (
              <div className="rounded-2xl border border-gold/55 bg-gold-soft/55 p-4 space-y-2.5">
                <p className="text-xs font-bold text-primary-deep flex items-center gap-1.5">
                  <Landmark className="h-3.5 w-3.5 text-gold-dark" />
                  {c.bankCardTitle}
                </p>

                {hasBankDetails && bankInfo ? (
                  <div className="space-y-2 text-xs">
                    {bankInfo.bankName && (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-surface/90 border border-border/80 px-3 py-2">
                        <span className="text-muted">{c.bankNameLbl}</span>
                        <strong className="text-foreground text-right">{bankInfo.bankName}</strong>
                      </div>
                    )}
                    {bankInfo.accountHolder && (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-surface/90 border border-border/80 px-3 py-2">
                        <span className="text-muted">{c.holderLbl}</span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <strong className="text-foreground truncate">{bankInfo.accountHolder}</strong>
                          <button
                            type="button"
                            onClick={() => copyValue("holder", bankInfo.accountHolder)}
                            className="text-primary hover:opacity-75 cursor-pointer shrink-0"
                            aria-label="Copy"
                          >
                            {copiedKey === "holder" ? (
                              <Check className="h-3.5 w-3.5 text-success" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                    {bankInfo.ibanTry && (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-surface/90 border border-border/80 px-3 py-2">
                        <span className="text-muted shrink-0">{c.ibanTryLbl}</span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <code className="font-mono text-[11px] font-bold text-primary-deep truncate">
                            {bankInfo.ibanTry}
                          </code>
                          <button
                            type="button"
                            onClick={() => copyValue("ibanTry", bankInfo.ibanTry)}
                            className="inline-flex items-center rounded-md bg-primary/10 p-1 text-primary hover:bg-primary/20 cursor-pointer shrink-0"
                            aria-label="Copy IBAN"
                          >
                            {copiedKey === "ibanTry" ? (
                              <Check className="h-3.5 w-3.5 text-success" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                    {bankInfo.ibanEur && (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-surface/90 border border-border/80 px-3 py-2">
                        <span className="text-muted shrink-0">{c.ibanEurLbl}</span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <code className="font-mono text-[11px] font-bold text-primary-deep truncate">
                            {bankInfo.ibanEur}
                          </code>
                          <button
                            type="button"
                            onClick={() => copyValue("ibanEur", bankInfo.ibanEur)}
                            className="inline-flex items-center rounded-md bg-primary/10 p-1 text-primary hover:bg-primary/20 cursor-pointer shrink-0"
                            aria-label="Copy EUR IBAN"
                          >
                            {copiedKey === "ibanEur" ? (
                              <Check className="h-3.5 w-3.5 text-success" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                    {bankInfo.branchOrSwift && (
                      <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-muted">
                        <span>{c.swiftLbl}:</span>
                        <span className="font-medium text-foreground">{bankInfo.branchOrSwift}</span>
                      </div>
                    )}
                    {bankInfo.note && (
                      <p className="text-[11px] text-primary-deep/80 pt-0.5 leading-relaxed">
                        💡 {bankInfo.note}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-primary-deep/80 leading-relaxed">{c.bankNotSet}</p>
                )}
              </div>
            )}

            <p className="text-[11px] font-medium text-muted">{c.afterTransferHint}</p>

            <form onSubmit={handleSubmit} className="space-y-3">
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

              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-8 space-y-1">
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
                <div className="sm:col-span-4 space-y-1">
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
                  required={activeTab === "INVOICE"}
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
                  className="min-h-[60px]"
                />
              </div>

              <Button type="submit" loading={submitting} size="lg" className="w-full h-11">
                <Send className="h-4 w-4" />
                {activeTab === "EFT" ? c.submitEft : c.submitInvoice}
              </Button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
