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
import { CELEBRATE_OCCASIONS } from "@/lib/celebrate-public";

export function CreateCelebrateBoardClient() {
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

  function handleSelectOccasion(id: string) {
    setOccasion(id);
    const occ = CELEBRATE_OCCASIONS.find((o) => o.id === id);
    if (occ && recipientName.trim()) {
      setTitle(occ.sampleTitle(recipientName.trim()));
    }
  }

  function handleRecipientChange(val: string) {
    setRecipientName(val);
    const occ = CELEBRATE_OCCASIONS.find((o) => o.id === occasion);
    if (occ && (!title || CELEBRATE_OCCASIONS.some((o) => title === o.sampleTitle(recipientName.trim())))) {
      setTitle(val.trim() ? occ.sampleTitle(val.trim()) : "");
    }
  }

  function getFullUrl(path: string) {
    return typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
  }

  function copyUrl(path: string, key: "sign" | "envelope") {
    navigator.clipboard?.writeText(getFullUrl(path));
    setCopiedKey(key);
    toast.success("Bağlantı kopyalandı!");
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const finalTitle =
      title.trim() ||
      (recipientName.trim() ? `${recipientName.trim()} İçin Tebrik Panosu` : "");
    if (!recipientName.trim() || !creatorName.trim() || finalTitle.length < 3) {
      toast.error("Lütfen kutlanan kişi ve kendi adınızı yazın.");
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
        toast.error(json.error || "Tebrik panosu oluşturulamadı.");
        return;
      }
      setCreated(json);
      toast.success("Mühürlü tebrik panon hazır! Şimdi sevdiklerinle paylaş.");
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    const signFull = getFullUrl(created.signUrl);
    const envFull = getFullUrl(created.envelopeUrl);
    const signWa = encodeURIComponent(
      `🎉 ${recipientName} için sürpriz bir dijital tebrik zarfı hazırlıyoruz! Sen de birkaç saniyede tebrik notunu bırak (hesap gerekmez): ${signFull}`
    );
    const envWa = encodeURIComponent(
      `✨ Sevgili ${recipientName}! Sevdiklerin senin için altın mühürlü bir sürpriz tebrik zarfı hazırladı. Açmak için tıkla: ${envFull}`
    );

    return (
      <Card className="border-gold/60 overflow-hidden">
        <CardHeader className="bg-gradient-to-br from-[#7B1738] via-[#65122D] to-[#4A0E22] text-white pb-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-gold/30 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gold">
                <Sparkles className="h-3 w-3" />
                Mühürlü Tebrik Zarfı Hazır
              </span>
              <CardTitle className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl text-white">
                {title || `${recipientName} İçin Sürpriz`}
              </CardTitle>
              <CardDescription className="text-white/80">
                Önce 1. linki arkadaşlara/aileye gönderip notları topla; herkes yazınca 2. Mühürlü Zarf linkini{" "}
                <strong className="text-gold">{recipientName}</strong> ile paylaş!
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
              Yeni Pano
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-5 sm:p-6 space-y-5">
          {/* Step 1: Contributor Link */}
          <div className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Users className="h-4 w-4" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-bold text-foreground">
                  1. Adım: Aile & Arkadaşlardan Not Topla
                </p>
                <p className="text-xs text-muted">
                  Bu linki WhatsApp grubuna at; herkes kayıt olmadan saniyeler içinde tebrik notu bıraksın.
                </p>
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
                {copiedKey === "sign" ? "Kopyalandı" : "Not Linkini Kopyala"}
              </Button>
              <a
                href={`https://wa.me/?text=${signWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-success/30 bg-success-soft px-3.5 text-xs font-semibold text-success hover:bg-success hover:text-white transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp&apos;ta Paylaş
              </a>
              <Link
                href={created.signUrl}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-primary" />
                Panoyu Aç
              </Link>
            </div>
          </div>

          {/* Step 2: Sealed Envelope Link */}
          <div className="rounded-2xl border-2 border-gold/50 bg-gold-soft/35 p-4 sm:p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-gold">
                <Mail className="h-4 w-4" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-bold text-primary-deep">
                  2. Adım: Mühürlü Sürpriz Zarfı {recipientName} Kişisine Gönder
                </p>
                <p className="text-xs text-muted">
                  Notlar tamamlandığında bu özel linki gönder — altın mühürlü zarf konfetilerle açılır ve PDF hatıra defteri indirilebilir!
                </p>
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
                {copiedKey === "envelope" ? "Kopyalandı" : "Zarf Linkini Kopyala"}
              </Button>
              <a
                href={`https://wa.me/?text=${envWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-success/30 bg-success-soft px-3.5 text-xs font-semibold text-success hover:bg-success hover:text-white transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp&apos;tan Gönder
              </a>
              <Link
                href={created.envelopeUrl}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                Zarfı Önizle
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-primary-deep text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-gold">
                Şirketinizin tüm doğum günlerini ve ekip kutlamalarını otomatik yönetin
              </p>
              <p className="text-xs text-white/80">
                Surprillo Kurumsal ile yıl boyu kutlama takvimi, gizli çekiliş ve Slack/Teams bildirimleri tek panelde.
              </p>
            </div>
            <Link
              href="/kayit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2.5 text-xs font-bold text-primary-deep hover:bg-[#e5c983] shrink-0"
            >
              Ücretsiz Başla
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
          30 Saniyede Mühürlü Tebrik Zarfı Oluştur
        </CardTitle>
        <CardDescription>
          Ücretsiz, hesap gerektirmez. Aile ve arkadaşlardan ortak notları topla, tek bir altın mühürlü zarf olarak hediye et.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Occasion Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-foreground">
              Ne Kutluyorsunuz?
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CELEBRATE_OCCASIONS.map((occ) => {
                const active = occasion === occ.id;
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
                    {occ.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Kimi Kutluyoruz? *
              </label>
              <Input
                required
                value={recipientName}
                onChange={(e) => handleRecipientChange(e.target.value)}
                maxLength={60}
                placeholder="Örn: Ayşe, Annemiz, Mert Hoca"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Senin Adın (Organizatör) *
              </label>
              <Input
                required
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                maxLength={60}
                placeholder="Örn: Selin"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-foreground">
              Tebrik Zarfı Başlığı *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={90}
              placeholder="Örn: Ayşe İyi ki Doğdun! 🎂"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-foreground">
              İlk Tebrik Notunu Sen Bırak (İsteğe bağlı)
            </label>
            <textarea
              value={initialMessage}
              onChange={(e) => setInitialMessage(e.target.value)}
              maxLength={600}
              rows={3}
              placeholder="Panonun ilk notu senden olsun..."
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-colors"
            />
          </div>

          <Button type="submit" size="lg" loading={loading} className="w-full">
            <Gift className="h-4 w-4" />
            Mühürlü Tebrik Panosunu Oluştur
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
