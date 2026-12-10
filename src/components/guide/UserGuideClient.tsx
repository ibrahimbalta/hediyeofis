"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronDown,
  Gift,
  Heart,
  HelpCircle,
  Lock,
  Mail,
  MessageCircle,
  Package,
  Search,
  Sparkles,
  Tv,
  Users,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/components/i18n/I18nProvider";

type GuideCategory = "ALL" | "ADMIN" | "EMPLOYEE" | "TROUBLESHOOTING";

interface GuideTopic {
  id: string;
  category: Exclude<GuideCategory, "ALL">;
  icon: "users" | "calendar" | "building" | "lock" | "tv" | "mail" | "heart" | "chat" | "package" | "sparkles" | "wrench";
  title: string;
  summary: string;
  steps: string[];
  tip?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

const ICONS = {
  users: Users,
  calendar: CalendarDays,
  building: Building2,
  lock: Lock,
  tv: Tv,
  mail: Mail,
  heart: Heart,
  chat: MessageCircle,
  package: Package,
  sparkles: Sparkles,
  wrench: Wrench,
};

function getGuideContent(locale: string): {
  eyebrow: string;
  title: string;
  subtitle: string;
  searchPh: string;
  categories: Array<{ value: GuideCategory; label: string }>;
  catBadge: Record<Exclude<GuideCategory, "ALL">, string>;
  tipLabel: string;
  emptyTitle: string;
  emptyDesc: string;
  quickStartTitle: string;
  quickStartSteps: string[];
  topics: GuideTopic[];
} {
  if (locale === "tr") {
    return {
      eyebrow: "Surprillo Yardım Merkezi",
      title: "Kullanım Kılavuzu",
      subtitle:
        "Yöneticiler ve çalışanlar için adım adım rehber, modül anlatımları ve sık yaşanan sorunların hızlı çözümleri.",
      searchPh: "Konu veya sorun ara (örn. kargo, Excel, departman, TV, davet)...",
      categories: [
        { value: "ALL", label: "Tümü" },
        { value: "ADMIN", label: "Yönetici / İK" },
        { value: "EMPLOYEE", label: "Çalışan" },
        { value: "TROUBLESHOOTING", label: "Sorun Çözümleri" },
      ],
      catBadge: {
        ADMIN: "Yönetici / İK",
        EMPLOYEE: "Çalışan",
        TROUBLESHOOTING: "Sorun Çözümü",
      },
      tipLabel: "İpucu:",
      emptyTitle: "Aramanızla eşleşen konu bulunamadı",
      emptyDesc: "Farklı bir anahtar kelime deneyin veya tüm kategorilere dönün.",
      quickStartTitle: "2 Dakikada Hızlı Başlangıç",
      quickStartSteps: [
        "1. Çalışanlar & Davetler sayfasından ekibini tek tek veya Excel/CSV ile toplu davet et.",
        "2. Etkinlik Oluştur sayfasından bütçe, tarih ve departman kuralını seç.",
        "3. Çalışanlar hediye tercihlerini girsin; çekilişi tek tıkla (veya Ofis TV modunda) başlat!",
      ],
      topics: [
        {
          id: "invite-employees",
          category: "ADMIN",
          icon: "users",
          title: "Çalışanları sisteme nasıl eklerim? (Tekli & Toplu Excel/CSV)",
          summary: "Ekibinizi tek tek e-posta ile ya da 500 kişiye kadar Excel/CSV dosyasıyla tek seferde davet edebilirsiniz.",
          steps: [
            "Sol menüden Çalışanlar & Davetler (/davetler) sayfasına girin.",
            "Tek kişi için e-posta yazıp rol seçerek Davet Gönder'e basın; isterseniz çıkan özel linki kopyalayıp WhatsApp/Slack'ten paylaşın.",
            "Toplu eklemek için sağ üstten 'Toplu Davet (Excel / CSV)' sekmesine geçin.",
            "Örnek CSV şablonunu indirip doldurarak yükleyin ya da e-posta listesini alt alta yapıştırıp tek tıkla gönderin.",
          ],
          tip: "Çalışan davet linkine tıklayıp Google veya e-posta ile katıldığında otomatik olarak aktif ekip üyesi olur.",
          ctaLabel: "Çalışanlar & Davetler'e Git",
          ctaHref: "/davetler",
        },
        {
          id: "create-event",
          category: "ADMIN",
          icon: "calendar",
          title: "Etkinlik oluşturma ve 'Otomatik Katılım' kutusu ne işe yarar?",
          summary: "Yılbaşı (Secret Santa), doğum günü, takdir günü ve ekip sürprizlerini bütçe ve tarihlerle kolayca planlayın.",
          steps: [
            "Sol menüden Etkinlik Oluştur (/etkinlikler/yeni) sayfasını açın.",
            "Etkinlik temasını, başlığını, açıklamasını ve min–maks hediye bütçesini girin.",
            "'Kapsamdaki tüm aktif çalışanları otomatik katılımcı olarak ekle' kutusunu işaretli bırakırsanız şirketteki herkes otomatik katılmış sayılır.",
            "Katılmak istemeyen çalışanlar çekilişten önce kendi ekranlarından tek tıkla 'Katılımı İptal Et' diyebilir.",
          ],
          tip: "Yüksek katılım oranı için otomatik katılım kutusunu işaretli bırakmanız önerilir.",
          ctaLabel: "Yeni Etkinlik Oluştur",
          ctaHref: "/etkinlikler/yeni",
        },
        {
          id: "department-rules",
          category: "ADMIN",
          icon: "building",
          title: "Departman Eşleştirme Kuralı nasıl çalışır?",
          summary: "Çekilişte kimin hangi departmandan biriyle eşleşeceğini 3 moddan biriyle yönetebilirsiniz.",
          steps: [
            "Serbest: Departman ayrımı olmadan şirketteki herkes herkesle rastgele eşleşir.",
            "Farklı Departman: Aynı departmandaki iki kişi birbiriyle eşleşmez (örn. Yazılım ekibindeki biri mutlaka Satış, İK veya Tasarım'dan biriyle eşleşir).",
            "Aynı Departman: Herkes yalnızca kendi departmanı içindeki arkadaşlarıyla eşleşir.",
            "Departmanları Şirket Ayarları > Departmanlar sekmesinden ekleyebilirsiniz.",
          ],
          tip: "Henüz departman tanımlamadıysanız 'Serbest' seçeneğini kullanın.",
          ctaLabel: "Şirket Ayarları'na Git",
          ctaHref: "/sirket-ayarlari",
        },
        {
          id: "zero-knowledge-draw",
          category: "ADMIN",
          icon: "lock",
          title: "Sıfır-Bilgi (Zero-Knowledge) Gizli Çekiliş ve Yasaklı Eşleşmeler",
          summary: "Yönetici dahil kimse eşleşmeleri göremez; dilerseniz çekiliş öncesi yasaklı eşleşme kuralları tanımlayabilirsiniz.",
          steps: [
            "Etkinlik detay sayfasında Yönetici Kontrolleri kartını açın.",
            "İsteğe bağlı olarak 'Yasaklı Eşleşmeler' bölümünden eşleşmesini istemediğiniz kişileri (örn. yönetici–asistan veya eşler) ekleyin.",
            "En az 2 katılımcı olduğunda 'Gizli Çekilişi Başlat' butonuna basıp onaylayın.",
            "Çekiliş kriptografik olarak mühürlenir ve tüm katılımcılara anında gizemli zarf bildirimi gönderilir.",
          ],
          tip: "Yönetici yalnızca toplam katılım sayısını ve kaç hediyenin teslim edildiğini görür; eşleşmeler tamamen gizlidir.",
        },
        {
          id: "office-tv-mode",
          category: "ADMIN",
          icon: "tv",
          title: "Ofis TV / Canlı Çekiliş Modu nasıl kullanılır?",
          summary: "Ofis televizyonuna veya Zoom/Teams toplantısına yansıtarak tüm ekiple 3-2-1 canlı çekiliş töreni yapın.",
          steps: [
            "Etkinlik detay sayfasında 'TV / Ekran Modu' butonuna tıklayın.",
            "Ekranı ofis TV'sine yansıtın veya online toplantıda ekran paylaşımı açın.",
            "Canlı geri sayım ve Katılımcı Duvarı otomatik güncellenir; yönetici ortadaki altın 'Canlı Çekilişi Başlat!' butonuna bastığında 3-2-1 geri sayım ve konfeti töreni başlar.",
            "Ekranda kimsenin eşleşmesi görünmez; çalışanlar telefonlarından zarfı açtıkça 'Açılan Zarf' sayacı canlı artar.",
          ],
        },
        {
          id: "mystery-envelope",
          category: "EMPLOYEE",
          icon: "mail",
          title: "Altın Mühürlü Gizemli Zarf nasıl açılır?",
          summary: "Çekiliş tamamlandığında kime hediye alacağınız size özel dijital bir zarf içinde sunulur.",
          steps: [
            "Çalışan Paneli (/panel) veya etkinlik detay sayfasında 'Zarfı Aç!' butonuna dokunun.",
            "Ekrandaki altın mühre dokunarak zarfı açın ve eşleştiğiniz çalışma arkadaşınızı görün.",
            "Zarfı açtıktan sonra 'Hediye Sonucum' ekranından arkadaşınızın tüm tercihlerine, bütçeye ve teslim tarihine istediğiniz zaman ulaşabilirsiniz.",
          ],
          ctaLabel: "Çalışan Paneline Git",
          ctaHref: "/panel",
        },
        {
          id: "wishlist-and-shipping",
          category: "EMPLOYEE",
          icon: "heart",
          title: "Hediye Tercihleri ve Uzaktan Çalışan Kargo Adresi nasıl girilir?",
          summary: "İlgi alanlarınızı, alerjilerinizi ve evden çalışıyorsanız kargo adresinizi gizlice paylaşın.",
          steps: [
            "Etkinlik sayfasında 'Hediye Tercihlerimi Gir' butonuna tıklayın.",
            "Hobilerinizi, sevdiğiniz renkleri, istediğiniz hediye fikirlerini ve sevmediğiniz/alerjiniz olan şeyleri yazın.",
            "Uzaktan çalışıyorsanız Teslimat Şekli olarak 'Uzaktan / Kargo ile Teslim' seçip Alıcı Adı, Telefon, Şehir ve Açık Adres bilgilerinizi ekleyin.",
            "Kaydettiğinizde bu bilgiler yalnızca size hediye alacak olan gizli eşleşmenize görünür; yönetici dahil kimse göremez.",
          ],
          tip: "Hediye alan kişi, Hediye Sonucum ekranında kargo adresinizi tek tıkla kopyalayabilir.",
        },
        {
          id: "anon-chat-and-card",
          category: "EMPLOYEE",
          icon: "chat",
          title: "Anonim Mesajlaşma ve Dijital Tebrik Kartı",
          summary: "Kimliğinizi belli etmeden soru sorun ve hediyenize şık bir dijital kart ekleyin.",
          steps: [
            "Hediye Sonucum ekranından 'Anonim Soru Sor' butonuna tıklayın.",
            "Beden, renk veya tercih sorusu yazıp gönderin; karşı taraf sizi yalnızca 'Gizli Hediye Veren' olarak görür ve yanıtlayabilir.",
            "Dijital Kart bölümünden 5 farklı tasarımla tebrik notunuzu hazırlayıp teslim gününde açılacak şekilde paylaşabilirsiniz.",
          ],
        },
        {
          id: "delivery-status",
          category: "EMPLOYEE",
          icon: "package",
          title: "4 Aşamalı Hediye Teslimat Takibi nasıl güncellenir?",
          summary: "Hediyenizin hazırlık aşamasını tek tıkla işaretleyin; İK yalnızca genel ilerlemeyi görür.",
          steps: [
            "Hediye Sonucum ekranında 'Hediye Teslimat Durumu' kartına gelin.",
            "Sırasıyla: 1. Hazırlanıyor → 2. Alındı → 3. Paketlendi → 4. Teslim Edildi adımlarına dokunarak durumunuzu güncelleyin.",
            "Alt kısımdaki 'Kendi Hediye Notum' alanına yalnızca sizin görebileceğiniz hatırlatıcılar veya kargo takip numarası kaydedebilirsiniz.",
          ],
        },
        {
          id: "community-wall",
          category: "EMPLOYEE",
          icon: "sparkles",
          title: "Teşekkür & Anı Panosu (Surprillo Community) nedir?",
          summary: "Şirket içi izole kutlama duvarında teşekkür mesajları, anılar ve geri bildirim paylaşın.",
          steps: [
            "Etkinlik detayında 'Topluluk Panosu' butonuna tıklayın.",
            "Teşekkür Mesajı, Etkinlik Anısı veya Yönetime Geri Bildirim türlerinden birini seçin.",
            "İsterseniz 'Anonim olarak paylaş' kutusunu işaretleyerek isminiz görünmeden paylaşım yapabilirsiniz.",
          ],
        },
        {
          id: "troubleshoot-invite-email",
          category: "TROUBLESHOOTING",
          icon: "wrench",
          title: "Davet linkine tıklayınca 'Bu davet başka e-posta için oluşturuldu' uyarısı veriyor",
          summary: "Tarayıcıda şu an başka bir hesapla oturum açık olduğunda güvenlik gereği bu uyarı çıkar.",
          steps: [
            "Davet sayfasında sarı kutu içinde çıkan 'Mevcut Oturumdan Çık ve Bu Hesapla Devam Et' butonuna tıklayın.",
            "Oturum kapandığında aynı davet ekranına otomatik dönersiniz; ardından davet edilen e-posta ile giriş yapın veya yeni hesap oluşturun.",
            "Alternatif olarak davet bağlantısını tarayıcıda Gizli Sekmede (Incognito) açabilirsiniz.",
          ],
        },
        {
          id: "troubleshoot-draw-disabled",
          category: "TROUBLESHOOTING",
          icon: "wrench",
          title: "'Gizli Çekilişi Başlat' butonu neden pasif veya hata veriyor?",
          summary: "Çekilişin başlaması için en az 2 katılımcı ve matematiksel olarak çözülebilir kurallar gerekir.",
          steps: [
            "Katılımcı sayısının en az 2 olduğundan emin olun.",
            "'Farklı Departman' kuralı seçiliyse tüm katılımcıların aynı departmanda olmaması gerekir (en az 2 farklı departman ve dengeli dağılım gerekir).",
            "Çok fazla 'Yasaklı Eşleşme' kuralı eklendiyse bir kişiye uygun eşleşme kalmamış olabilir; gereksiz kısıtları kaldırıp tekrar deneyin.",
          ],
        },
      ],
    };
  }

  if (locale === "de") {
    return {
      eyebrow: "Surprillo Hilfe-Center",
      title: "Benutzerhandbuch",
      subtitle:
        "Schritt-für-Schritt-Anleitung für Admins und Mitarbeitende sowie schnelle Lösungen für häufige Fragen.",
      searchPh: "Thema suchen (z. B. Excel, Versand, Abteilung, TV, Einladung)...",
      categories: [
        { value: "ALL", label: "Alle" },
        { value: "ADMIN", label: "Admin / HR" },
        { value: "EMPLOYEE", label: "Mitarbeitende" },
        { value: "TROUBLESHOOTING", label: "Problemlösungen" },
      ],
      catBadge: {
        ADMIN: "Admin / HR",
        EMPLOYEE: "Mitarbeitende",
        TROUBLESHOOTING: "Problemlösung",
      },
      tipLabel: "Tipp:",
      emptyTitle: "Keine passenden Themen gefunden",
      emptyDesc: "Versuchen Sie ein anderes Stichwort oder wählen Sie 'Alle'.",
      quickStartTitle: "Schnellstart in 2 Minuten",
      quickStartSteps: [
        "1. Laden Sie Ihr Team unter Mitarbeitende & Einladungen einzeln oder per Excel/CSV ein.",
        "2. Erstellen Sie ein Event mit Budget, Terminen und Abteilungsregel.",
        "3. Nach den Wunschlisten starten Sie die geheime Auslosung mit einem Klick (oder im TV-Modus)!",
      ],
      topics: [
        {
          id: "invite-employees",
          category: "ADMIN",
          icon: "users",
          title: "Wie lade ich Mitarbeitende ein? (Einzeln & Excel/CSV)",
          summary: "Laden Sie Teammitglieder einzeln per E-Mail oder bis zu 500 Personen gleichzeitig per Excel/CSV ein.",
          steps: [
            "Öffnen Sie im Menü 'Mitarbeitende & Einladungen' (/davetler).",
            "Für einzelne Personen: E-Mail eingeben, Rolle wählen und Einladung senden (oder den Link direkt kopieren).",
            "Für Sammel-Import: Oben rechts auf 'Sammel-Import (Excel / CSV)' wechseln.",
            "Laden Sie eine .xlsx/.csv-Datei hoch oder fügen Sie E-Mail-Adressen zeilenweise ein.",
          ],
          ctaLabel: "Zu Einladungen",
          ctaHref: "/davetler",
        },
        {
          id: "create-event",
          category: "ADMIN",
          icon: "calendar",
          title: "Event erstellen & Automatische Teilnahme",
          summary: "Planen Sie Wichteln, Geburtstage oder Wertschätzungstage in wenigen Sekunden.",
          steps: [
            "Öffnen Sie 'Event erstellen' (/etkinlikler/yeni).",
            "Wählen Sie Thema, Titel, Budgetrahmen und Fristen.",
            "Ist 'Alle aktiven Mitarbeitenden automatisch hinzufügen' aktiviert, sind alle direkt dabei — wer nicht möchte, kann vor der Auslosung absagen.",
          ],
          ctaLabel: "Neues Event erstellen",
          ctaHref: "/etkinlikler/yeni",
        },
        {
          id: "department-rules",
          category: "ADMIN",
          icon: "building",
          title: "Wie funktionieren Abteilungsregeln?",
          summary: "Steuern Sie, ob Teams abteilungsübergreifend oder intern wichteln.",
          steps: [
            "Frei: Alle Teilnehmenden werden völlig zufällig zugeordnet.",
            "Andere Abteilung: Niemand zieht eine Person aus der eigenen Abteilung — ideal zum Vernetzen.",
            "Gleiche Abteilung: Alle ziehen nur innerhalb ihres eigenen Teams.",
          ],
          ctaLabel: "Firmeneinstellungen",
          ctaHref: "/sirket-ayarlari",
        },
        {
          id: "zero-knowledge-draw",
          category: "ADMIN",
          icon: "lock",
          title: "Zero-Knowledge-Auslosung & Ausschlussregeln",
          summary: "Niemand — nicht einmal Admins — sieht fremde Zuordnungen.",
          steps: [
            "Legen Sie bei Bedarf Ausschlussregeln fest (z. B. wer wem nicht zugeordnet werden soll).",
            "Starten Sie ab mindestens 2 Teilnehmenden die geheime Auslosung.",
            "Alle Ergebnisse werden versiegelt und jeder erhält sofort seinen geheimen Umschlag.",
          ],
        },
        {
          id: "office-tv-mode",
          category: "ADMIN",
          icon: "tv",
          title: "Büro-TV / Live-Auslosungsmodus",
          summary: "Feiern Sie die 3-2-1 Auslosung live auf dem Büro-Bildschirm oder im Video-Call.",
          steps: [
            "Klicken Sie in den Event-Details auf 'TV-Modus'.",
            "Teilen Sie den Bildschirm im Meeting oder auf dem TV — Zuordnungen bleiben dort komplett unsichtbar.",
            "Sobald Mitarbeitende ihre Umschläge öffnen, steigen die Live-Zähler in Echtzeit.",
          ],
        },
        {
          id: "mystery-envelope",
          category: "EMPLOYEE",
          icon: "mail",
          title: "Geheimen Umschlag öffnen & Ergebnis ansehen",
          summary: "Entdecken Sie Ihr Match in einem goldversiegelten digitalen Umschlag.",
          steps: [
            "Klicken Sie im Panel (/panel) auf 'Umschlag öffnen!'.",
            "Tippen Sie auf das goldene Siegel, um Ihr Match zu enthüllen.",
            "Unter 'Mein Ergebnis' finden Sie jederzeit alle Wünsche, Budget und Lieferstatus.",
          ],
          ctaLabel: "Zum Panel",
          ctaHref: "/panel",
        },
        {
          id: "wishlist-and-shipping",
          category: "EMPLOYEE",
          icon: "heart",
          title: "Wunschliste & Lieferadresse für Remote-Teams",
          summary: "Teilen Sie Hobbys, Allergien und optional Ihre Versandadresse sicher mit Ihrem Wichtel.",
          steps: [
            "Öffnen Sie 'Geschenkwünsche angeben' im Event.",
            "Tragen Sie Hobbys, Lieblingsfarben, Geschenkideen und Abneigungen ein.",
            "Für Remote-Versand wählen Sie 'Versand / Remote' und geben Empfängername, Telefon und Adresse an — nur Ihr geheimer Wichtel sieht diese Daten.",
          ],
        },
        {
          id: "anon-chat-and-card",
          category: "EMPLOYEE",
          icon: "chat",
          title: "Anonymer Chat & Digitale Grußkarte",
          summary: "Stellen Sie Rückfragen ohne Ihre Identität preiszugeben.",
          steps: [
            "Klicken Sie auf 'Anonym fragen', um eine Nachricht als 'Geheimer Wichtel' zu senden.",
            "Erstellen Sie unter 'Digitale Karte' eine persönliche Grußkarte für den Übergabetag.",
          ],
        },
        {
          id: "delivery-status",
          category: "EMPLOYEE",
          icon: "package",
          title: "4-stufiger Geschenk-Fortschritt",
          summary: "Halten Sie Ihren Status aktuell — Admins sehen nur Gesamtzahlen.",
          steps: [
            "Wählen Sie unter 'Mein Ergebnis': 1. In Vorbereitung → 2. Gekauft → 3. Verpackt → 4. Übergeben.",
            "Private Notizen (z. B. Sendungsnummer) sind nur für Sie sichtbar.",
          ],
        },
        {
          id: "troubleshoot-invite-email",
          category: "TROUBLESHOOTING",
          icon: "wrench",
          title: "Warnung: 'Diese Einladung gilt für eine andere E-Mail-Adresse'",
          summary: "Sie sind im Browser noch mit einem anderen Konto angemeldet.",
          steps: [
            "Klicken Sie auf der Einladungsseite auf 'Abmelden & mit diesem Konto fortfahren'.",
            "Melden Sie sich anschließend mit der eingeladenen E-Mail-Adresse an oder erstellen Sie ein Konto.",
          ],
        },
        {
          id: "troubleshoot-draw-disabled",
          category: "TROUBLESHOOTING",
          icon: "wrench",
          title: "Warum kann ich die Auslosung nicht starten?",
          summary: "Prüfen Sie Teilnehmerzahl und Abteilungs-/Ausschlussregeln.",
          steps: [
            "Es werden mindestens 2 Teilnehmende benötigt.",
            "Bei 'Andere Abteilung' müssen mindestens 2 Abteilungen vertreten sein.",
            "Zu viele Ausschlussregeln können eine gültige Zuordnung verhindern — entfernen Sie ggf. eine Regel.",
          ],
        },
      ],
    };
  }

  // Default: English
  return {
    eyebrow: "Surprillo Help Center",
    title: "User Guide",
    subtitle:
      "Step-by-step walkthroughs for admins and employees, module guides, and quick solutions to common issues.",
    searchPh: "Search topics or issues (e.g. shipping, Excel, department, TV, invite)...",
    categories: [
      { value: "ALL", label: "All" },
      { value: "ADMIN", label: "Admin / HR" },
      { value: "EMPLOYEE", label: "Employee" },
      { value: "TROUBLESHOOTING", label: "Troubleshooting" },
    ],
    catBadge: {
      ADMIN: "Admin / HR",
      EMPLOYEE: "Employee",
      TROUBLESHOOTING: "Troubleshooting",
    },
    tipLabel: "Tip:",
    emptyTitle: "No matching guide topics found",
    emptyDesc: "Try another keyword or switch back to All categories.",
    quickStartTitle: "2-Minute Quick Start",
    quickStartSteps: [
      "1. Invite your team individually or bulk upload via Excel/CSV on Employees & Invites.",
      "2. Create an event with budget, dates, and optional department matching rules.",
      "3. Once wishlists are in, trigger the secret draw in 1 click (or live in Office TV Mode)!",
    ],
    topics: [
      {
        id: "invite-employees",
        category: "ADMIN",
        icon: "users",
        title: "How do I add employees? (Single & Bulk Excel/CSV)",
        summary: "Invite colleagues one by one or upload up to 500 employees at once via Excel/CSV.",
        steps: [
          "Open Employees & Invites (/davetler) from the sidebar.",
          "For a single invite, enter their email, select a role, and click Send Invite (or copy the private invite link).",
          "For bulk onboarding, switch to the 'Bulk Import (Excel / CSV)' tab.",
          "Upload a .xlsx/.csv file (sample template included) or paste emails directly into the text box.",
        ],
        tip: "Once an employee clicks the link and signs in with Google or email, they immediately join your active team.",
        ctaLabel: "Go to Employees & Invites",
        ctaHref: "/davetler",
      },
      {
        id: "create-event",
        category: "ADMIN",
        icon: "calendar",
        title: "Creating an Event & the 'Auto-Enroll' Checkbox",
        summary: "Launch Secret Santa, birthdays, appreciation days, and team surprises in seconds.",
        steps: [
          "Open Create Event (/etkinlikler/yeni) from the sidebar.",
          "Choose a theme, title, description, budget range, and key dates.",
          "Keeping 'Automatically enroll all active employees' checked adds everyone right away — anyone who prefers not to participate can opt out in 1 click before the draw.",
        ],
        ctaLabel: "Create New Event",
        ctaHref: "/etkinlikler/yeni",
      },
      {
        id: "department-rules",
        category: "ADMIN",
        icon: "building",
        title: "How do Department Matching Rules work?",
        summary: "Control whether colleagues match across departments or within their own team.",
        steps: [
          "Any (Open): Everyone matches randomly regardless of department.",
          "Cross-Department: Two people from the same department never match — great for cross-team bonding.",
          "Same Department: Everyone matches exclusively within their own department.",
          "Manage departments anytime under Company Settings > Departments.",
        ],
        ctaLabel: "Open Company Settings",
        ctaHref: "/sirket-ayarlari",
      },
      {
        id: "zero-knowledge-draw",
        category: "ADMIN",
        icon: "lock",
        title: "Zero-Knowledge Secret Draw & Exclusion Rules",
        summary: "No one — not even admins — can view matches; optionally prevent specific pairings.",
        steps: [
          "Open Admin Controls on the event detail page.",
          "Optionally add Exclusion Rules (e.g. manager–direct report or partners who shouldn't match).",
          "Once at least 2 participants have joined, click 'Start Secret Draw' and confirm.",
          "Assignments are sealed cryptographically and everyone receives their mystery envelope notification.",
        ],
      },
      {
        id: "office-tv-mode",
        category: "ADMIN",
        icon: "tv",
        title: "How does Office TV / Live Draw Mode work?",
        summary: "Project onto the office screen or share over Zoom/Teams for a live 3-2-1 draw ceremony.",
        steps: [
          "Click 'TV Screen Mode' on the event detail page.",
          "Display it on the office TV or share your screen in a team call.",
          "When the admin clicks 'Start Live Draw', a 3-2-1 countdown and confetti celebration plays — zero matches are ever revealed on screen.",
          "As teammates open envelopes on their phones, the 'Envelopes Opened' and 'Delivered' counters update live.",
        ],
      },
      {
        id: "mystery-envelope",
        category: "EMPLOYEE",
        icon: "mail",
        title: "Opening Your Gold-Sealed Mystery Envelope",
        summary: "Reveal who you're gifting to inside an interactive sealed envelope.",
        steps: [
          "Click 'Open Envelope!' on your Employee Panel (/panel) or event page.",
          "Tap the gold wax seal to open your envelope and reveal your secret match.",
          "Visit 'My Match & Gift' anytime to see their wishlist, budget, and delivery status.",
        ],
        ctaLabel: "Go to Employee Panel",
        ctaHref: "/panel",
      },
      {
        id: "wishlist-and-shipping",
        category: "EMPLOYEE",
        icon: "heart",
        title: "Gift Preferences & Remote Shipping Address",
        summary: "Share hobbies, dislikes/allergies, and a private shipping address for remote delivery.",
        steps: [
          "Click 'Fill Gift Preferences' on the event page.",
          "Add hobbies, favorite colors, desired gifts, and dislikes/allergies.",
          "If working remotely, select 'Remote / Shipping' and enter your recipient name, phone, city, and address.",
          "Only the colleague matched to gift to you can view and 1-click copy your shipping address.",
        ],
      },
      {
        id: "anon-chat-and-card",
        category: "EMPLOYEE",
        icon: "chat",
        title: "Anonymous Chat & Digital Gift Cards",
        summary: "Ask questions without revealing your identity and send a themed digital card.",
        steps: [
          "Click 'Ask Anonymously' on your Match page to message your giftee as 'Your Secret Giver'.",
          "Use 'Create Digital Card' to design a personalized greeting card revealed on Exchange Day.",
        ],
      },
      {
        id: "delivery-status",
        category: "EMPLOYEE",
        icon: "package",
        title: "4-Step Gift Delivery Tracker",
        summary: "Update your progress in 1 click while keeping your match completely private.",
        steps: [
          "On 'My Match & Gift', tap your current step: 1. Preparing → 2. Purchased → 3. Wrapped → 4. Delivered.",
          "Save private reminders or tracking numbers in 'My Private Gift Note' (only visible to you).",
        ],
      },
      {
        id: "community-wall",
        category: "EMPLOYEE",
        icon: "sparkles",
        title: "Community Wall (Thank You & Memories)",
        summary: "Celebrate together on your company's private event feed.",
        steps: [
          "Open 'Community Wall' from the event page.",
          "Post a Thank You note, Event Memory, or feedback for HR — optionally anonymously.",
        ],
      },
      {
        id: "troubleshoot-invite-email",
        category: "TROUBLESHOOTING",
        icon: "wrench",
        title: "Invite link says 'This invitation was created for another email'",
        summary: "Your browser is currently signed into a different account (e.g. an admin account).",
        steps: [
          "Click 'Sign Out & Continue with This Account' right inside the warning box on the invite page.",
          "Sign in or register using the invited email address, or open the link in an Incognito window.",
        ],
      },
      {
        id: "troubleshoot-draw-disabled",
        category: "TROUBLESHOOTING",
        icon: "wrench",
        title: "Why is 'Start Secret Draw' disabled or failing?",
        summary: "Ensure you have at least 2 participants and solvable matching rules.",
        steps: [
          "At least 2 joined participants are required to run a draw.",
          "If Cross-Department mode is enabled, participants must span at least 2 departments.",
          "If too many Exclusion Rules block all valid pairings, remove one rule and try again.",
        ],
      },
    ],
  };
}

export function UserGuideClient() {
  const { locale } = useI18n();
  const content = useMemo(() => getGuideContent(locale), [locale]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<GuideCategory>("ALL");
  const [openId, setOpenId] = useState<string | null>("invite-employees");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return content.topics.filter((item) => {
      if (category !== "ALL" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [content.topics, category, query]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5" />
          {content.eyebrow}
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          {content.title}
        </h1>
        <p className="text-sm text-muted max-w-2xl">{content.subtitle}</p>
      </div>

      {/* Quick Start Banner */}
      <Card className="p-4 sm:p-6 bg-gradient-to-br from-primary-deep via-primary to-[#8e1b41] text-white border-0 shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold">
          <Sparkles className="h-4 w-4 shrink-0" />
          {content.quickStartTitle}
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          {content.quickStartSteps.map((step, i) => (
            <div
              key={i}
              className="rounded-xl bg-white/10 border border-white/15 p-3 text-xs sm:text-[13px] leading-relaxed text-white/90"
            >
              {step}
            </div>
          ))}
        </div>
      </Card>

      {/* Search + Category Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={content.searchPh}
            className="pl-10 h-11"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch gap-2">
          {content.categories.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategory(cat.value)}
              className={`min-h-10 rounded-xl sm:rounded-full px-3.5 py-2 text-xs font-semibold text-center transition-colors cursor-pointer ${
                category === cat.value
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface border border-border text-foreground hover:bg-surface-muted"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion Topic Cards */}
      {filtered.length === 0 ? (
        <Card className="p-8 text-center space-y-2">
          <HelpCircle className="mx-auto h-8 w-8 text-muted" />
          <h3 className="text-base font-bold text-foreground">{content.emptyTitle}</h3>
          <p className="text-xs text-muted">{content.emptyDesc}</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((topic) => {
            const Icon = ICONS[topic.icon] ?? Gift;
            const isOpen = openId === topic.id;
            const badgeVariant =
              topic.category === "ADMIN"
                ? "burgundy"
                : topic.category === "EMPLOYEE"
                  ? "gold"
                  : "warning";

            return (
              <Card
                key={topic.id}
                className={`overflow-hidden transition-colors ${
                  isOpen ? "border-primary/40 shadow-sm" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : topic.id)}
                  className="w-full p-4 sm:p-5 flex items-start justify-between gap-3 text-left cursor-pointer hover:bg-surface-muted/40 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary mt-0.5">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={badgeVariant} className="text-[10px]">
                          {content.catBadge[topic.category]}
                        </Badge>
                      </div>
                      <h2 className="text-sm sm:text-base font-bold text-primary-deep leading-snug">
                        {topic.title}
                      </h2>
                      <p className="text-xs text-muted leading-relaxed">
                        {topic.summary}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted mt-1 transition-transform ${
                      isOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-border/70 bg-background/40 space-y-3.5">
                    <ol className="space-y-2 pt-3">
                      {topic.steps.map((step, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-foreground leading-relaxed"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>

                    {topic.tip && (
                      <div className="rounded-xl border border-gold/50 bg-gold-soft/70 px-3.5 py-2.5 text-xs text-primary-deep leading-relaxed">
                        <strong>{content.tipLabel}</strong> {topic.tip}
                      </div>
                    )}

                    {topic.ctaHref && topic.ctaLabel && (
                      <div className="pt-1">
                        <Link
                          href={topic.ctaHref}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
                        >
                          {topic.ctaLabel}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
