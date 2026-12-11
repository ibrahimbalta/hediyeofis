import type { Metadata } from "next";
import { SeoLandingTemplate } from "@/components/landing/SeoLandingTemplate";

export const metadata: Metadata = {
  title: "Şirket Yılbaşı Çekilişi & Kurumsal Gizli Hediyeleşme Platformu",
  description:
    "Şirketiniz için reklamsız, KVKK uyumlu ve yöneticiye bile gizli yılbaşı çekilişi yapın. Excel ile çalışan yükleyin, departman kuralları koyun, Ofis TV modunda canlı kura çekin.",
  keywords: [
    "şirket yılbaşı çekilişi",
    "kurumsal hediye çekilişi",
    "ofis gizli çekiliş",
    "online secret santa şirket",
    "kurumsal yılbaşı çekiliş programı",
    "Surprillo",
  ],
  alternates: { canonical: "/sirket-yilbasi-cekilisi" },
};

export default function SirketYilbasiCekilisiPage() {
  return (
    <SeoLandingTemplate
      config={{
        lang: "tr",
        slug: "/sirket-yilbasi-cekilisi",
        eyebrow: "Türkiye'nin Kurumsal Hediyeleşme SaaS Platformu",
        h1: "Şirketiniz için reklamsız, KVKK uyumlu yılbaşı hediye çekilişi",
        subtitle:
          "Karmaşık Excel tablolarını ve reklamlı kura sitelerini bırakın. 25 çalışana kadar ücretsiz başlayın; kriptografik gizlilik, departman kuralları, Slack/Teams bildirimleri ve Ofis TV canlı çekiliş töreniyle ekibinize unutulmaz bir yılbaşı yaşatın.",
        primaryCta: "Ücretsiz Şirket Hesabı Aç",
        secondaryCta: "Hesapsız Hızlı Çekiliş",
        trustBadges: [
          "Yöneticiye Bile Gizli (Zero-Knowledge)",
          "KVKK Uyumlu & %100 Reklamsız",
          "Resmi e-Fatura & Tek Etkinlik Paketi",
        ],
        featuresTitle: "İK ve ekip liderleri neden Surprillo'yu seçiyor?",
        features: [
          {
            title: "Kriptografik Gizli Eşleştirme",
            desc: "Eşleşmeler sunucuda kilitlenir; İK yöneticisi dahil hiç kimse kimin kime çıktığını göremez. Geçmiş yıl tekrarları otomatik engellenir.",
          },
          {
            title: "Ofis TV / Zoom Canlı Tören Modu",
            desc: "Toplantı odası ekranına veya Zoom paylaşımına yansıtın: 3-2-1 geri sayım ve konfetiyle canlı çekiliş heyecanı, eşleşmeleri ifşa etmeden.",
          },
          {
            title: "Gizemli Zarf 2.0 & İstek Listesi",
            desc: "Her çalışan kendi altın mühürlü zarfını açar; hediye alacağı kişinin hobilerini, beden/tercih notlarını ve bütçe aralığını görür.",
          },
          {
            title: "Toplu Excel Aktarımı & Departman Kuralları",
            desc: "Yüzlerce çalışanı tek Excel dosyasıyla davet edin; aynı veya farklı departman eşleşme kuralları ve yasaklı çiftler tanımlayın.",
          },
          {
            title: "Uzaktan Çalışanlar İçin Gizli Kargo Adresi",
            desc: "Hibrit ve uzaktan çalışanlar teslimat adresini güvenle girer; adres yalnızca hediyeyi gönderecek kişiye tek tıkla kopyalanabilir açılır.",
          },
          {
            title: "Slack & Microsoft Teams Entegrasyonu",
            desc: "Yeni etkinlik duyuruları ve çekiliş tamamlandı bildirimleri otomatik olarak şirketinizin Slack veya Teams kanalına şık kartlarla düşer.",
          },
        ],
        useCasesTitle: "Sadece yılbaşı değil — yıl boyu 9 kurumsal etkinlik",
        useCases: [
          "Yılbaşı / Secret Santa",
          "Aylık Doğum Günleri",
          "Yeni Çalışan Hoş Geldin",
          "Çalışan Takdir Günü",
          "Ekip Başarı Sürprizleri",
          "Şirket Yıldönümü",
          "Hibrit Ofis Kutlamaları",
        ],
        faqTitle: "Şirket Yılbaşı Çekilişi Hakkında Sık Sorulanlar",
        faqs: [
          {
            q: "Kaç çalışana kadar ücretsiz kullanabiliriz?",
            a: "25 çalışana kadar kredi kartı gerektirmeden ücretsiz şirket hesabı açabilirsiniz. Daha büyük ekipler için aylık/yıllık abonelik veya aboneliksiz Tek Etkinlik Paketi mevcuttur.",
          },
          {
            q: "İK yöneticisi kimin kime hediye alacağını görebilir mi?",
            a: "Hayır. Surprillo Zero-Knowledge mimarisiyle çalışır; yönetici yalnızca katılım ve zarf açılma istatistiklerini görür, eşleşmeleri göremez.",
          },
          {
            q: "Kurumsal fatura ve Havale/EFT ile ödeme yapabilir miyiz?",
            a: "Evet. Resmi e-Fatura, proforma teklif ve kurumsal Havale/EFT ile 10 dakika içinde aktivasyon sağlıyoruz.",
          },
        ],
        bottomBannerTitle: "İlk şirket çekilişinizi 3 dakikada başlatın",
        bottomBannerDesc:
          "Kredi kartı gerekmez. 25 çalışana kadar ücretsiz deneyin veya 50 kişilik canlı demoyu tek tıkla inceleyin.",
        bottomBannerCta: "Ücretsiz Başla",
        backHomeLabel: "Ana Sayfa",
        slogan: "Mutluluk ofiste paylaşılır!",
      }}
    />
  );
}
