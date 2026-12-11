"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function QuickDrawClient() {
  const [title, setTitle] = useState("Yılbaşı Hediye Çekilişi");
  const [budgetText, setBudgetText] = useState("250 - 750 TL");
  const [names, setNames] = useState<string[]>(["", "", ""]);
  const [loading, setLoading] = useState(false);
  const [links, setLinks] = useState<Array<{ name: string; url: string }> | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  function updateName(idx: number, val: string) {
    setNames((prev) => prev.map((n, i) => (i === idx ? val : n)));
  }

  function addRow() {
    if (names.length >= 50) return;
    setNames((prev) => [...prev, ""]);
  }

  function removeRow(idx: number) {
    if (names.length <= 3) return;
    setNames((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = names.map((n) => n.trim()).filter(Boolean);
    if (cleaned.length < 3) {
      toast.error("En az 3 katılımcı ismi girin.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/quick-draw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, budgetText, names: cleaned }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Çekiliş oluşturulamadı.");
        return;
      }
      setLinks(json.links);
      toast.success("Gizli çekiliş tamamlandı! Herkese kendi bağlantısını gönderin.");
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
    toast.success("Kişisel bağlantı kopyalandı.");
    setTimeout(() => setCopiedIdx(null), 2000);
  }

  function getShareMessage(name: string, url: string) {
    const full = getFullUrl(url);
    return `Merhaba ${name}! 🎁 "${title}" gizli hediye çekilişinde kime hediye alacağını görmek için kişisel zarf bağlantın: ${full}`;
  }

  if (links) {
    return (
      <Card className="border-gold/50">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="font-[family-name:var(--font-display)] text-2xl text-primary-deep">
                Gizli Çekiliş Hazır!
              </CardTitle>
              <CardDescription>
                Herkese yalnızca kendi adına ait bağlantıyı gönderin. Eşleşmeler gizlidir ve
                30 gün boyunca geçerlidir.
              </CardDescription>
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
              Yeni Çekiliş
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="divide-y divide-border rounded-2xl border border-border bg-background/60 px-4">
            {links.map((item, idx) => {
              const msg = encodeURIComponent(getShareMessage(item.name, item.url));
              const subject = encodeURIComponent(`🎁 ${title} — Kişisel Zarfın Hazır!`);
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
                      {copiedIdx === idx ? "Kopyalandı" : "Kopyala"}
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
                      E-posta
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-primary-deep text-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-gold">
                Şirketiniz için hediye tercihleri ve anonim mesajlaşma da ister misiniz?
              </p>
              <p className="text-xs text-white/80">
                Ücretsiz Surprillo şirket hesabı açın; her yıl tekrarlamayan akıllı çekiliş
                ve tam İK paneli kullanın.
              </p>
            </div>
            <Link
              href="/kayit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2.5 text-xs font-bold text-primary-deep hover:bg-[#e5c983] shrink-0"
            >
              Şirket Hesabı Aç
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
          Ücretsiz Online Hediye Çekilişi
        </CardTitle>
        <CardDescription>
          Hesap açmadan 3–50 kişi arasında kriptografik gizli kura çekin ve herkese özel
          zarf bağlantısı oluşturun.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Çekiliş Adı
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={80}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Bütçe Notu (İsteğe bağlı)
              </label>
              <Input
                value={budgetText}
                onChange={(e) => setBudgetText(e.target.value)}
                maxLength={40}
                placeholder="Örn: 250 - 750 TL"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-foreground">
              Katılımcılar (En az 3 kişi)
            </label>
            <div className="space-y-2">
              {names.map((val, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    required
                    value={val}
                    onChange={(e) => updateName(idx, e.target.value)}
                    placeholder={`${idx + 1}. Katılımcı Adı`}
                  />
                  {names.length > 3 && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => removeRow(idx)}
                      aria-label="Katılımcıyı sil"
                    >
                      <Trash2 className="h-4 w-4 text-error" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <Button type="button" size="sm" variant="outline" onClick={addRow}>
              <Plus className="h-3.5 w-3.5" />
              Katılımcı Ekle ({names.length}/50)
            </Button>
          </div>

          <Button type="submit" size="lg" loading={loading} className="w-full">
            <Shuffle className="h-4 w-4" />
            Gizli Çekilişi Oluştur
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
