"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Printer, Save, Share2, Sparkles } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";
import { GIFT_CARD_TEMPLATES, getGiftCardTemplate } from "@/modules/giftcards/templates";

export function GiftCardClient({ eventId }: { eventId: string }) {
  const { locale } = useI18n();
  const c =
    locale === "tr"
      ? {
          defaultSig: "Gizli Hediye Arkadaşın",
          errSave: "Kart kaydedilemedi.",
          copied: "Kart metni panoya kopyalandı.",
          loading: "Dijital kart hazırlanıyor...",
          back: "Hediye Sonucuma Dön",
          print: "Yazdır / PDF",
          share: "Paylaş",
          dear: "Sevgili",
          colleague: "Çalışma Arkadaşım",
          defaultMsg: "Güzel günlerde kullanman dileğiyle, ofiste mutluluk paylaşılır!",
          formTitle: "Dijital Hediye Kartı Oluştur",
          selectTheme: "Tema Seçin",
          msgLabel: "Kişisel Mesajınız",
          msgPh: "Hediyenizle birlikte iletmek istediğiniz sıcak not...",
          sigLabel: "İmza",
          shareToggle:
            "Hediye teslim edildiğinde veya etkinlik gününde alıcı bu kartı Surprillo'da görebilsin.",
          saveBtn: "Kartı Kaydet",
          shareFor: "için Surprillo kartı:",
        }
      : locale === "de"
        ? {
            defaultSig: "Dein geheimer Wichtel",
            errSave: "Karte konnte nicht gespeichert werden.",
            copied: "Kartentext in die Zwischenablage kopiert.",
            loading: "Digitale Karte wird geladen...",
            back: "Zurück zu meinem Ergebnis",
            print: "Drucken / PDF",
            share: "Teilen",
            dear: "Liebe/r",
            colleague: "Teammitglied",
            defaultMsg: "Viel Freude mit deinem Geschenk — Freude wird im Büro geteilt!",
            formTitle: "Digitale Geschenkkarte erstellen",
            selectTheme: "Design wählen",
            msgLabel: "Deine persönliche Nachricht",
            msgPh: "Eine herzliche Nachricht zu deinem Geschenk...",
            sigLabel: "Signatur",
            shareToggle:
              "Empfänger darf diese Karte am Übergabetag oder nach Lieferung in Surprillo sehen.",
            saveBtn: "Karte speichern",
            shareFor: "— Surprillo-Karte für",
          }
        : {
            defaultSig: "Your Secret Surprillo Match",
            errSave: "Could not save card.",
            copied: "Card text copied to clipboard.",
            loading: "Preparing digital card...",
            back: "Back to My Match",
            print: "Print / PDF",
            share: "Share",
            dear: "Dear",
            colleague: "Teammate",
            defaultMsg: "Hope this brings a smile to your desk — happiness is shared at the office!",
            formTitle: "Create Digital Gift Card",
            selectTheme: "Choose Theme",
            msgLabel: "Your Personal Message",
            msgPh: "Write a warm note to accompany your gift...",
            sigLabel: "Signature",
            shareToggle:
              "Allow the recipient to view this card in Surprillo once the gift is delivered or on exchange day.",
            saveBtn: "Save Card",
            shareFor: "— Surprillo card for",
          };

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [template, setTemplate] = useState("klasik-bordo");
  const [message, setMessage] = useState("");
  const [signature, setSignature] = useState(c.defaultSig);
  const [sharedWithReceiver, setSharedWithReceiver] = useState(true);

  useEffect(() => {
    fetch(`/api/events/${eventId}/gift-card`)
      .then((r) => r.json())
      .then((d) => {
        if (d.eventTitle) setEventTitle(d.eventTitle);
        if (d.receiverName) setReceiverName(d.receiverName);
        if (d.card) {
          setTemplate(d.card.template);
          setMessage(d.card.message);
          setSignature(d.card.signature || c.defaultSig);
          setSharedWithReceiver(Boolean(d.card.sharedWithReceiver));
        }
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${eventId}/gift-card`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template,
          message,
          signature,
          sharedWithReceiver,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || c.errSave);
      } else {
        toast.success(json.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleShare() {
    const shareText = `${eventTitle} ${c.shareFor} ${receiverName}:\n"${message}"\n— ${signature}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: `Surprillo — ${eventTitle}`, text: shareText });
        return;
      } catch {
        // user cancelled
      }
    }
    navigator.clipboard?.writeText(shareText);
    toast.success(c.copied);
  }

  if (loading) return <LoadingState message={c.loading} />;

  const activeTpl = getGiftCardTemplate(template);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/etkinlikler/${eventId}/sonuc`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {c.back}
        </Link>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {c.print}
          </Button>
          <Button size="sm" variant="outline" onClick={handleShare} disabled={!message.trim()}>
            <Share2 className="h-4 w-4" />
            {c.share}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Live Printable Card Preview */}
        <div className="lg:col-span-6">
          <div
            className={`rounded-3xl border-2 p-8 sm:p-10 shadow-xl min-h-[340px] flex flex-col justify-between gap-6 ${activeTpl.bgClass} ${activeTpl.borderClass} ${activeTpl.textClass}`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-[0.2em] ${activeTpl.accentClass}`}>
                {eventTitle || "Surprillo"}
              </span>
              <LogoMark size={36} />
            </div>

            <div className="space-y-3 py-4">
              <p className={`text-xs font-semibold uppercase tracking-wider ${activeTpl.accentClass}`}>
                {c.dear} {receiverName || c.colleague},
              </p>
              <p className="font-[family-name:var(--font-display)] text-xl sm:text-2xl leading-relaxed whitespace-pre-wrap">
                {message || c.defaultMsg}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-current/15 text-xs">
              <span className="inline-flex items-center gap-1 opacity-80">
                <Sparkles className="h-3.5 w-3.5" />
                Surprillo
              </span>
              <span className="font-semibold italic">— {signature || c.defaultSig}</span>
            </div>
          </div>
        </div>

        {/* Editor Form */}
        <Card className="lg:col-span-6 print:hidden">
          <CardHeader>
            <CardTitle>{c.formTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-foreground">{c.selectTheme}</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {GIFT_CARD_TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTemplate(t.id)}
                      className={`rounded-xl p-2.5 text-left border text-xs font-semibold cursor-pointer ${
                        template === t.id
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-border bg-background"
                      }`}
                    >
                      <div className={`h-3 w-full rounded-md mb-1.5 ${t.bgClass} border ${t.borderClass}`} />
                      <span className="line-clamp-1">{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">
                  {c.msgLabel}
                </label>
                <Textarea
                  required
                  maxLength={400}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={c.msgPh}
                />
                <p className="text-[11px] text-muted text-right tabular-nums">
                  {message.length} / 400
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">{c.sigLabel}</label>
                <Input
                  maxLength={60}
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder={c.defaultSig}
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl bg-background p-3 border border-border cursor-pointer">
                <input
                  type="checkbox"
                  checked={sharedWithReceiver}
                  onChange={(e) => setSharedWithReceiver(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <span className="text-xs text-foreground/85 leading-relaxed">
                  {c.shareToggle}
                </span>
              </label>

              <Button type="submit" loading={saving} className="w-full">
                <Save className="h-4 w-4" />
                {c.saveBtn}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
