"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  Ban,
  Check,
  Copy,
  Gift,
  Mail,
  MessageCircle,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/components/i18n/I18nProvider";

interface ParticipantRow {
  name: string;
  hint: string;
}

const PRESETS_BY_LOCALE = {
  tr: [
    { label: "🎄 Aile Yılbaşı", title: "Aile Yılbaşı Çekilişi", budget: "300 - 750 TL" },
    { label: "👯 Arkadaş Grubu", title: "Arkadaş Grubu Sürprizi", budget: "250 - 500 TL" },
    { label: "🎓 Sınıf / Mezuniyet", title: "Sınıf Hediye Çekilişi", budget: "150 - 350 TL" },
    { label: "💼 Ofis Ekibi", title: "Ofis Yılbaşı Çekilişi", budget: "500 - 1.000 TL" },
  ],
  en: [
    { label: "🎄 Family Holiday", title: "Family Secret Santa", budget: "$25 - $50" },
    { label: "👯 Friends Group", title: "Friends Gift Exchange", budget: "$20 - $40" },
    { label: "🎓 Class / Club", title: "Class Gift Exchange", budget: "$15 - $30" },
    { label: "💼 Office Team", title: "Office Secret Santa", budget: "$30 - $60" },
  ],
  de: [
    { label: "🎄 Familien-Wichteln", title: "Familien-Wichteln", budget: "20 - 50 €" },
    { label: "👯 Freundeskreis", title: "Freunde-Wichteln", budget: "15 - 35 €" },
    { label: "🎓 Klasse / Verein", title: "Klassen-Wichteln", budget: "10 - 25 €" },
    { label: "💼 Büroteam", title: "Büro-Wichteln", budget: "25 - 50 €" },
  ],
} as const;

export function QuickDrawClient() {
  const { locale } = useI18n();
  const presets = PRESETS_BY_LOCALE[locale] ?? PRESETS_BY_LOCALE.en;

  const ui =
    locale === "tr"
      ? {
          defaultTitle: "Aile & Arkadaş Hediye Çekilişi",
          defaultBudget: "250 - 750 TL",
          errDiffPeople: "Lütfen birbirinden farklı iki kişi seçin.",
          infoRuleExists: "Bu kısıt zaten ekli.",
          errMin3: "En az 3 katılımcı ismi girin.",
          errCreate: "Çekiliş oluşturulamadı.",
          okCreated: "Gizli çekiliş tamamlandı! Herkese kendi bağlantısını gönderin.",
          copiedToast: "Kişisel bağlantı kopyalandı.",
          shareMsg: (name: string, t: string, full: string) =>
            `Merhaba ${name}! 🎁 "${t}" gizli hediye çekilişinde kime hediye alacağını görmek için kişisel zarf bağlantın: ${full}`,
          mailSubject: (t: string) => `🎁 ${t} — Kişisel Zarfın Hazır!`,
          readyTitle: "Gizli Çekiliş Hazır!",
          readyDesc:
            "Herkese yalnızca kendi adına ait bağlantıyı gönderin. Eşleşmeler gizlidir ve 30 gün boyunca geçerlidir.",
          newDraw: "Yeni Çekiliş",
          copied: "Kopyalandı",
          copy: "Kopyala",
          email: "E-posta",
          corpBannerTitle:
            "Şirketiniz için hediye tercihleri ve anonim mesajlaşma da ister misiniz?",
          corpBannerDesc:
            "Ücretsiz Surprillo şirket hesabı açın; her yıl tekrarlamayan akıllı çekiliş ve tam İK paneli kullanın.",
          corpBannerCta: "Şirket Hesabı Aç",
          cardTitle: "Ücretsiz Online Hediye Çekilişi",
          cardDesc:
            "Hesap açmadan 3–50 kişi arasında kriptografik gizli kura çekin ve herkese özel zarf bağlantısı oluşturun.",
          drawNameLabel: "Çekiliş Adı",
          budgetLabel: "Bütçe Notu (İsteğe bağlı)",
          budgetPlaceholder: "Örn: 250 - 750 TL",
          participantsLabel: "Katılımcılar (En az 3 kişi)",
          hideHints: "Hediye İpuçlarını Gizle",
          addHints: "+ Hediye İpucu / Beden Notu Ekle",
          participantPlaceholder: (n: number) => `${n}. Katılımcı Adı`,
          hintPlaceholder: "İpucu (ör. Kahve sever, M beden, kitap)",
          removeParticipant: "Katılımcıyı sil",
          addParticipant: "Katılımcı Ekle",
          exclTitle: "Birbirini Çekmesin (Eş / Kardeş Kısıtı — İsteğe Bağlı)",
          exclDesc:
            "Aynı evdeki eşlerin, kardeşlerin veya yakın ikililerin birbirine çıkmasını engelleyin.",
          person1: "1. Kişi seçin...",
          person2: "2. Kişi seçin...",
          addRule: "Ekle",
          removeRule: "Kısıtı kaldır",
          submitBtn: "Gizli Çekilişi Oluştur",
        }
      : locale === "de"
        ? {
            defaultTitle: "Familien- & Freunde-Wichteln",
            defaultBudget: "20 - 50 €",
            errDiffPeople: "Bitte wählen Sie zwei verschiedene Personen.",
            infoRuleExists: "Diese Ausschlussregel ist bereits vorhanden.",
            errMin3: "Bitte geben Sie mindestens 3 Teilnehmende ein.",
            errCreate: "Auslosung konnte nicht erstellt werden.",
            okCreated: "Geheime Auslosung fertig! Senden Sie jeder Person ihren Link.",
            copiedToast: "Persönlicher Link kopiert.",
            shareMsg: (name: string, t: string, full: string) =>
              `Hallo ${name}! 🎁 Hier ist dein persönlicher Wichtel-Umschlag für "${t}": ${full}`,
            mailSubject: (t: string) => `🎁 ${t} — Dein geheimer Umschlag ist bereit!`,
            readyTitle: "Geheime Auslosung ist bereit!",
            readyDesc:
              "Senden Sie jeder Person nur ihren eigenen Link. Die Zuordnungen bleiben geheim und sind 30 Tage gültig.",
            newDraw: "Neue Auslosung",
            copied: "Kopiert",
            copy: "Kopieren",
            email: "E-Mail",
            corpBannerTitle:
              "Möchten Sie Wunschlisten & anonymen Chat für Ihr Unternehmen?",
            corpBannerDesc:
              "Erstellen Sie ein kostenloses Surprillo-Firmenkonto mit smartem Wichteln und HR-Dashboard.",
            corpBannerCta: "Firmenkonto erstellen",
            cardTitle: "Kostenloses Online-Wichteln",
            cardDesc:
              "Ziehen Sie ohne Konto für 3–50 Personen ein kryptografisch geheimes Los mit persönlichen Umschlag-Links.",
            drawNameLabel: "Name der Auslosung",
            budgetLabel: "Budget-Hinweis (Optional)",
            budgetPlaceholder: "z. B. 20 - 50 €",
            participantsLabel: "Teilnehmende (Mind. 3 Personen)",
            hideHints: "Geschenktipps ausblenden",
            addHints: "+ Geschenktipp / Größenhinweis",
            participantPlaceholder: (n: number) => `${n}. Name`,
            hintPlaceholder: "Tipp (z. B. Kaffeeliebhaber, Größe M, Bücher)",
            removeParticipant: "Teilnehmende entfernen",
            addParticipant: "Person hinzufügen",
            exclTitle: "Ausschlussregeln (Paare / Geschwister — Optional)",
            exclDesc:
              "Verhindern Sie, dass Partner oder Geschwister sich gegenseitig ziehen.",
            person1: "1. Person wählen...",
            person2: "2. Person wählen...",
            addRule: "Hinzufügen",
            removeRule: "Regel entfernen",
            submitBtn: "Geheime Auslosung starten",
          }
        : {
            defaultTitle: "Family & Friends Secret Santa",
            defaultBudget: "$25 - $50",
            errDiffPeople: "Please select two different people.",
            infoRuleExists: "This exclusion rule is already added.",
            errMin3: "Please enter at least 3 participants.",
            errCreate: "Could not create draw.",
            okCreated: "Secret draw complete! Send each person their personal link.",
            copiedToast: "Personal link copied.",
            shareMsg: (name: string, t: string, full: string) =>
              `Hi ${name}! 🎁 Here is your secret envelope link for "${t}": ${full}`,
            mailSubject: (t: string) => `🎁 ${t} — Your Mystery Envelope is Ready!`,
            readyTitle: "Your Secret Draw is Ready!",
            readyDesc:
              "Send each person only their own personal link. Matches remain secret and valid for 30 days.",
            newDraw: "New Draw",
            copied: "Copied",
            copy: "Copy",
            email: "Email",
            corpBannerTitle:
              "Want wishlists, exclusions & anonymous chat for your company?",
            corpBannerDesc:
              "Create a free Surprillo company account with non-repeating annual draws and a full HR dashboard.",
            corpBannerCta: "Create Company Account",
            cardTitle: "Free Online Secret Santa",
            cardDesc:
              "Run a cryptographically secret draw for 3–50 people with no sign-up and generate personal envelope links.",
            drawNameLabel: "Draw Name",
            budgetLabel: "Budget Note (Optional)",
            budgetPlaceholder: "e.g. $25 - $50",
            participantsLabel: "Participants (At least 3 people)",
            hideHints: "Hide Gift Hints",
            addHints: "+ Add Gift Hints / Size Notes",
            participantPlaceholder: (n: number) => `Participant ${n} Name`,
            hintPlaceholder: "Hint (e.g. Coffee lover, Size M, books)",
            removeParticipant: "Remove participant",
            addParticipant: "Add Participant",
            exclTitle: "Who Shouldn't Draw Each Other (Couples / Siblings — Optional)",
            exclDesc:
              "Prevent spouses, siblings, or close pairs from drawing each other.",
            person1: "Select 1st person...",
            person2: "Select 2nd person...",
            addRule: "Add",
            removeRule: "Remove rule",
            submitBtn: "Create Secret Draw",
          };

  const [title, setTitle] = useState(ui.defaultTitle);
  const [budgetText, setBudgetText] = useState(ui.defaultBudget);
  const [rows, setRows] = useState<ParticipantRow[]>([
    { name: "", hint: "" },
    { name: "", hint: "" },
    { name: "", hint: "" },
  ]);
  const [showHints, setShowHints] = useState(false);
  const [mutualPairs, setMutualPairs] = useState<Array<{ a: string; b: string }>>([]);
  const [exclA, setExclA] = useState("");
  const [exclB, setExclB] = useState("");
  const [loading, setLoading] = useState(false);
  const [links, setLinks] = useState<Array<{ name: string; url: string }> | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    const defaults = [
      "Aile & Arkadaş Hediye Çekilişi",
      "Familien- & Freunde-Wichteln",
      "Family & Friends Secret Santa",
    ];
    if (defaults.includes(title)) {
      setTitle(ui.defaultTitle);
    }
    const defaultBudgets = ["250 - 750 TL", "20 - 50 €", "$25 - $50"];
    if (defaultBudgets.includes(budgetText)) {
      setBudgetText(ui.defaultBudget);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const filledNames = rows.map((r) => r.name.trim()).filter(Boolean);

  function updateRow(idx: number, field: "name" | "hint", val: string) {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
  }

  function addRow() {
    if (rows.length >= 50) return;
    setRows((prev) => [...prev, { name: "", hint: "" }]);
  }

  function removeRow(idx: number) {
    if (rows.length <= 3) return;
    const removedName = rows[idx]?.name.trim();
    setRows((prev) => prev.filter((_, i) => i !== idx));
    if (removedName) {
      setMutualPairs((prev) =>
        prev.filter((p) => p.a !== removedName && p.b !== removedName)
      );
    }
  }

  function addExclusionPair() {
    if (!exclA || !exclB || exclA === exclB) {
      toast.error(ui.errDiffPeople);
      return;
    }
    const exists = mutualPairs.some(
      (p) => (p.a === exclA && p.b === exclB) || (p.a === exclB && p.b === exclA)
    );
    if (exists) {
      toast.info(ui.infoRuleExists);
      return;
    }
    setMutualPairs((prev) => [...prev, { a: exclA, b: exclB }]);
    setExclA("");
    setExclB("");
  }

  function removeExclusionPair(idx: number) {
    setMutualPairs((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanedRows = rows
      .map((r) => ({ name: r.name.trim(), hint: r.hint.trim() }))
      .filter((r) => r.name.length > 0);
    if (cleanedRows.length < 3) {
      toast.error(ui.errMin3);
      return;
    }

    const cleanedNames = cleanedRows.map((r) => r.name);
    const hints: Record<string, string> = {};
    for (const r of cleanedRows) {
      if (r.hint) hints[r.name] = r.hint;
    }

    const exclusions = mutualPairs.flatMap((p) => [
      { giver: p.a, receiver: p.b },
      { giver: p.b, receiver: p.a },
    ]);

    setLoading(true);
    try {
      const res = await fetch("/api/quick-draw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          budgetText,
          names: cleanedNames,
          exclusions,
          hints,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || ui.errCreate);
        return;
      }
      setLinks(json.links);
      toast.success(ui.okCreated);
    } finally {
      setLoading(false);
    }
  }

  function getFullUrl(url: string) {
    return typeof window !== "undefined" ? `${window.location.origin}${url}` : url;
  }

  function copyLink(url: string, idx: number) {
    const full = getFullUrl(url);
    navigator.clipboard?.writeText(full);
    setCopiedIdx(idx);
    toast.success(ui.copiedToast);
    setTimeout(() => setCopiedIdx(null), 2000);
  }

  if (links) {
    return (
      <Card className="border-gold/50">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="font-[family-name:var(--font-display)] text-2xl text-primary-deep">
                {ui.readyTitle}
              </CardTitle>
              <CardDescription>{ui.readyDesc}</CardDescription>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setLinks(null);
                setCopiedIdx(null);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {ui.newDraw}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="divide-y divide-border rounded-2xl border border-border bg-background/60 px-4">
            {links.map((item, idx) => {
              const msg = encodeURIComponent(
                ui.shareMsg(item.name, title, getFullUrl(item.url))
              );
              const subject = encodeURIComponent(ui.mailSubject(title));
              return (
                <div
                  key={item.url}
                  className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
                >
                  <span className="text-sm font-semibold text-foreground">{item.name}</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyLink(item.url, idx)}
                    >
                      {copiedIdx === idx ? (
                        <Check className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedIdx === idx ? ui.copied : ui.copy}
                    </Button>
                    <a
                      href={`https://wa.me/?text=${msg}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-success/30 bg-success-soft px-3 text-xs font-semibold text-success hover:bg-success hover:text-white transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                    <a
                      href={`mailto:?subject=${subject}&body=${msg}`}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5 text-primary" />
                      {ui.email}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-primary-deep text-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-gold">{ui.corpBannerTitle}</p>
              <p className="text-xs text-white/80">{ui.corpBannerDesc}</p>
            </div>
            <Link
              href="/kayit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2.5 text-xs font-bold text-primary-deep hover:bg-[#e5c983] shrink-0"
            >
              {ui.corpBannerCta}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-gold-dark" />
          {ui.cardTitle}
        </CardTitle>
        <CardDescription>{ui.cardDesc}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Quick Occasion Presets */}
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setTitle(p.title);
                  setBudgetText(p.budget);
                }}
                className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground/85 hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                {ui.drawNameLabel}
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={80}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                {ui.budgetLabel}
              </label>
              <Input
                value={budgetText}
                onChange={(e) => setBudgetText(e.target.value)}
                maxLength={40}
                placeholder={ui.budgetPlaceholder}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-foreground">
                {ui.participantsLabel}
              </label>
              <button
                type="button"
                onClick={() => setShowHints((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-gold-soft/70 px-3 py-1 text-[11px] font-semibold text-primary-deep hover:bg-gold-soft transition-colors cursor-pointer"
              >
                <Gift className="h-3 w-3 text-primary" />
                {showHints ? ui.hideHints : ui.addHints}
              </button>
            </div>
            <div className="space-y-2">
              {rows.map((row, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                >
                  <div className="flex items-center gap-2 flex-1">
                    <Input
                      required
                      value={row.name}
                      onChange={(e) => updateRow(idx, "name", e.target.value)}
                      placeholder={ui.participantPlaceholder(idx + 1)}
                    />
                    {rows.length > 3 && !showHints && (
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => removeRow(idx)}
                        aria-label={ui.removeParticipant}
                      >
                        <Trash2 className="h-4 w-4 text-error" />
                      </Button>
                    )}
                  </div>
                  {showHints && (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        value={row.hint}
                        onChange={(e) => updateRow(idx, "hint", e.target.value)}
                        maxLength={180}
                        placeholder={ui.hintPlaceholder}
                      />
                      {rows.length > 3 && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => removeRow(idx)}
                          aria-label={ui.removeParticipant}
                        >
                          <Trash2 className="h-4 w-4 text-error" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <Button type="button" size="sm" variant="outline" onClick={addRow}>
              <Plus className="h-3.5 w-3.5" />
              {ui.addParticipant} ({rows.length}/50)
            </Button>
          </div>

          {filledNames.length >= 4 && (
            <div className="rounded-2xl border border-border bg-background/70 p-4 space-y-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Ban className="h-3.5 w-3.5 text-primary" />
                  {ui.exclTitle}
                </p>
                <p className="text-[11px] text-muted">{ui.exclDesc}</p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <select
                  value={exclA}
                  onChange={(e) => setExclA(e.target.value)}
                  aria-label={ui.person1}
                  className="h-10 flex-1 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  <option value="">{ui.person1}</option>
                  {filledNames.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <span className="text-center text-xs font-bold text-muted">↔</span>
                <select
                  value={exclB}
                  onChange={(e) => setExclB(e.target.value)}
                  aria-label={ui.person2}
                  className="h-10 flex-1 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  <option value="">{ui.person2}</option>
                  {filledNames
                    .filter((n) => n !== exclA)
                    .map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                </select>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addExclusionPair}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {ui.addRule}
                </Button>
              </div>

              {mutualPairs.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {mutualPairs.map((pair, idx) => (
                    <span
                      key={`${pair.a}-${pair.b}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary-deep"
                    >
                      {pair.a} ↔ {pair.b}
                      <button
                        type="button"
                        onClick={() => removeExclusionPair(idx)}
                        aria-label={ui.removeRule}
                        className="rounded-full p-0.5 hover:bg-primary/15 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <Button type="submit" size="lg" loading={loading} className="w-full">
            <Shuffle className="h-4 w-4" />
            {ui.submitBtn}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
