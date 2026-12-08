import type { Locale } from "./types";

export interface Dictionary {
  brand: {
    slogan: string;
  };
  landing: {
    nav: {
      howItWorks: string;
      features: string;
      pricing: string;
      quickDraw: string;
      faq: string;
      goToPanel: string;
      login: string;
      startFree: string;
    };
    hero: {
      badge: string;
      titlePrefix: string;
      titleItalic: string;
      titleMid: string;
      titleUnderline: string;
      titleSuffix: string;
      subtitle: string;
      ctaAuthed: string;
      ctaGuest: string;
      ctaPlanner: string;
      trust1: string;
      trust2: string;
      trust3: string;
    };
    envelope: {
      demoBadge: string;
      sealedTitle: string;
      sealedSubtitle: string;
      openButton: string;
      resetButton: string;
      revealedLabel: string;
      samplePerson: string;
      sampleRole: string;
      budgetLabel: string;
      hobbiesLabel: string;
      hobbies: string[];
      noteLabel: string;
      sampleNote: string;
    };
    steps: {
      eyebrow: string;
      heading: string;
      subheading: string;
      items: Array<{ num: string; title: string; desc: string }>;
    };
    bento: {
      eyebrow: string;
      heading: string;
      subheading: string;
      cards: {
        privacyBadge: string;
        privacyTitle: string;
        privacyDesc: string;
        privacyPoints: string[];
        envelopeBadge: string;
        envelopeTitle: string;
        envelopeDesc: string;
        smartBadge: string;
        smartTitle: string;
        smartDesc: string;
        assistantBadge: string;
        assistantTitle: string;
        assistantDesc: string;
        corporateBadge: string;
        corporateTitle: string;
        corporateDesc: string;
      };
    };
    planner: {
      eyebrow: string;
      heading: string;
      subheading: string;
      teamSizeLabel: string;
      employeesUnit: string;
      budgetLabel: string;
      eventTypeLabel: string;
      eventTypes: string[];
      estimatedTotal: string;
      recommendedPlan: string;
      savedHoursLabel: string;
      savedHoursValue: string;
      cta: string;
    };
    pricing: {
      eyebrow: string;
      heading: string;
      subheading: string;
      popularBadge: string;
      upToMembers: string;
      unlimitedMembers: string;
      customOffer: string;
      freePrice: string;
      ctaEnterprise: string;
      ctaFree: string;
      ctaPaid: string;
      plans: {
        FREE: { name: string; tagline: string; highlights: string[] };
        STARTER: { name: string; tagline: string; highlights: string[] };
        PRO: { name: string; tagline: string; highlights: string[] };
        ENTERPRISE: { name: string; tagline: string; highlights: string[] };
      };
    };
    faq: {
      eyebrow: string;
      heading: string;
      items: Array<{ q: string; a: string }>;
    };
    footer: {
      desc: string;
      ctaAuthed: string;
      ctaGuest: string;
      rights: string;
      quickDraw: string;
      kvkk: string;
      privacy: string;
    };
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    loginButton: string;
    loggingIn: string;
    registerButton: string;
    registering: string;
    noAccount: string;
    createAccountLink: string;
    haveAccount: string;
    loginLink: string;
    backHome: string;
  };
  nav: {
    overview: string;
    employeePanel: string;
    eventCenter: string;
    createEvent: string;
    employeesInvites: string;
    eventHistory: string;
    notifications: string;
    companySettings: string;
    subscription: string;
    profile: string;
    superAdmin: string;
    logout: string;
    menu: string;
    workspace: string;
    management: string;
    mobilePanel: string;
    mobileEvents: string;
    mobileNotif: string;
    mobileProfile: string;
    roles: Record<string, string>;
  };
  managerDashboard: {
    title: string;
    greetingPrefix: string;
    subtitle: string;
    newEvent: string;
    inviteTeam: string;
    kpiEmployees: string;
    kpiPendingInvites: string;
    kpiActiveEvents: string;
    kpiTotalEvents: string;
    kpiParticipants: string;
    kpiNotJoined: string;
    kpiAwaitingEvent: string;
    kpiCompletedDraws: string;
    kpiDaysLeft: string;
    kpiNoDate: string;
    featuredEvent: string;
    participationRate: string;
    manageEvent: string;
    recentEvents: string;
    allEvents: string;
    emptyEventsTitle: string;
    emptyEventsDesc: string;
    emptyEventsCta: string;
    analyticsTitle: string;
    analyticsDesc: string;
    recentInvites: string;
    recentActivity: string;
  };
  employeeDashboard: {
    title: string;
    greetingPrefix: string;
    greetingSuffix: string;
    subtitle: string;
    historyBtn: string;
    statusDrawn: string;
    statusOpen: string;
    countdownGiftDay: string;
    countdownDraw: string;
    budgetLabel: string;
    participantsLabel: string;
    eventDateLabel: string;
    openEnvelopeBtn: string;
    viewResultBtn: string;
    preferencesBtn: string;
    joinBtn: string;
    messagesBtn: string;
    giftCardBtn: string;
    communityBtn: string;
    emptyTitle: string;
    emptyDesc: string;
    otherEventsTitle: string;
    pastEventsTitle: string;
  };
  superAdmin: {
    badge: string;
    title: string;
    refresh: string;
    privacyTitle: string;
    privacyDesc: string;
    kpiUsers: string;
    kpiActive: string;
    kpiSuspended: string;
    kpiCompanies: string;
    kpiSuperAdmins: string;
    kpiPaidSubs: string;
    kpiRevenue: string;
    kpiPaidInvoices: string;
    kpiEvents: string;
    kpiDrawsDone: string;
    kpiPlanDist: string;
    tabSubscriptions: string;
    tabUsers: string;
    tabInvoices: string;
    tabAudit: string;
    searchCompanies: string;
    searchUsers: string;
    manageSub: string;
    makeSuperAdmin: string;
    revokeSuperAdmin: string;
    suspend: string;
    activate: string;
    statusActive: string;
    statusSuspended: string;
    roleSuperAdmin: string;
    roleUser: string;
  };
}

const tr: Dictionary = {
  brand: {
    slogan: "Ofiste mutluluk paylaşılır!",
  },
  landing: {
    nav: {
      howItWorks: "Nasıl Çalışır",
      features: "Özellikler",
      pricing: "Paketler",
      quickDraw: "Ücretsiz Çekiliş Yap",
      faq: "SSS",
      goToPanel: "Panele Git",
      login: "Giriş Yap",
      startFree: "Ücretsiz Başla",
    },
    hero: {
      badge: "Kurumsal Gizli Hediyeleşme Platformu",
      titlePrefix: "Şirket içi gizli hediyeleşmenin ",
      titleItalic: "en zarif",
      titleMid: " ve ",
      titleUnderline: "güvenli",
      titleSuffix: " yolu.",
      subtitle:
        "Surprillo ile birkaç dakikada yılbaşı veya ekip hediyeleşme etkinliğinizi kurun. Çalışanlarınızın hediye tercihlerini paylaşmasını sağlayın, kriptografik gizli çekilişi başlatın ve mutluluğu birlikte yaşayın.",
      ctaAuthed: "Çalışma Alanıma Git",
      ctaGuest: "Şirket Hesabı Oluştur",
      ctaPlanner: "Kurumsal Planlayıcıyı Dene",
      trust1: "KVKK & Şirket İzolasyonu",
      trust2: "Yöneticiye Bile Gizli",
      trust3: "2'den 1.000+ Çalışana",
    },
    envelope: {
      demoBadge: "Gizemli Zarf 2.0 · İnteraktif Önizleme",
      sealedTitle: "Gizemli Hediye Zarfın Hazır",
      sealedSubtitle: "Altın mühre tıkla ve eşleşmeni sürprizle keşfet",
      openButton: "Zarfı Aç",
      resetButton: "Tekrar Kapat",
      revealedLabel: "Hediye Alacağın Kişi",
      samplePerson: "Zeynep Yılmaz",
      sampleRole: "Ürün Tasarımı · İstanbul Ofisi",
      budgetLabel: "Etkinlik Bütçesi: 500 ₺ – 1.000 ₺",
      hobbiesLabel: "İlgi Alanları",
      hobbies: ["Filtre Kahve", "Seramik", "Polisiye Roman", "Kutu Oyunları"],
      noteLabel: "Kişisel Notu",
      sampleNote: "Minimalist masaüstü aksesuarları veya nitelikli kahve çekirdekleri beni çok mutlu eder!",
    },
    steps: {
      eyebrow: "4 Adımda Kusursuz Deneyim",
      heading: "Kağıt kuralara ve karmaşık Excel dosyalarına veda edin",
      subheading:
        "İK ekipleri için 3 dakikalık zahmetsiz yönetim; çalışanlar için ofiste yıllarca konuşulacak unutulmaz bir sürpriz.",
      items: [
        {
          num: "01",
          title: "Şirket Alanınızı Açın",
          desc: "Bir dakikada şirketinizi oluşturun, çalışanlarınızı güvenli davet bağlantısıyla ekleyin.",
        },
        {
          num: "02",
          title: "Etkinliği Planlayın",
          desc: "Bütçe aralığını, katılım son tarihini, yasaklı eşleşmeleri ve teslim gününü belirleyin.",
        },
        {
          num: "03",
          title: "Tercihleri Toplayın",
          desc: "Her çalışan hobilerini ve hediye notunu yalnızca kendi gizli eşleşmesine özel paylaşsın.",
        },
        {
          num: "04",
          title: "Gizemli Zarf Sürprizi",
          desc: "Kriptografik çekilişle herkes eşleşsin; çalışanlar altın mühürlü zarfı konfetiyle açsın.",
        },
      ],
    },
    bento: {
      eyebrow: "Neden Surprillo?",
      heading: "Modern ekipler için özenle tasarlanmış kurumsal hediyeleşme deneyimi",
      subheading:
        "Sıradan bir kura sitesi değil; kurumsal güvenlik, kriptografik gizlilik ve lüks kullanıcı deneyimini birleştiren gerçek bir SaaS platformu.",
      cards: {
        privacyBadge: "Kriptografik Gizlilik",
        privacyTitle: "Yönetici dahil hiç kimse eşleşmeleri göremez",
        privacyDesc:
          "Çekiliş sonuçları sunucu tarafında kilitlenir, tekrar çekiliş engellenir ve her çalışan yalnızca kendi gizli eşleşmesine erişir.",
        privacyPoints: [
          "Kendine eşleşmeyi kesin olarak engeller",
          "Önceki yıl eşleşmelerini tekrarlamaz",
          "Yasaklı eşleşme ve departman kuralları",
        ],
        envelopeBadge: "İmza Deneyim",
        envelopeTitle: "Gizemli Zarf 2.0",
        envelopeDesc:
          "Altın mühürlü açılış animasyonu ve konfeti efektiyle ofiste heyecanı zirveye taşıyın.",
        smartBadge: "Akıllı Motor",
        smartTitle: "Saniyeler içinde adil eşleştirme",
        smartDesc:
          "2 kişilik butik ekiplerden 1.000+ çalışanlı kurumsal yapılara kadar sıfır çakışmayla çalışır.",
        assistantBadge: "Hediye Asistanı & Anonim Sohbet",
        assistantTitle: "Ne alacağım derdine son",
        assistantDesc:
          "Bütçeye uygun akıllı hediye önerileri, anonim soru-cevap ve yazdırılabilir dijital hediye kartları.",
        corporateBadge: "Kurumsal Yönetim",
        corporateTitle: "Yıl boyu çalışan mutluluğu",
        corporateDesc:
          "Yılbaşı, doğum günü, bayram, hoş geldin hediyesi ve ekip sürprizlerini tek panelden yönetin.",
      },
    },
    planner: {
      eyebrow: "İnteraktif Kurumsal Planlayıcı",
      heading: "Etkinliğinizin bütçesini ve ideal paketinizi saniyeler içinde hesaplayın",
      subheading:
        "Ekip büyüklüğünüzü ve kişi başı bütçenizi seçin; toplam hediyeleşme planınızı ve İK zaman tasarrufunuzu görün.",
      teamSizeLabel: "Çalışan Sayısı",
      employeesUnit: "çalışan",
      budgetLabel: "Kişi Başı Ortalama Bütçe",
      eventTypeLabel: "Etkinlik Türü",
      eventTypes: ["Yılbaşı Secret Santa", "Doğum Günü Kulübü", "Bayram Sürprizi", "Takdir Günü"],
      estimatedTotal: "Tahmini Toplam Hediye Hacmi",
      recommendedPlan: "Önerilen Surprillo Paketi",
      savedHoursLabel: "İK Ekibine Tasarruf",
      savedHoursValue: "saat / etkinlik",
      cta: "Bu Planla Ücretsiz Başla",
    },
    pricing: {
      eyebrow: "Şeffaf Kurumsal Planlar",
      heading: "Her ölçekte ofis ve şirket için hazır",
      subheading:
        "10 çalışana kadar tamamen ücretsiz başlayın; piyasadaki en uygun kurumsal fiyatlarla ekibiniz büyüdükçe ölçeklenin.",
      popularBadge: "En Çok Tercih Edilen",
      upToMembers: "çalışana kadar",
      unlimitedMembers: "Sınırsız çalışan",
      customOffer: "Özel teklif",
      freePrice: "Ücretsiz",
      ctaEnterprise: "Kurumsal Teklif Al",
      ctaFree: "Ücretsiz Başla",
      ctaPaid: "Hemen Başla",
      plans: {
        FREE: {
          name: "Ücretsiz",
          tagline: "Küçük ekipler için tam teşekküllü gizli hediyeleşme.",
          highlights: [
            "10 çalışana kadar ücretsiz",
            "Akıllı çekiliş & Gizemli Zarf 2.0",
            "Hediye tercih formu ve teslim takibi",
            "Anonim soru-cevap mesajlaşma",
          ],
        },
        STARTER: {
          name: "Başlangıç",
          tagline: "Büyüyen ofisler için çoklu etkinlik ve toplu davet.",
          highlights: [
            "30 çalışana kadar (~23 TL/kişi)",
            "5 aktif etkinlik & tekrarlayan takvim",
            "Toplu Excel / CSV çalışan aktarımı",
            "Dijital hediye kartları & PDF",
          ],
        },
        PRO: {
          name: "Profesyonel",
          tagline: "Departman yönetimi, hediye asistanı ve yıl boyu kültür.",
          highlights: [
            "150 çalışana kadar (~11 TL/kişi)",
            "Departman bazlı kurallar & sınırsız etkinlik",
            "Akıllı hediye öneri asistanı",
            "Surprillo Community & e-Fatura desteği",
          ],
        },
        ENTERPRISE: {
          name: "Kurumsal",
          tagline: "Büyük şirketler için özel marka, yetkilendirme ve destek.",
          highlights: [
            "Sınırsız çalışan",
            "Özel marka renkleri ve logo",
            "Gelişmiş yetkilendirme ve raporlama",
            "Kurumsal destek & özel SLA",
          ],
        },
      },
    },
    faq: {
      eyebrow: "Sık Sorulan Sorular",
      heading: "Kurumların en çok merak ettikleri",
      items: [
        {
          q: "Şirket yöneticisi kimin kime çıktığını görebilir mi?",
          a: "Hayır. Surprillo gizlilik prensibi gereği çekiliş sonuçları sunucu tarafında kilitlenir ve yönetici dahil hiç kimse diğer çalışanların eşleşmelerini göremez. Her çalışan yalnızca kendi eşleşmesini görüntüler.",
        },
        {
          q: "Aynı kişiler bir önceki yıl eşleştiyse tekrar eşleşir mi?",
          a: "Algoritmamız aynı şirketteki önceki etkinlik eşleşmelerini otomatik olarak kontrol eder ve matematiksel olarak mümkün olduğu sürece hiçbir eşleşmeyi tekrarlamaz.",
        },
        {
          q: "Bazı çalışanların birbirine çıkmamasını sağlayabilir miyiz?",
          a: "Evet. Şirket yöneticisi çekiliş öncesinde etkinlik detay ekranından yasaklı eşleşme kuralları tanımlayabilir (ör. eşler veya yakın ekip yöneticileri).",
        },
        {
          q: "Hediye tercihlerimi herkes görebilir mi?",
          a: "Hayır. Hobileriniz, sevdiğiniz renkler, istediğiniz veya sevmediğiniz hediyeler yalnızca ilgili etkinlikte size hediye alacak kişiye gösterilir.",
        },
        {
          q: "Mobil cihazlarda uygulama gibi kullanabilir miyiz?",
          a: "Evet. Surprillo mobil öncelikli olarak tasarlanmıştır ve PWA (Progressive Web App) desteği sayesinde telefonunuzun ana ekranına eklenerek uygulama gibi kullanılabilir.",
        },
      ],
    },
    footer: {
      desc: "Modern şirketler için güvenli, gizli ve unutulmaz ofis içi hediyeleşme platformu.",
      ctaAuthed: "Panele Git",
      ctaGuest: "Şirket Hesabınızı Oluşturun",
      rights: "Tüm hakları saklıdır.",
      quickDraw: "Ücretsiz Çekiliş",
      kvkk: "KVKK Aydınlatma Metni",
      privacy: "Gizlilik Politikası",
    },
  },
  auth: {
    loginTitle: "Hesabınıza Giriş Yapın",
    loginSubtitle: "Surprillo çalışma alanınıza güvenle erişin.",
    registerTitle: "Ücretsiz Hesap Oluşturun",
    registerSubtitle: "Dakikalar içinde şirketiniz için gizli hediyeleşme başlatın.",
    nameLabel: "Ad Soyad",
    emailLabel: "Kurumsal E-posta",
    passwordLabel: "Parola",
    loginButton: "Giriş Yap",
    loggingIn: "Giriş yapılıyor...",
    registerButton: "Hesap Oluştur",
    registering: "Hesap oluşturuluyor...",
    noAccount: "Henüz hesabınız yok mu?",
    createAccountLink: "Ücretsiz kayıt olun",
    haveAccount: "Zaten hesabınız var mı?",
    loginLink: "Giriş yapın",
    backHome: "Ana sayfaya dön",
  },
  nav: {
    overview: "Genel Bakış",
    employeePanel: "Çalışan Paneli",
    eventCenter: "Etkinlik Merkezi",
    createEvent: "Etkinlik Oluştur",
    employeesInvites: "Çalışanlar & Davetler",
    eventHistory: "Etkinlik Geçmişi",
    notifications: "Bildirimler",
    companySettings: "Şirket Ayarları",
    subscription: "Abonelik",
    profile: "Profilim",
    superAdmin: "Süper Admin",
    logout: "Çıkış Yap",
    menu: "Menü",
    workspace: "Çalışma Alanı",
    management: "Yönetim",
    mobilePanel: "Panel",
    mobileEvents: "Etkinlikler",
    mobileNotif: "Bildirim",
    mobileProfile: "Profil",
    roles: {
      OWNER: "Şirket Sahibi",
      ADMIN: "Şirket Yöneticisi",
      HR_MANAGER: "İK Yöneticisi",
      EVENT_MANAGER: "Etkinlik Yöneticisi",
      DEPARTMENT_MANAGER: "Departman Yöneticisi",
      EMPLOYEE: "Çalışan",
    },
  },
  managerDashboard: {
    title: "Genel Bakış",
    greetingPrefix: "Hoş geldin",
    subtitle: "Şirketinin hediyeleşme etkinliklerini, katılım durumunu ve ekibini buradan yönet.",
    newEvent: "Yeni Etkinlik",
    inviteTeam: "Çalışan Davet Et",
    kpiEmployees: "Toplam Çalışan",
    kpiPendingInvites: "bekleyen davet",
    kpiActiveEvents: "Aktif Etkinlik",
    kpiTotalEvents: "toplam etkinlik",
    kpiParticipants: "Katılımcı Sayısı",
    kpiNotJoined: "kişi henüz katılmadı",
    kpiAwaitingEvent: "Aktif etkinlik bekleniyor",
    kpiCompletedDraws: "Tamamlanan Çekilişler",
    kpiDaysLeft: "gün kaldı",
    kpiNoDate: "Henüz tarih yok",
    featuredEvent: "Öne Çıkan Aktif Etkinlik",
    participationRate: "Katılım Oranı",
    manageEvent: "Etkinliği Yönet",
    recentEvents: "Son Etkinlikler",
    allEvents: "Tüm Etkinlikler",
    emptyEventsTitle: "Henüz etkinlik oluşturmadınız",
    emptyEventsDesc: "İlk ofis hediyeleşme etkinliğinizi 2 dakikada oluşturup ekibinizi davet edin.",
    emptyEventsCta: "İlk Etkinliği Oluştur",
    analyticsTitle: "Etkinlik Katılım Grafiği",
    analyticsDesc: "Son etkinliklerdeki katılımcı ve tercih doldurma sayıları",
    recentInvites: "Son Davetler",
    recentActivity: "Son Aktiviteler",
  },
  employeeDashboard: {
    title: "Çalışan Paneli",
    greetingPrefix: "Merhaba",
    greetingSuffix: "seni güzel bir sürpriz bekliyor! 🎁",
    subtitle: "Aktif hediyeleşme etkinliğini takip et, tercihlerini paylaş ve gizemli zarfını aç.",
    historyBtn: "Etkinlik Geçmişim",
    statusDrawn: "Çekiliş Tamamlandı",
    statusOpen: "Katılıma Açık",
    countdownGiftDay: "Hediye Gününe",
    countdownDraw: "Çekilişe",
    budgetLabel: "Bütçe",
    participantsLabel: "Katılımcı",
    eventDateLabel: "Hediye Günü",
    openEnvelopeBtn: "Gizemli Zarfı Aç",
    viewResultBtn: "Eşleşmemi Gör",
    preferencesBtn: "Hediye Tercihlerim",
    joinBtn: "Etkinliğe Katıl",
    messagesBtn: "Anonim Mesajlar",
    giftCardBtn: "Dijital Kart",
    communityBtn: "Topluluk",
    emptyTitle: "Şu an aktif etkinlik bulunmuyor",
    emptyDesc: "Şirket yöneticiniz yeni bir hediyeleşme etkinliği başlattığında burada görünecektir.",
    otherEventsTitle: "Diğer Aktif Etkinlikler",
    pastEventsTitle: "Geçmiş Etkinlikler",
  },
  superAdmin: {
    badge: "Süper Admin Paneli",
    title: "Kullanıcı & Abonelik Kontrol Merkezi",
    refresh: "Yenile",
    privacyTitle: "Gizlilik Koruması Aktif:",
    privacyDesc:
      "Bu panel yalnızca kullanıcı hesapları, şirket abonelikleri ve faturaları yönetmek içindir. Gizli çekiliş eşleşmeleri Süper Admin yetkisiyle dahi görüntülenemez.",
    kpiUsers: "Kullanıcılar",
    kpiActive: "aktif",
    kpiSuspended: "askıda",
    kpiCompanies: "Şirketler",
    kpiSuperAdmins: "süper admin",
    kpiPaidSubs: "Ücretli Abonelik",
    kpiRevenue: "Toplam Gelir",
    kpiPaidInvoices: "Ödenen faturalar",
    kpiEvents: "Etkinlikler",
    kpiDrawsDone: "çekiliş tamamlandı",
    kpiPlanDist: "Paket Dağılımı",
    tabSubscriptions: "Abonelikler & Şirketler",
    tabUsers: "Kullanıcılar",
    tabInvoices: "Faturalar",
    tabAudit: "Denetim Kayıtları",
    searchCompanies: "Şirket adı, slug veya sektör ara...",
    searchUsers: "Ad, e-posta veya şirket adı ara...",
    manageSub: "Aboneliği Yönet",
    makeSuperAdmin: "Süper Admin",
    revokeSuperAdmin: "Yetkiyi Al",
    suspend: "Askıya Al",
    activate: "Aktifleştir",
    statusActive: "Aktif",
    statusSuspended: "Askıda",
    roleSuperAdmin: "Süper Admin",
    roleUser: "Kullanıcı",
  },
};

const en: Dictionary = {
  brand: {
    slogan: "Happiness is shared at the office!",
  },
  landing: {
    nav: {
      howItWorks: "How It Works",
      features: "Features",
      pricing: "Pricing",
      quickDraw: "Free Quick Draw",
      faq: "FAQ",
      goToPanel: "Go to Panel",
      login: "Sign In",
      startFree: "Start Free",
    },
    hero: {
      badge: "Corporate Secret Gift Exchange Platform",
      titlePrefix: "The most ",
      titleItalic: "elegant",
      titleMid: " and ",
      titleUnderline: "secure",
      titleSuffix: " way to run office gift exchanges.",
      subtitle:
        "Launch your holiday or year-round team gift exchange in minutes with Surprillo. Collect wishlists, run cryptographically fair secret draws, and celebrate together.",
      ctaAuthed: "Open Workspace",
      ctaGuest: "Create Company Account",
      ctaPlanner: "Try Corporate Planner",
      trust1: "GDPR & Enterprise Tenant Isolation",
      trust2: "Secret Even From Admins",
      trust3: "From 2 to 1,000+ Employees",
    },
    envelope: {
      demoBadge: "Mystery Envelope 2.0 · Interactive Preview",
      sealedTitle: "Your Mystery Gift Envelope is Ready",
      sealedSubtitle: "Click the gold seal to reveal your secret match",
      openButton: "Open Envelope",
      resetButton: "Seal Again",
      revealedLabel: "You Are Gifting To",
      samplePerson: "Elena Vance",
      sampleRole: "Product Design · London Office",
      budgetLabel: "Event Budget: $25 – $50",
      hobbiesLabel: "Interests",
      hobbies: ["Pour-Over Coffee", "Ceramics", "Mystery Novels", "Board Games"],
      noteLabel: "Personal Note",
      sampleNote: "Minimalist desk accessories or specialty coffee beans would make my day!",
    },
    steps: {
      eyebrow: "Effortless in 4 Steps",
      heading: "Say goodbye to paper slips and messy spreadsheets",
      subheading:
        "3-minute setup for HR teams; a memorable surprise your employees will talk about all year.",
      items: [
        {
          num: "01",
          title: "Create Your Workspace",
          desc: "Set up your company space in a minute and invite employees via a secure link or Excel upload.",
        },
        {
          num: "02",
          title: "Plan Your Event",
          desc: "Configure budget range, join deadline, exclusion rules, and gift exchange day.",
        },
        {
          num: "03",
          title: "Collect Preferences",
          desc: "Each employee shares hobbies and gift notes visible only to their secret match.",
        },
        {
          num: "04",
          title: "Mystery Envelope Reveal",
          desc: "Run the cryptographic draw and let everyone open their gold-sealed envelope with confetti.",
        },
      ],
    },
    bento: {
      eyebrow: "Why Surprillo?",
      heading: "A refined corporate gifting experience built for modern teams",
      subheading:
        "Not just a random draw page — a real multi-tenant SaaS platform combining enterprise privacy, smart matching, and luxury UX.",
      cards: {
        privacyBadge: "Cryptographic Privacy",
        privacyTitle: "Nobody — not even admins — can see matches",
        privacyDesc:
          "Assignments are locked server-side, duplicate draws are prevented, and each employee only sees their own match.",
        privacyPoints: [
          "Strictly prevents self-matching",
          "Avoids repeating last year's pairs",
          "Supports exclusions & department rules",
        ],
        envelopeBadge: "Signature Experience",
        envelopeTitle: "Mystery Envelope 2.0",
        envelopeDesc:
          "Gold-seal reveal animation and confetti burst that turns every draw into a celebration.",
        smartBadge: "Smart Engine",
        smartTitle: "Fair matching in seconds",
        smartDesc:
          "Scales seamlessly from 2-person startups to 1,000+ employee enterprises with zero collisions.",
        assistantBadge: "Gift Assistant & Anonymous Chat",
        assistantTitle: "Never guess what to buy",
        assistantDesc:
          "Budget-aware gift ideas, anonymous Q&A messaging, and printable digital gift cards.",
        corporateBadge: "Corporate Suite",
        corporateTitle: "Year-round employee happiness",
        corporateDesc:
          "Manage Secret Santa, birthdays, holidays, onboarding gifts, and team surprises in one hub.",
      },
    },
    planner: {
      eyebrow: "Interactive Corporate Planner",
      heading: "Estimate your event budget and ideal plan in seconds",
      subheading:
        "Pick your team size and per-person budget to preview your total gifting volume and HR time saved.",
      teamSizeLabel: "Team Size",
      employeesUnit: "employees",
      budgetLabel: "Average Budget Per Person",
      eventTypeLabel: "Event Type",
      eventTypes: ["Holiday Secret Santa", "Birthday Club", "Festive Surprise", "Appreciation Day"],
      estimatedTotal: "Estimated Total Gift Volume",
      recommendedPlan: "Recommended Surprillo Plan",
      savedHoursLabel: "HR Time Saved",
      savedHoursValue: "hrs / event",
      cta: "Start Free With This Plan",
    },
    pricing: {
      eyebrow: "Transparent Corporate Plans",
      heading: "Ready for offices and companies of every size",
      subheading:
        "Start free for up to 10 employees; scale affordably with transparent annual and single-event options.",
      popularBadge: "Most Popular",
      upToMembers: "employees max",
      unlimitedMembers: "Unlimited employees",
      customOffer: "Custom quote",
      freePrice: "Free",
      ctaEnterprise: "Request Quote",
      ctaFree: "Start Free",
      ctaPaid: "Get Started",
      plans: {
        FREE: {
          name: "Free",
          tagline: "Full-featured secret gift exchange for small teams.",
          highlights: [
            "Free up to 10 employees",
            "Smart matching & Mystery Envelope 2.0",
            "Wishlists & gift delivery tracking",
            "Anonymous Q&A messaging",
          ],
        },
        STARTER: {
          name: "Starter",
          tagline: "Multi-event management and bulk invites for growing offices.",
          highlights: [
            "Up to 30 employees",
            "5 active events & recurring schedule",
            "Bulk Excel / CSV employee import",
            "Digital gift cards & printable PDF",
          ],
        },
        PRO: {
          name: "Professional",
          tagline: "Department rules, gift assistant, and year-round culture.",
          highlights: [
            "Up to 150 employees",
            "Department rules & unlimited events",
            "Smart gift suggestion assistant",
            "Surprillo Community & priority invoicing",
          ],
        },
        ENTERPRISE: {
          name: "Enterprise",
          tagline: "Custom branding, advanced RBAC, and dedicated support.",
          highlights: [
            "Unlimited employees",
            "Custom brand colors & logo",
            "Advanced role permissions & reporting",
            "Dedicated corporate support & SLA",
          ],
        },
      },
    },
    faq: {
      eyebrow: "Frequently Asked Questions",
      heading: "What companies ask most",
      items: [
        {
          q: "Can company admins see who matched with whom?",
          a: "No. By design, draw results are locked server-side and nobody — including company admins or Super Admins — can view other employees' secret matches.",
        },
        {
          q: "Will people get matched with the same person as last year?",
          a: "Our smart matching engine checks previous event history in your company and avoids repeating past pairs whenever mathematically possible.",
        },
        {
          q: "Can we prevent specific employees from matching each other?",
          a: "Yes. Event managers can define exclusion pairs before running the draw (such as spouses or direct managers).",
        },
        {
          q: "Are my gift preferences visible to everyone?",
          a: "No. Your hobbies, favorite colors, wishlist items, and dislikes are shown exclusively to the person gifting to you in that event.",
        },
        {
          q: "Can we use it like a mobile app?",
          a: "Yes. Surprillo is mobile-first and supports PWA installation so employees can add it directly to their home screen.",
        },
      ],
    },
    footer: {
      desc: "The secure, private, and memorable corporate gift exchange platform for modern companies.",
      ctaAuthed: "Go to Panel",
      ctaGuest: "Create Your Company Account",
      rights: "All rights reserved.",
      quickDraw: "Free Quick Draw",
      kvkk: "Data Protection",
      privacy: "Privacy Policy",
    },
  },
  auth: {
    loginTitle: "Sign In to Your Account",
    loginSubtitle: "Access your Surprillo workspace securely.",
    registerTitle: "Create a Free Account",
    registerSubtitle: "Launch your company's secret gift exchange in minutes.",
    nameLabel: "Full Name",
    emailLabel: "Work Email",
    passwordLabel: "Password",
    loginButton: "Sign In",
    loggingIn: "Signing in...",
    registerButton: "Create Account",
    registering: "Creating account...",
    noAccount: "Don't have an account yet?",
    createAccountLink: "Sign up free",
    haveAccount: "Already have an account?",
    loginLink: "Sign in",
    backHome: "Back to home",
  },
  nav: {
    overview: "Overview",
    employeePanel: "Employee Panel",
    eventCenter: "Event Center",
    createEvent: "Create Event",
    employeesInvites: "Employees & Invites",
    eventHistory: "Event History",
    notifications: "Notifications",
    companySettings: "Company Settings",
    subscription: "Subscription",
    profile: "My Profile",
    superAdmin: "Super Admin",
    logout: "Sign Out",
    menu: "Menu",
    workspace: "Workspace",
    management: "Management",
    mobilePanel: "Panel",
    mobileEvents: "Events",
    mobileNotif: "Alerts",
    mobileProfile: "Profile",
    roles: {
      OWNER: "Company Owner",
      ADMIN: "Company Admin",
      HR_MANAGER: "HR Manager",
      EVENT_MANAGER: "Event Manager",
      DEPARTMENT_MANAGER: "Department Manager",
      EMPLOYEE: "Employee",
    },
  },
  managerDashboard: {
    title: "Overview",
    greetingPrefix: "Welcome",
    subtitle: "Manage your company's gifting events, participation rates, and team from one place.",
    newEvent: "New Event",
    inviteTeam: "Invite Employees",
    kpiEmployees: "Total Employees",
    kpiPendingInvites: "pending invites",
    kpiActiveEvents: "Active Events",
    kpiTotalEvents: "total events",
    kpiParticipants: "Participants",
    kpiNotJoined: "not joined yet",
    kpiAwaitingEvent: "Waiting for active event",
    kpiCompletedDraws: "Completed Draws",
    kpiDaysLeft: "days left",
    kpiNoDate: "No date yet",
    featuredEvent: "Featured Active Event",
    participationRate: "Participation Rate",
    manageEvent: "Manage Event",
    recentEvents: "Recent Events",
    allEvents: "All Events",
    emptyEventsTitle: "No events created yet",
    emptyEventsDesc: "Create your first office gift exchange in 2 minutes and invite your team.",
    emptyEventsCta: "Create First Event",
    analyticsTitle: "Event Participation Chart",
    analyticsDesc: "Participants and wishlist completion across recent events",
    recentInvites: "Recent Invitations",
    recentActivity: "Recent Activity",
  },
  employeeDashboard: {
    title: "Employee Panel",
    greetingPrefix: "Hello",
    greetingSuffix: "a wonderful surprise awaits you! 🎁",
    subtitle: "Track your active gift exchange, share your preferences, and open your mystery envelope.",
    historyBtn: "My Event History",
    statusDrawn: "Draw Completed",
    statusOpen: "Open to Join",
    countdownGiftDay: "Until Gift Day",
    countdownDraw: "Until Draw",
    budgetLabel: "Budget",
    participantsLabel: "Participants",
    eventDateLabel: "Gift Day",
    openEnvelopeBtn: "Open Mystery Envelope",
    viewResultBtn: "View My Match",
    preferencesBtn: "My Gift Preferences",
    joinBtn: "Join Event",
    messagesBtn: "Anonymous Chat",
    giftCardBtn: "Digital Card",
    communityBtn: "Community",
    emptyTitle: "No active events right now",
    emptyDesc: "When your company admin launches a new gift exchange, it will appear here.",
    otherEventsTitle: "Other Active Events",
    pastEventsTitle: "Past Events",
  },
  superAdmin: {
    badge: "Super Admin Panel",
    title: "User & Subscription Control Center",
    refresh: "Refresh",
    privacyTitle: "Privacy Protection Active:",
    privacyDesc:
      "This panel is strictly for managing user accounts, company subscriptions, and invoices. Secret gift draw assignments cannot be viewed even with Super Admin privileges.",
    kpiUsers: "Users",
    kpiActive: "active",
    kpiSuspended: "suspended",
    kpiCompanies: "Companies",
    kpiSuperAdmins: "super admins",
    kpiPaidSubs: "Paid Subscriptions",
    kpiRevenue: "Total Revenue",
    kpiPaidInvoices: "Paid invoices",
    kpiEvents: "Events",
    kpiDrawsDone: "draws completed",
    kpiPlanDist: "Plan Distribution",
    tabSubscriptions: "Subscriptions & Companies",
    tabUsers: "Users",
    tabInvoices: "Invoices",
    tabAudit: "Audit Logs",
    searchCompanies: "Search company name, slug, or industry...",
    searchUsers: "Search name, email, or company...",
    manageSub: "Manage Subscription",
    makeSuperAdmin: "Make Super Admin",
    revokeSuperAdmin: "Revoke Role",
    suspend: "Suspend",
    activate: "Activate",
    statusActive: "Active",
    statusSuspended: "Suspended",
    roleSuperAdmin: "Super Admin",
    roleUser: "User",
  },
};

const de: Dictionary = {
  brand: {
    slogan: "Freude wird im Büro geteilt!",
  },
  landing: {
    nav: {
      howItWorks: "So funktioniert's",
      features: "Funktionen",
      pricing: "Preise",
      quickDraw: "Kostenlose Auslosung",
      faq: "FAQ",
      goToPanel: "Zum Panel",
      login: "Anmelden",
      startFree: "Kostenlos starten",
    },
    hero: {
      badge: "Plattform für geheimes Firmen-Wichteln",
      titlePrefix: "Der ",
      titleItalic: "eleganteste",
      titleMid: " und ",
      titleUnderline: "sicherste",
      titleSuffix: " Weg für Geschenke im Büro.",
      subtitle:
        "Starten Sie mit Surprillo in wenigen Minuten Ihr Weihnachts- oder Team-Wichteln. Sammeln Sie Wunschlisten, führen Sie eine kryptografisch faire Auslosung durch und teilen Sie Freude im Team.",
      ctaAuthed: "Arbeitsbereich öffnen",
      ctaGuest: "Firmenkonto erstellen",
      ctaPlanner: "Firmenplaner testen",
      trust1: "DSGVO / KVKK & Mandantentrennung",
      trust2: "Selbst für Admins geheim",
      trust3: "Von 2 bis 1.000+ Mitarbeitenden",
    },
    envelope: {
      demoBadge: "Geheimnisvoller Umschlag 2.0 · Live-Vorschau",
      sealedTitle: "Dein geheimer Umschlag ist bereit",
      sealedSubtitle: "Klicke auf das Goldsiegel und entdecke dein Match",
      openButton: "Umschlag öffnen",
      resetButton: "Wieder schließen",
      revealedLabel: "Du beschenkst",
      samplePerson: "Lena Weber",
      sampleRole: "Produktdesign · Büro Berlin",
      budgetLabel: "Event-Budget: 25 € – 50 €",
      hobbiesLabel: "Interessen",
      hobbies: ["Filterkaffee", "Keramik", "Krimis", "Brettspiele"],
      noteLabel: "Persönliche Notiz",
      sampleNote: "Minimalistische Schreibtisch-Accessoires oder Spezialitätenkaffee freuen mich sehr!",
    },
    steps: {
      eyebrow: "Mühelos in 4 Schritten",
      heading: "Verabschieden Sie sich von Zetteln und Excel-Listen",
      subheading:
        "3 Minuten Einrichtung für HR-Teams; eine unvergessliche Überraschung für die gesamte Belegschaft.",
      items: [
        {
          num: "01",
          title: "Firmenbereich anlegen",
          desc: "Erstellen Sie Ihr Firmenkonto in einer Minute und laden Sie Ihr Team per Link oder Excel ein.",
        },
        {
          num: "02",
          title: "Event planen",
          desc: "Legen Sie Budget, Anmeldeschluss, Ausschlussregeln und den Geschenketag fest.",
        },
        {
          num: "03",
          title: "Wünsche sammeln",
          desc: "Jedes Teammitglied teilt Hobbys und Geschenkideen exklusiv für seinen geheimen Wichtel.",
        },
        {
          num: "04",
          title: "Geheimnisvoller Umschlag",
          desc: "Kryptografische Auslosung starten und den goldversiegelten Umschlag mit Konfetti öffnen.",
        },
      ],
    },
    bento: {
      eyebrow: "Warum Surprillo?",
      heading: "Ein stilvolles Firmen-Geschenkeerlebnis für moderne Teams",
      subheading:
        "Keine einfache Los-Webseite, sondern eine echte SaaS-Plattform mit Datensicherheit, smarter Zuordnung und Premium-Design.",
      cards: {
        privacyBadge: "Kryptografischer Datenschutz",
        privacyTitle: "Niemand — nicht einmal Admins — sieht die Zuordnungen",
        privacyDesc:
          "Auslosungen werden serverseitig versiegelt, Mehrfachziehungen blockiert und jeder sieht nur sein eigenes Match.",
        privacyPoints: [
          "Verhindert zuverlässig Selbstzuordnungen",
          "Vermeidet Wiederholungen aus dem Vorjahr",
          "Ausschluss- & Abteilungsregeln inklusive",
        ],
        envelopeBadge: "Signature-Erlebnis",
        envelopeTitle: "Geheimnisvoller Umschlag 2.0",
        envelopeDesc:
          "Goldsiegel-Animation und Konfetti-Effekt machen jede Auslosung zum Highlight.",
        smartBadge: "Smart-Engine",
        smartTitle: "Faire Zuordnung in Sekunden",
        smartDesc:
          "Skaliert reibungslos von 2-Personen-Teams bis zu Unternehmen mit über 1.000 Mitarbeitenden.",
        assistantBadge: "Geschenk-Assistent & Anonymer Chat",
        assistantTitle: "Nie wieder ratlos bei der Geschenkwahl",
        assistantDesc:
          "Budgetgerechte Geschenkideen, anonyme Rückfragen und druckbare digitale Grußkarten.",
        corporateBadge: "Unternehmensverwaltung",
        corporateTitle: "Mitarbeiterfreude das ganze Jahr",
        corporateDesc:
          "Verwalten Sie Wichteln, Geburtstage, Feiertage, Willkommenspakete und Team-Überraschungen zentral.",
      },
    },
    planner: {
      eyebrow: "Interaktiver Firmenplaner",
      heading: "Berechnen Sie Event-Budget und idealen Tarif in Sekunden",
      subheading:
        "Wählen Sie Teamgröße und Budget pro Person für eine sofortige Übersicht zu Volumen und HR-Zeitersparnis.",
      teamSizeLabel: "Teamgröße",
      employeesUnit: "Mitarbeitende",
      budgetLabel: "Durchschnittliches Budget pro Person",
      eventTypeLabel: "Event-Typ",
      eventTypes: ["Weihnachts-Wichteln", "Geburtstags-Club", "Festtags-Überraschung", "Wertschätzungstag"],
      estimatedTotal: "Geschätztes Gesamtvolumen",
      recommendedPlan: "Empfohlener Surprillo Tarif",
      savedHoursLabel: "HR-Zeitersparnis",
      savedHoursValue: "Std. / Event",
      cta: "Mit diesem Plan kostenlos starten",
    },
    pricing: {
      eyebrow: "Transparente Firmentarife",
      heading: "Bereit für Büros und Unternehmen jeder Größe",
      subheading:
        "Bis zu 10 Mitarbeitende dauerhaft kostenlos starten; bei Wachstum flexibel und fair erweitern.",
      popularBadge: "Am beliebtesten",
      upToMembers: "Mitarbeitende max.",
      unlimitedMembers: "Unbegrenzte Mitarbeitende",
      customOffer: "Individuelles Angebot",
      freePrice: "Kostenlos",
      ctaEnterprise: "Angebot anfordern",
      ctaFree: "Kostenlos starten",
      ctaPaid: "Jetzt starten",
      plans: {
        FREE: {
          name: "Kostenlos",
          tagline: "Vollständiges geheimes Wichteln für kleine Teams.",
          highlights: [
            "Kostenlos bis 10 Mitarbeitende",
            "Smart-Matching & Umschlag 2.0",
            "Wunschlisten & Lieferstatus",
            "Anonyme Fragen & Antworten",
          ],
        },
        STARTER: {
          name: "Starter",
          tagline: "Mehrere Events und Excel-Import für wachsende Büros.",
          highlights: [
            "Bis zu 30 Mitarbeitende",
            "5 aktive Events & Serien-Kalender",
            "Excel / CSV-Mitarbeiterimport",
            "Digitale Grußkarten & PDF",
          ],
        },
        PRO: {
          name: "Professional",
          tagline: "Abteilungsregeln, Geschenk-Assistent & Teamkultur.",
          highlights: [
            "Bis zu 150 Mitarbeitende",
            "Abteilungsregeln & unbegrenzte Events",
            "Smarter Geschenk-Assistent",
            "Surprillo Community & Firmenrechnung",
          ],
        },
        ENTERPRISE: {
          name: "Enterprise",
          tagline: "Eigenes Branding, Rollenrechte und persönlicher Support.",
          highlights: [
            "Unbegrenzte Mitarbeitende",
            "Eigene Markenfarben & Logo",
            "Erweiterte Rollen & Berichte",
            "Dedizierter Firmen-Support & SLA",
          ],
        },
      },
    },
    faq: {
      eyebrow: "Häufig gestellte Fragen",
      heading: "Was Unternehmen am häufigsten fragen",
      items: [
        {
          q: "Können Firmen-Admins sehen, wer wen gezogen hat?",
          a: "Nein. Aus Datenschutzgründen werden alle Ergebnisse serverseitig versiegelt — weder Firmen-Admins noch Super-Admins können fremde Zuordnungen einsehen.",
        },
        {
          q: "Werden dieselben Personen wie im Vorjahr erneut zugelost?",
          a: "Unser Algorithmus prüft automatisch frühere Events Ihres Unternehmens und vermeidet Wiederholungen, solange es mathematisch möglich ist.",
        },
        {
          q: "Können bestimmte Paarungen ausgeschlossen werden?",
          a: "Ja. Event-Manager können vor der Auslosung Ausschlussregeln definieren (z. B. Ehepartner oder direkte Vorgesetzte).",
        },
        {
          q: "Sind meine Geschenkwünsche für alle sichtbar?",
          a: "Nein. Ihre Hobbys, Lieblingsfarben und Hinweise sieht ausschließlich die Person, die Sie im jeweiligen Event beschenkt.",
        },
        {
          q: "Funktioniert die Plattform wie eine mobile App?",
          a: "Ja. Surprillo ist Mobile-First gestaltet und lässt sich per PWA direkt auf dem Smartphone-Startbildschirm installieren.",
        },
      ],
    },
    footer: {
      desc: "Die sichere, vertrauliche und unvergessliche Plattform für Firmen-Geschenke.",
      ctaAuthed: "Zum Panel",
      ctaGuest: "Firmenkonto erstellen",
      rights: "Alle Rechte vorbehalten.",
      quickDraw: "Kostenlose Auslosung",
      kvkk: "Datenschutz (KVKK)",
      privacy: "Datenschutzerklärung",
    },
  },
  auth: {
    loginTitle: "Bei Ihrem Konto anmelden",
    loginSubtitle: "Greifen Sie sicher auf Ihren Surprillo Bereich zu.",
    registerTitle: "Kostenloses Konto erstellen",
    registerSubtitle: "Starten Sie in wenigen Minuten das Wichteln in Ihrer Firma.",
    nameLabel: "Vor- und Nachname",
    emailLabel: "Geschäftliche E-Mail",
    passwordLabel: "Passwort",
    loginButton: "Anmelden",
    loggingIn: "Wird angemeldet...",
    registerButton: "Konto erstellen",
    registering: "Konto wird erstellt...",
    noAccount: "Noch kein Konto?",
    createAccountLink: "Kostenlos registrieren",
    haveAccount: "Bereits ein Konto?",
    loginLink: "Anmelden",
    backHome: "Zur Startseite",
  },
  nav: {
    overview: "Übersicht",
    employeePanel: "Mitarbeiter-Panel",
    eventCenter: "Event-Zentrale",
    createEvent: "Event erstellen",
    employeesInvites: "Team & Einladungen",
    eventHistory: "Event-Verlauf",
    notifications: "Benachrichtigungen",
    companySettings: "Firmeneinstellungen",
    subscription: "Abonnement",
    profile: "Mein Profil",
    superAdmin: "Super-Admin",
    logout: "Abmelden",
    menu: "Menü",
    workspace: "Arbeitsbereich",
    management: "Verwaltung",
    mobilePanel: "Panel",
    mobileEvents: "Events",
    mobileNotif: "Hinweise",
    mobileProfile: "Profil",
    roles: {
      OWNER: "Inhaber",
      ADMIN: "Firmen-Admin",
      HR_MANAGER: "HR-Manager",
      EVENT_MANAGER: "Event-Manager",
      DEPARTMENT_MANAGER: "Abteilungsleiter",
      EMPLOYEE: "Mitarbeitender",
    },
  },
  managerDashboard: {
    title: "Übersicht",
    greetingPrefix: "Willkommen",
    subtitle: "Verwalten Sie alle Firmen-Events, Teilnahmequoten und Ihr Team an einem Ort.",
    newEvent: "Neues Event",
    inviteTeam: "Team einladen",
    kpiEmployees: "Mitarbeitende gesamt",
    kpiPendingInvites: "offene Einladungen",
    kpiActiveEvents: "Aktive Events",
    kpiTotalEvents: "Events gesamt",
    kpiParticipants: "Teilnehmende",
    kpiNotJoined: "noch nicht beigetreten",
    kpiAwaitingEvent: "Wartet auf aktives Event",
    kpiCompletedDraws: "Abgeschlossene Ziehungen",
    kpiDaysLeft: "Tage übrig",
    kpiNoDate: "Noch kein Datum",
    featuredEvent: "Aktuelles Haupt-Event",
    participationRate: "Teilnahmequote",
    manageEvent: "Event verwalten",
    recentEvents: "Letzte Events",
    allEvents: "Alle Events",
    emptyEventsTitle: "Noch keine Events erstellt",
    emptyEventsDesc: "Erstellen Sie Ihr erstes Büro-Wichteln in 2 Minuten und laden Sie Ihr Team ein.",
    emptyEventsCta: "Erstes Event erstellen",
    analyticsTitle: "Event-Teilnahmestatistik",
    analyticsDesc: "Teilnehmende und ausgefüllte Wunschlisten der letzten Events",
    recentInvites: "Letzte Einladungen",
    recentActivity: "Letzte Aktivitäten",
  },
  employeeDashboard: {
    title: "Mitarbeiter-Panel",
    greetingPrefix: "Hallo",
    greetingSuffix: "eine tolle Überraschung wartet auf dich! 🎁",
    subtitle: "Verfolge dein aktives Event, teile deine Wünsche und öffne deinen geheimen Umschlag.",
    historyBtn: "Mein Event-Verlauf",
    statusDrawn: "Auslosung abgeschlossen",
    statusOpen: "Offen für Teilnahme",
    countdownGiftDay: "Bis zum Geschenketag",
    countdownDraw: "Bis zur Auslosung",
    budgetLabel: "Budget",
    participantsLabel: "Teilnehmende",
    eventDateLabel: "Geschenketag",
    openEnvelopeBtn: "Geheimen Umschlag öffnen",
    viewResultBtn: "Mein Match ansehen",
    preferencesBtn: "Meine Geschenkwünsche",
    joinBtn: "Am Event teilnehmen",
    messagesBtn: "Anonymer Chat",
    giftCardBtn: "Digitale Karte",
    communityBtn: "Community",
    emptyTitle: "Derzeit kein aktives Event",
    emptyDesc: "Sobald Ihr Firmen-Admin ein neues Event startet, erscheint es hier.",
    otherEventsTitle: "Weitere aktive Events",
    pastEventsTitle: "Vergangene Events",
  },
  superAdmin: {
    badge: "Super-Admin-Panel",
    title: "Benutzer- & Abonnement-Zentrale",
    refresh: "Aktualisieren",
    privacyTitle: "Datenschutz aktiv:",
    privacyDesc:
      "Dieses Panel dient ausschließlich der Verwaltung von Konten, Abonnements und Rechnungen. Geheime Wichtel-Zuordnungen sind selbst für Super-Admins unsichtbar.",
    kpiUsers: "Benutzer",
    kpiActive: "aktiv",
    kpiSuspended: "gesperrt",
    kpiCompanies: "Unternehmen",
    kpiSuperAdmins: "Super-Admins",
    kpiPaidSubs: "Bezahlte Abos",
    kpiRevenue: "Gesamtumsatz",
    kpiPaidInvoices: "Bezahlte Rechnungen",
    kpiEvents: "Events",
    kpiDrawsDone: "Ziehungen fertig",
    kpiPlanDist: "Tarifverteilung",
    tabSubscriptions: "Abonnements & Firmen",
    tabUsers: "Benutzer",
    tabInvoices: "Rechnungen",
    tabAudit: "Prüfprotokoll",
    searchCompanies: "Firmenname, Slug oder Branche suchen...",
    searchUsers: "Name, E-Mail oder Firma suchen...",
    manageSub: "Abo verwalten",
    makeSuperAdmin: "Super-Admin",
    revokeSuperAdmin: "Rechte entziehen",
    suspend: "Sperren",
    activate: "Aktivieren",
    statusActive: "Aktiv",
    statusSuspended: "Gesperrt",
    roleSuperAdmin: "Super-Admin",
    roleUser: "Benutzer",
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { tr, en, de };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}
