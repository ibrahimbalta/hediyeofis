"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Heart, Lock, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/states";

export function WishlistForm({ eventId }: { eventId: string }) {
  const [hobbies, setHobbies] = useState("");
  const [interests, setInterests] = useState("");
  const [favoriteColors, setFavoriteColors] = useState("");
  const [desiredGifts, setDesiredGifts] = useState("");
  const [dislikedGifts, setDislikedGifts] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/events/${eventId}/wishlist`)
      .then((r) => r.json())
      .then((d) => {
        if (d.wishlist) {
          setHobbies(d.wishlist.hobbies ?? "");
          setInterests(d.wishlist.interests ?? "");
          setFavoriteColors(d.wishlist.favoriteColors ?? "");
          setDesiredGifts(d.wishlist.desiredGifts ?? "");
          setDislikedGifts(d.wishlist.dislikedGifts ?? "");
          setGiftNote(d.wishlist.giftNote ?? "");
        }
      })
      .finally(() => setLoading(false));
  }, [eventId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${eventId}/wishlist`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hobbies,
          interests,
          favoriteColors,
          desiredGifts,
          dislikedGifts,
          giftNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Tercihler kaydedilemedi.");
      } else {
        toast.success(data.message);
      }
    } catch {
      toast.error("Bağlantı hatası oluştu.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <Link
        href={`/etkinlikler/${eventId}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Etkinliğe Dön
      </Link>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent shrink-0">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl font-[family-name:var(--font-display)] text-primary-deep">
                Hediye Tercihlerim
              </CardTitle>
              <CardDescription className="flex items-center gap-1 mt-1">
                <Lock className="h-3.5 w-3.5 text-success" />
                Yalnızca bu etkinlikte size hediye alacak çalışma arkadaşınıza gösterilir.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <LoadingState message="Tercihleriniz yükleniyor..." />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">
                  Hobileriniz
                </label>
                <Input
                  value={hobbies}
                  onChange={(e) => setHobbies(e.target.value)}
                  placeholder="Örn: Kahve demleme, kamp, fotoğrafçılık, satranç..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">
                  İlgi Alanlarınız
                </label>
                <Input
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="Örn: Bilim kurgu kitapları, teknoloji, ev bitkileri..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">
                  Sevdiğiniz Renkler
                </label>
                <Input
                  value={favoriteColors}
                  onChange={(e) => setFavoriteColors(e.target.value)}
                  placeholder="Örn: Bordo, lacivert, zümrüt yeşili, krem..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">
                  İstediğiniz Hediyeler / Öneriler
                </label>
                <Textarea
                  value={desiredGifts}
                  onChange={(e) => setDesiredGifts(e.target.value)}
                  placeholder="Örn: Termos kupa, masaüstü düzenleyici, özel çekirdek kahve, defter..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">
                  Sevmediğiniz Hediyeler / Alerjiler
                </label>
                <Textarea
                  value={dislikedGifts}
                  onChange={(e) => setDislikedGifts(e.target.value)}
                  placeholder="Örn: Parfüm, fıstıklı çikolata, kokulu mum..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">
                  Hediye Notu
                </label>
                <Textarea
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Örn: Sürprizlere açığım, şimdiden çok teşekkürler!"
                />
              </div>

              <Button type="submit" loading={saving} size="lg" className="w-full">
                <Save className="h-4 w-4" />
                Tercihlerimi Kaydet
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
