"use client";

import { useState } from "react";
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

interface ParticipantRow {
  name: string;
  hint: string;
}

const PRESETS = [
  { label: "🎄 Aile Yılbaşı", title: "Aile Yılbaşı Çekilişi", budget: "300 - 750 TL" },
  { label: "👯 Arkadaş Grubu", title: "Arkadaş Grubu Sürprizi", budget: "250 - 500 TL" },
  { label: "🎓 Sınıf / Mezuniyet", title: "Sınıf Hediye Çekilişi", budget: "150 - 350 TL" },
  { label: "💼 Ofis Ekibi", title: "Ofis Yılbaşı Çekilişi", budget: "500 - 1.000 TL" },
];

export function QuickDrawClient() {
  const [title, setTitle] = useState("Aile & Arkadaş Hediye Çekilişi");
  const [budgetText, setBudgetText] = useState("250 - 750 TL");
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
      toast.error("Lütfen birbirinden farklı iki kişi seçin.");
      return;
    }
    const exists = mutualPairs.some(
      (p) => (p.a === exclA && p.b === exclB) || (p.a === exclB && p.b === exclA)
    );
    if (exists) {
      toast.info("Bu kısıt zaten ekli.");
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
      toast.error("En az 3 katılımcı ismi girin.");
      return;
    }

    const cleanedNames = cleanedRows.map((r) => r.name);
    const hints: Record<string, string> = {};
    for (const r of cleanedRows) {
      if (r.hint) hints[r.name] = r.hint;
    }

    // Expand mutual pairs into both directions (A -/-> B and B -/-> A)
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
          {/* Quick Occasion Presets */}
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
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

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-foreground">
                Katılımcılar (En az 3 kişi)
              </label>
              <button
                type="button"
                onClick={() => setShowHints((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-gold-soft/70 px-3 py-1 text-[11px] font-semibold text-primary-deep hover:bg-gold-soft transition-colors cursor-pointer"
              >
                <Gift className="h-3 w-3 text-primary" />
                {showHints ? "Hediye İpuçlarını Gizle" : "+ Hediye İpucu / Beden Notu Ekle"}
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
                      placeholder={`${idx + 1}. Katılımcı Adı`}
                    />
                    {rows.length > 3 && !showHints && (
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
                  {showHints && (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        value={row.hint}
                        onChange={(e) => updateRow(idx, "hint", e.target.value)}
                        maxLength={180}
                        placeholder="İpucu (ör. Kahve sever, M beden, kitap)"
                      />
                      {rows.length > 3 && (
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
                  )}
                </div>
              ))}
            </div>
            <Button type="button" size="sm" variant="outline" onClick={addRow}>
              <Plus className="h-3.5 w-3.5" />
              Katılımcı Ekle ({rows.length}/50)
            </Button>
          </div>

          {/* Mutual Exclusions — "Eşler / Kardeşler Birbirini Çekmesin" */}
          {filledNames.length >= 4 && (
            <div className="rounded-2xl border border-border bg-background/70 p-4 space-y-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Ban className="h-3.5 w-3.5 text-primary" />
                  Birbirini Çekmesin (Eş / Kardeş Kısıtı — İsteğe Bağlı)
                </p>
                <p className="text-[11px] text-muted">
                  Aynı evdeki eşlerin, kardeşlerin veya yakın ikililerin birbirine çıkmasını engelleyin.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <select
                  value={exclA}
                  onChange={(e) => setExclA(e.target.value)}
                  aria-label="Birinci kişi"
                  className="h-10 flex-1 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  <option value="">1. Kişi seçin...</option>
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
                  aria-label="İkinci kişi"
                  className="h-10 flex-1 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  <option value="">2. Kişi seçin...</option>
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
                  Ekle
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
                        aria-label="Kısıtı kaldır"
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
            Gizli Çekilişi Oluştur
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
