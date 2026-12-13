"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Gift,
  Heart,
  Mail,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/components/i18n/I18nProvider";
import { CELEBRATE_OCCASIONS } from "@/lib/celebrate-public";

export function CreateCelebrateBoardClient() {
  const { locale } = useI18n();
  const [occasion, setOccasion] = useState<string>("birthday");
  const [recipientName, setRecipientName] = useState("");
  const [title, setTitle] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [initialMessage, setInitialMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<{
    slug: string;
    signUrl: string;
    envelopeUrl: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<"sign" | "envelope" | null>(null);

  const ui =
    locale === "tr"
      ? {
          copiedToast: "Bağlantı kopyalandı!",
          errFields: "Lütfen kutlanan kişi ve kendi adınızı yazın.",
          errCreate: "Tebrik panosu oluşturulamadı.",
          okCreated: "Mühürlü tebrik panon hazır! Şimdi sevdiklerinle paylaş.",
          fallbackTitle: (name: string) => `${name} İçin Tebrik Panosu`,
          signWa: (name: string, url: string) =>
            `🎉 ${name} için sürpriz bir dijital tebrik zarfı hazırlıyoruz! Sen de birkaç saniyede tebrik notunu bırak (hesap gerekmez): ${url}`,
          envWa: (name: string, url: string) =>
            `✨ Sevgili ${name}! Sevdiklerin senin için altın mühürlü bir sürpriz tebrik zarfı hazırladı. Açmak için tıkla: ${url}`,
          readyBadge: "Mühürlü Tebrik Zarfı Hazır",
          readyDescBefore:
            "Önce 1. linki arkadaşlara/aileye gönderip notları topla; herkes yazınca 2. Mühürlü Zarf linkini ",
          readyDescAfter: " ile paylaş!",
          newBoard: "Yeni Pano",
          step1Title: "1. Adım: Aile & Arkadaşlardan Not Topla",
          step1Desc:
            "Bu linki WhatsApp grubuna at; herkes kayıt olmadan saniyeler içinde tebrik notu bıraksın.",
          copied: "Kopyalandı",
          copySign: "Not Linkini Kopyala",
          shareWa: "WhatsApp'ta Paylaş",
          openBoard: "Panoyu Aç",
          step2Title: (name: string) =>
            `2. Adım: Mühürlü Sürpriz Zarfı ${name} Kişisine Gönder`,
          step2Desc:
            "Notlar tamamlandığında bu özel linki gönder — altın mühürlü zarf konfetilerle açılır ve PDF hatıra defteri indirilebilir!",
          copyEnv: "Zarf Linkini Kopyala",
          sendWa: "WhatsApp'tan Gönder",
          previewEnv: "Zarfı Önizle",
          corpTitle:
            "Şirketinizin tüm doğum günlerini ve ekip kutlamalarını otomatik yönetin",
          corpDesc:
            "Surprillo Kurumsal ile yıl boyu kutlama takvimi, gizli çekiliş ve Slack/Teams bildirimleri tek panelde.",
          corpCta: "Ücretsiz Başla",
          formTitle: "30 Saniyede Mühürlü Tebrik Zarfı Oluştur",
          formDesc:
            "Ücretsiz, hesap gerektirmez. Aile ve arkadaşlardan ortak notları topla, tek bir altın mühürlü zarf olarak hediye et.",
          occasionLabel: "Ne Kutluyorsunuz?",
          recipientLabel: "Kimi Kutluyoruz? *",
          recipientPlaceholder: "Örn: Ayşe, Annemiz, Mert Hoca",
          creatorLabel: "Senin Adın (Organizatör) *",
          creatorPlaceholder: "Örn: Selin",
          boardTitleLabel: "Tebrik Zarfı Başlığı *",
          boardTitlePlaceholder: "Örn: Ayşe İyi ki Doğdun! 🎂",
          initialNoteLabel: "İlk Tebrik Notunu Sen Bırak (İsteğe bağlı)",
          initialNotePlaceholder: "Panonun ilk notu senden olsun...",
          submitBtn: "Mühürlü Tebrik Panosunu Oluştur",
        }
      : locale === "de"
        ? {
            copiedToast: "Link kopiert!",
            errFields: "Bitte geben Sie die gefeierte Person und Ihren Namen ein.",
            errCreate: "Grußwand konnte nicht erstellt werden.",
            okCreated: "Ihr versiegelter Grußumschlag ist bereit! Jetzt teilen.",
            fallbackTitle: (name: string) => `Grußwand für ${name}`,
            signWa: (name: string, url: string) =>
              `🎉 Wir erstellen einen Überraschungs-Grußumschlag für ${name}! Hinterlasse in Sekunden deinen Wunsch (ohne Konto): ${url}`,
            envWa: (name: string, url: string) =>
              `✨ Liebe/r ${name}! Deine Liebsten haben einen goldversiegelten Grußumschlag für dich vorbereitet. Jetzt öffnen: ${url}`,
            readyBadge: "Grußumschlag bereit",
            readyDescBefore:
              "Teilen Sie zuerst Link 1 mit Freunden & Familie; sobald alle unterschrieben haben, senden Sie den versiegelten Umschlag an ",
            readyDescAfter: "!",
            newBoard: "Neue Wand",
            step1Title: "Schritt 1: Glückwünsche von Familie & Freunden sammeln",
            step1Desc:
              "Teilen Sie diesen Link in Ihrer WhatsApp-Gruppe — alle können ohne Anmeldung schreiben.",
            copied: "Kopiert",
            copySign: "Einladungslink kopieren",
            shareWa: "Über WhatsApp teilen",
            openBoard: "Wand öffnen",
            step2Title: (name: string) =>
              `Schritt 2: Versiegelten Umschlag an ${name} senden`,
            step2Desc:
              "Sobald alle Nachrichten da sind, senden Sie diesen Link — der goldene Umschlag öffnet sich mit Konfetti & PDF-Download!",
            copyEnv: "Umschlag-Link kopieren",
            sendWa: "Per WhatsApp senden",
            previewEnv: "Umschlag ansehen",
            corpTitle:
              "Alle Team-Geburtstage & Jubiläen Ihres Unternehmens automatisch verwalten",
            corpDesc:
              "Mit Surprillo Business: Jahres-Feierkalender, geheimes Wichteln und Slack/Teams-Integration.",
            corpCta: "Kostenlos starten",
            formTitle: "Versiegelten Grußumschlag in 30 Sek. erstellen",
            formDesc:
              "Kostenlos & ohne Konto. Sammeln Sie gemeinsame Wünsche und verschenken Sie sie in einem goldversiegelten Umschlag.",
            occasionLabel: "Was feiern Sie?",
            recipientLabel: "Wen feiern wir? *",
            recipientPlaceholder: "z. B. Anna, Mama, Herr Weber",
            creatorLabel: "Ihr Name (Organisator:in) *",
            creatorPlaceholder: "z. B. Lukas",
            boardTitleLabel: "Titel des Grußumschlags *",
            boardTitlePlaceholder: "z. B. Alles Gute zum Geburtstag, Anna! 🎂",
            initialNoteLabel: "Hinterlassen Sie den ersten Gruß (Optional)",
            initialNotePlaceholder: "Schreiben Sie die erste Nachricht auf die Wand...",
            submitBtn: "Versiegelten Grußumschlag erstellen",
          }
        : {
            copiedToast: "Link copied!",
            errFields: "Please enter the recipient's name and your name.",
            errCreate: "Could not create celebration board.",
            okCreated: "Your sealed celebration envelope is ready! Share it now.",
            fallbackTitle: (name: string) => `Celebration Board for ${name}`,
            signWa: (name: string, url: string) =>
              `🎉 We're putting together a surprise digital group card for ${name}! Add your heartfelt wish in seconds (no sign-up): ${url}`,
            envWa: (name: string, url: string) =>
              `✨ Dear ${name}! Your loved ones prepared a gold-sealed surprise celebration envelope for you. Tap to open: ${url}`,
            readyBadge: "Sealed Group Card Ready",
            readyDescBefore:
              "Share Link 1 with family & friends to collect wishes; once everyone signs, send the Sealed Envelope link to ",
            readyDescAfter: "!",
            newBoard: "New Board",
            step1Title: "Step 1: Collect Wishes from Family & Friends",
            step1Desc:
              "Drop this link into your WhatsApp or group chat so everyone can sign in seconds with no account.",
            copied: "Copied",
            copySign: "Copy Invite Link",
            shareWa: "Share on WhatsApp",
            openBoard: "Open Board",
            step2Title: (name: string) =>
              `Step 2: Send the Sealed Envelope to ${name}`,
            step2Desc:
              "When all wishes are in, send this special link — the gold-sealed envelope opens with confetti & a printable PDF keepsake!",
            copyEnv: "Copy Envelope Link",
            sendWa: "Send via WhatsApp",
            previewEnv: "Preview Envelope",
            corpTitle:
              "Automate every birthday, work anniversary & team celebration at work",
            corpDesc:
              "Surprillo for Teams brings a year-round celebration calendar, Secret Santa, and Slack/Teams alerts in one workspace.",
            corpCta: "Start Free",
            formTitle: "Create a Sealed Group Card in 30 Seconds",
            formDesc:
              "Free, no account required. Collect wishes from family and friends inside one gold-sealed digital envelope.",
            occasionLabel: "What are you celebrating?",
            recipientLabel: "Who are we celebrating? *",
            recipientPlaceholder: "e.g. Sarah, Mom, Coach Alex",
            creatorLabel: "Your Name (Organizer) *",
            creatorPlaceholder: "e.g. Emma",
            boardTitleLabel: "Celebration Envelope Title *",
            boardTitlePlaceholder: "e.g. Happy Birthday, Sarah! 🎂",
            initialNoteLabel: "Leave the First Wish (Optional)",
            initialNotePlaceholder: "Start the board off with your own message...",
            submitBtn: "Create Sealed Celebration Card",
          };

  function getSampleTitle(occId: string, name: string) {
    const occ = CELEBRATE_OCCASIONS.find((o) => o.id === occId);
    if (!occ) return "";
    const fn = occ.sampleTitles[locale] ?? occ.sampleTitles.en;
    return fn(name);
  }

  function handleSelectOccasion(id: string) {
    setOccasion(id);
    if (recipientName.trim()) {
      setTitle(getSampleTitle(id, recipientName.trim()));
    }
  }

  function handleRecipientChange(val: string) {
    const prevSample = recipientName.trim()
      ? getSampleTitle(occasion, recipientName.trim())
      : "";
    setRecipientName(val);
    if (!title || title === prevSample) {
      setTitle(val.trim() ? getSampleTitle(occasion, val.trim()) : "");
    }
  }

  function getFullUrl(path: string) {
    return typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
  }

  function copyUrl(path: string, key: "sign" | "envelope") {
    navigator.clipboard?.writeText(getFullUrl(path));
    setCopiedKey(key);
    toast.success(ui.copiedToast);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const finalTitle =
      title.trim() || (recipientName.trim() ? ui.fallbackTitle(recipientName.trim()) : "");
    if (!recipientName.trim() || !creatorName.trim() || finalTitle.length < 3) {
      toast.error(ui.errFields);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/celebrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion,
          recipientName: recipientName.trim(),
          title: finalTitle,
          creatorName: creatorName.trim(),
          initialMessage: initialMessage.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || ui.errCreate);
        return;
      }
      setCreated(json);
      toast.success(ui.okCreated);
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    const signWa = encodeURIComponent(ui.signWa(recipientName, getFullUrl(created.signUrl)));
    const envWa = encodeURIComponent(ui.envWa(recipientName, getFullUrl(created.envelopeUrl)));

    return (
      <Card className="border-gold/60 overflow-hidden">
        <CardHeader className="bg-gradient-to-br from-[#7B1738] via-[#65122D] to-[#4A0E22] text-white pb-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-gold/30 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gold">
                <Sparkles className="h-3 w-3" />
                {ui.readyBadge}
              </span>
              <CardTitle className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl text-white">
                {title || ui.fallbackTitle(recipientName)}
              </CardTitle>
              <CardDescription className="text-white/80">
                {ui.readyDescBefore}
                <strong className="text-gold">{recipientName}</strong>
                {ui.readyDescAfter}
              </CardDescription>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setCreated(null);
                setRecipientName("");
                setTitle("");
                setInitialMessage("");
              }}
              className="text-white/85 hover:text-white hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {ui.newBoard}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-5 sm:p-6 space-y-5">
          <div className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Users className="h-4 w-4" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-bold text-foreground">{ui.step1Title}</p>
                <p className="text-xs text-muted">{ui.step1Desc}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyUrl(created.signUrl, "sign")}
              >
                {copiedKey === "sign" ? (
                  <Check className="h-3.5 w-3.5 text-success" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === "sign" ? ui.copied : ui.copySign}
              </Button>
              <a
                href={`https://wa.me/?text=${signWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-success/30 bg-success-soft px-3.5 text-xs font-semibold text-success hover:bg-success hover:text-white transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {ui.shareWa}
              </a>
              <Link
                href={created.signUrl}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-primary" />
                {ui.openBoard}
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-gold/50 bg-gold-soft/35 p-4 sm:p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-gold">
                <Mail className="h-4 w-4" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-bold text-primary-deep">
                  {ui.step2Title(recipientName)}
                </p>
                <p className="text-xs text-muted">{ui.step2Desc}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="gold"
                onClick={() => copyUrl(created.envelopeUrl, "envelope")}
              >
                {copiedKey === "envelope" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === "envelope" ? ui.copied : ui.copyEnv}
              </Button>
              <a
                href={`https://wa.me/?text=${envWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-success/30 bg-success-soft px-3.5 text-xs font-semibold text-success hover:bg-success hover:text-white transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {ui.sendWa}
              </a>
              <Link
                href={created.envelopeUrl}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                {ui.previewEnv}
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-primary-deep text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-gold">{ui.corpTitle}</p>
              <p className="text-xs text-white/80">{ui.corpDesc}</p>
            </div>
            <Link
              href="/kayit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2.5 text-xs font-bold text-primary-deep hover:bg-[#e5c983] shrink-0"
            >
              {ui.corpCta}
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
          <Heart className="h-4 w-4 text-accent" />
          {ui.formTitle}
        </CardTitle>
        <CardDescription>{ui.formDesc}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-foreground">
              {ui.occasionLabel}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CELEBRATE_OCCASIONS.map((occ) => {
                const active = occasion === occ.id;
                const label = occ.labels[locale] ?? occ.labels.en;
                return (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => handleSelectOccasion(occ.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "border-primary bg-primary text-white shadow-xs"
                        : "border-border bg-background text-foreground/85 hover:border-primary/40 hover:bg-primary/5"
                    }`}
                  >
                    <span>{occ.emoji}</span>
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                {ui.recipientLabel}
              </label>
              <Input
                required
                value={recipientName}
                onChange={(e) => handleRecipientChange(e.target.value)}
                maxLength={60}
                placeholder={ui.recipientPlaceholder}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                {ui.creatorLabel}
              </label>
              <Input
                required
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                maxLength={60}
                placeholder={ui.creatorPlaceholder}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-foreground">
              {ui.boardTitleLabel}
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={90}
              placeholder={ui.boardTitlePlaceholder}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-foreground">
              {ui.initialNoteLabel}
            </label>
            <textarea
              value={initialMessage}
              onChange={(e) => setInitialMessage(e.target.value)}
              maxLength={600}
              rows={3}
              placeholder={ui.initialNotePlaceholder}
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-colors"
            />
          </div>

          <Button type="submit" size="lg" loading={loading} className="w-full">
            <Gift className="h-4 w-4" />
            {ui.submitBtn}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
