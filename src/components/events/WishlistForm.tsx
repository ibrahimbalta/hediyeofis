"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Building2, Heart, Lock, MapPin, Save, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  packGiftNoteWithShipping,
  unpackGiftNoteWithShipping,
} from "@/lib/shipping";

export function WishlistForm({ eventId }: { eventId: string }) {
  const { locale } = useI18n();
  const [hobbies, setHobbies] = useState("");
  const [interests, setInterests] = useState("");
  const [favoriteColors, setFavoriteColors] = useState("");
  const [desiredGifts, setDesiredGifts] = useState("");
  const [dislikedGifts, setDislikedGifts] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [deliveryMode, setDeliveryMode] = useState<"OFFICE" | "REMOTE">("OFFICE");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingPhone, setShippingPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const c =
    locale === "tr"
      ? {
          back: "Etkinliğe Dön",
          title: "Hediye Tercihlerim",
          desc: "Yalnızca bu etkinlikte size hediye alacak çalışma arkadaşınıza gösterilir.",
          loading: "Tercihleriniz yükleniyor...",
          hobbies: "Hobileriniz",
          hobbiesPh: "Örn: Kahve demleme, kamp, fotoğrafçılık, satranç...",
          interests: "İlgi Alanlarınız",
          interestsPh: "Örn: Bilim kurgu kitapları, teknoloji, ev bitkileri...",
          colors: "Sevdiğiniz Renkler",
          colorsPh: "Örn: Bordo, lacivert, zümrüt yeşili, krem...",
          desired: "İstediğiniz Hediyeler / Öneriler",
          desiredPh: "Örn: Termos kupa, masaüstü düzenleyici, özel çekirdek kahve, defter...",
          disliked: "Sevmediğiniz Hediyeler / Alerjiler",
          dislikedPh: "Örn: Parfüm, fıstıklı çikolata, kokulu mum...",
          note: "Hediye Notu",
          notePh: "Örn: Sürprizlere açığım, şimdiden çok teşekkürler!",
          shippingTitle: "Teslimat Tercihi (Hibrit / Uzaktan Çalışma)",
          officeOpt: "Ofiste Elden Teslim",
          remoteOpt: "Uzaktan / Kargo Adresi",
          shippingPrivacy:
            "KVKK Güvenli: Kargo adresiniz yalnızca size hediye alacak kişiye çekiliş sonrası gösterilir.",
          cityLabel: "İl / İlçe",
          cityPh: "Örn: İstanbul / Kadıköy",
          phoneLabel: "Kargo Telefonu",
          phonePh: "05XX XXX XX XX",
          addressLabel: "Açık Kargo Adresi",
          addressPh: "Mahalle, sokak, bina no, daire no...",
          save: "Tercihlerimi Kaydet",
          saved: "Hediye tercihleriniz kaydedildi.",
          errSave: "Tercihler kaydedilemedi.",
          errConn: "Bağlantı hatası oluştu.",
        }
      : locale === "de"
        ? {
            back: "Zurück zum Event",
            title: "Meine Geschenkwünsche",
            desc: "Nur für die Person sichtbar, die Ihnen in diesem Event ein Geschenk macht.",
            loading: "Wunschliste wird geladen...",
            hobbies: "Ihre Hobbys",
            hobbiesPh: "z. B. Kaffee brühen, Camping, Fotografie, Schach...",
            interests: "Ihre Interessen",
            interestsPh: "z. B. Sci-Fi-Bücher, Technik, Zimmerpflanzen...",
            colors: "Lieblingsfarben",
            colorsPh: "z. B. Bordeaux, Marineblau, Smaragdgrün, Creme...",
            desired: "Gewünschte Geschenke / Ideen",
            desiredPh: "z. B. Thermobecher, Schreibtisch-Organizer, Spezialitätenkaffee...",
            disliked: "Abneigungen / Allergien",
            dislikedPh: "z. B. Parfüm, Erdnüsse, Duftkerzen...",
            note: "Persönliche Notiz",
            notePh: "z. B. Ich lasse mich gerne überraschen — vielen Dank im Voraus!",
            shippingTitle: "Übergabe-Option (Remote / Hybrid)",
            officeOpt: "Im Büro übergeben",
            remoteOpt: "Paket / Lieferadresse",
            shippingPrivacy:
              "Datenschutz: Ihre Lieferadresse sieht ausschließlich Ihr geheimer Wichtel nach der Auslosung.",
            cityLabel: "Stadt / PLZ",
            cityPh: "z. B. 10115 Berlin",
            phoneLabel: "Telefon für Versand",
            phonePh: "+49 ...",
            addressLabel: "Lieferadresse",
            addressPh: "Straße, Hausnummer, Zusatz...",
            save: "Wünsche speichern",
            saved: "Geschenkwünsche gespeichert.",
            errSave: "Wünsche konnten nicht gespeichert werden.",
            errConn: "Verbindungsfehler aufgetreten.",
          }
        : {
            back: "Back to Event",
            title: "My Gift Preferences",
            desc: "Visible only to the colleague assigned to buy your gift in this event.",
            loading: "Loading your preferences...",
            hobbies: "Your Hobbies",
            hobbiesPh: "e.g. Pour-over coffee, camping, photography, chess...",
            interests: "Your Interests",
            interestsPh: "e.g. Sci-fi novels, tech gadgets, indoor plants...",
            colors: "Favorite Colors",
            colorsPh: "e.g. Burgundy, navy, emerald green, cream...",
            desired: "Desired Gifts / Ideas",
            desiredPh: "e.g. Insulated tumbler, desk organizer, specialty coffee beans, notebook...",
            disliked: "Dislikes / Allergies",
            dislikedPh: "e.g. Perfume, peanuts, scented candles...",
            note: "Personal Note",
            notePh: "e.g. I love thoughtful surprises — thank you in advance!",
            shippingTitle: "Delivery Preference (Hybrid / Remote Teams)",
            officeOpt: "In-Office Handover",
            remoteOpt: "Remote Shipping Address",
            shippingPrivacy:
              "Private & Encrypted: Your shipping address is only visible to your assigned secret giver after the draw.",
            cityLabel: "City / District",
            cityPh: "e.g. Istanbul / Kadıköy",
            phoneLabel: "Delivery Phone",
            phonePh: "+90 5XX XXX XX XX",
            addressLabel: "Full Shipping Address",
            addressPh: "Street, building, apartment, postal code...",
            save: "Save My Preferences",
            saved: "Your gift preferences have been saved.",
            errSave: "Could not save preferences.",
            errConn: "A connection error occurred.",
          };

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
          const unpacked = unpackGiftNoteWithShipping(d.wishlist.giftNote);
          setGiftNote(unpacked.note);
          if (unpacked.shipping?.mode === "REMOTE") {
            setDeliveryMode("REMOTE");
            setShippingCity(unpacked.shipping.city ?? "");
            setShippingPhone(unpacked.shipping.phone ?? "");
            setShippingAddress(unpacked.shipping.address ?? "");
          }
        }
      })
      .finally(() => setLoading(false));
  }, [eventId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const packedNote = packGiftNoteWithShipping(
        giftNote,
        deliveryMode === "REMOTE"
          ? {
              mode: "REMOTE",
              city: shippingCity,
              phone: shippingPhone,
              address: shippingAddress,
            }
          : null
      );
      const res = await fetch(`/api/events/${eventId}/wishlist`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hobbies,
          interests,
          favoriteColors,
          desiredGifts,
          dislikedGifts,
          giftNote: packedNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || c.errSave);
      } else {
        toast.success(c.saved);
      }
    } catch {
      toast.error(c.errConn);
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
        {c.back}
      </Link>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent shrink-0">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl font-[family-name:var(--font-display)] text-primary-deep">
                {c.title}
              </CardTitle>
              <CardDescription className="flex items-center gap-1 mt-1">
                <Lock className="h-3.5 w-3.5 text-success" />
                {c.desc}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <LoadingState message={c.loading} />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">{c.hobbies}</label>
                <Input
                  value={hobbies}
                  onChange={(e) => setHobbies(e.target.value)}
                  placeholder={c.hobbiesPh}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">{c.interests}</label>
                <Input
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder={c.interestsPh}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">{c.colors}</label>
                <Input
                  value={favoriteColors}
                  onChange={(e) => setFavoriteColors(e.target.value)}
                  placeholder={c.colorsPh}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">{c.desired}</label>
                <Textarea
                  value={desiredGifts}
                  onChange={(e) => setDesiredGifts(e.target.value)}
                  placeholder={c.desiredPh}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">{c.disliked}</label>
                <Textarea
                  value={dislikedGifts}
                  onChange={(e) => setDislikedGifts(e.target.value)}
                  placeholder={c.dislikedPh}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-foreground">{c.note}</label>
                <Textarea
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder={c.notePh}
                />
              </div>

              {/* Remote / Hybrid Shipping Address Collection */}
              <div className="rounded-2xl border border-gold/45 bg-background/80 p-4 space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-primary-deep">
                  <Truck className="h-4 w-4 text-primary" />
                  {c.shippingTitle}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode("OFFICE")}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      deliveryMode === "OFFICE"
                        ? "border-primary bg-primary text-white shadow-xs"
                        : "border-border bg-surface text-foreground hover:bg-surface-muted"
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{c.officeOpt}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMode("REMOTE")}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      deliveryMode === "REMOTE"
                        ? "border-primary bg-primary text-white shadow-xs"
                        : "border-border bg-surface text-foreground hover:bg-surface-muted"
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{c.remoteOpt}</span>
                  </button>
                </div>

                {deliveryMode === "REMOTE" && (
                  <div className="space-y-3 pt-1">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-success">
                      <Lock className="h-3 w-3 shrink-0" />
                      {c.shippingPrivacy}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-foreground">
                          {c.cityLabel}
                        </label>
                        <Input
                          value={shippingCity}
                          onChange={(e) => setShippingCity(e.target.value)}
                          placeholder={c.cityPh}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-foreground">
                          {c.phoneLabel}
                        </label>
                        <Input
                          type="tel"
                          value={shippingPhone}
                          onChange={(e) => setShippingPhone(e.target.value)}
                          placeholder={c.phonePh}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-foreground">
                        {c.addressLabel}
                      </label>
                      <Textarea
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder={c.addressPh}
                        className="min-h-[72px]"
                      />
                    </div>
                  </div>
                )}
              </div>

              <Button type="submit" loading={saving} size="lg" className="w-full">
                <Save className="h-4 w-4" />
                {c.save}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
