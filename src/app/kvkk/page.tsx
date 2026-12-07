import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni",
  description: "Hediye Ofis 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) Aydınlatma Metni.",
  alternates: { canonical: "/kvkk" },
};

export default function KvkkPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <Link href="/" className="text-xs font-semibold text-primary hover:underline">
            Ana Sayfa
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 space-y-6 text-sm text-foreground/85 leading-relaxed">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-primary-deep">
          KVKK Aydınlatma Metni
        </h1>
        <p>
          <strong>Veri Sorumlusu:</strong> Hediye Ofis Platformu (kurumsal veri sorumlusu
          ünvan ve iletişim bilgileri canlı ortamda güncellenmelidir).
        </p>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">1. İşlenen Kişisel Veriler</h2>
          <p>
            Kimlik (ad soyad), iletişim (kurumsal e-posta), çalışma bilgisi (departman,
            unvan), etkinlik katılım ve hediye tercihleri (hobi, ilgi alanı, notlar),
            işlem güvenliği kayıtları (IP adresi ve denetim kayıtları).
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">2. İşleme Amaçları ve Hukuki Sebep</h2>
          <p>
            Verileriniz; 6698 sayılı KVKK m.5 kapsamında sözleşmenin kurulması/ifası ve
            açık rızanız doğrultusunda şirket içi gizli hediyeleşme etkinliklerinin
            yürütülmesi, eşleştirme gizliliğinin sağlanması ve bildirimlerin iletilmesi
            amacıyla işlenir.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">3. Saklama Süresi ve Silme</h2>
          <p>
            Tamamlanan etkinliklere ait anonim mesajlar ve hediye tercihleri varsayılan
            olarak 180 gün sonra otomatik temizlenir. Kullanıcılar Profil sayfasından
            verilerini JSON formatında indirebilir veya hesaplarını anonimleştirerek
            silebilir.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">4. KVKK Madde 11 Haklarınız</h2>
          <p>
            Kişisel verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme,
            düzeltilmesini veya silinmesini isteme haklarınızı Profil sayfanızdan veya
            kurumsal iletişim kanallarımızdan kullanabilirsiniz.
          </p>
        </section>
      </main>
    </div>
  );
}
