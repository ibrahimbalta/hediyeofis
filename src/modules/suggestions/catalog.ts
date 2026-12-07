export interface CatalogItem {
  id: string;
  title: string;
  description: string;
  minPrice: number;
  maxPrice: number;
  tags: string[];
}

export const GIFT_CATALOG: CatalogItem[] = [
  { id: "kahve-cekirdek", title: "Nitelikli Filtre Kahve Seti", description: "Farklı yörelerden taze kavrulmuş çekirdek kahve tadım paketi.", minPrice: 250, maxPrice: 750, tags: ["kahve", "icecek", "ofis"] },
  { id: "v60-set", title: "V60 Pour-Over Demleme Seti", description: "Cam karaf, seramik dripper ve filtre kağıdıyla ofiste nitelikli kahve keyfi.", minPrice: 600, maxPrice: 1600, tags: ["kahve", "icecek", "mutfak"] },
  { id: "termos-kupa", title: "Çift Cidarlı Paslanmaz Termos Kupa", description: "Sıcak içecekleri saatlerce koruyan sızdırmaz ofis termosu.", minPrice: 350, maxPrice: 1200, tags: ["kahve", "cay", "ofis", "seyahat", "kamp"] },
  { id: "bitki-cayi", title: "Özel Harman Bitki Çayı & Demlik Seti", description: "Doğal yaprak çaylar ve cam süzgeçli kupa.", minPrice: 250, maxPrice: 650, tags: ["cay", "icecek", "ofis", "dekor"] },
  { id: "french-press", title: "Minimalist French Press", description: "Isıya dayanıklı borosilikat cam ve bambu detaylı kahve/çay demleyici.", minPrice: 300, maxPrice: 800, tags: ["kahve", "cay", "mutfak"] },
  { id: "roman-seti", title: "Çağdaş Edebiyat Kitap Seçkisi", description: "Özenle seçilmiş ciltli roman ve şık metal kitap ayracı.", minPrice: 200, maxPrice: 600, tags: ["kitap", "kirtasiye"] },
  { id: "kitap-lambasi", title: "Şarjlı Kitap Okuma Lambası", description: "Göz yormayan sıcak ışıklı, klipsli taşınabilir okuma lambası.", minPrice: 250, maxPrice: 600, tags: ["kitap", "teknoloji", "ev"] },
  { id: "kitap-destegi", title: "Metal Tasarım Kitap Tutucu", description: "Kütüphane ve çalışma masası için minimal geometrik kitap desteği.", minPrice: 300, maxPrice: 850, tags: ["kitap", "dekor", "ofis"] },
  { id: "kutu-oyunu", title: "Strateji & Parti Kutu Oyunu", description: "Arkadaş gruplarıyla keyifli akşamlar için ödüllü masa oyunu.", minPrice: 450, maxPrice: 1500, tags: ["oyun", "sosyal"] },
  { id: "ahsap-satranc", title: "Ceviz Ahşap Satranç / Tavla Takımı", description: "Klasik masa oyunlarını sevenler için şık ahşap takım.", minPrice: 650, maxPrice: 1800, tags: ["oyun", "dekor"] },
  { id: "puzzle-1000", title: "1000 Parça Sanat Temalı Puzzle", description: "Zihin dinlendiren illüstrasyonlu koleksiyon puzzle.", minPrice: 250, maxPrice: 600, tags: ["oyun", "sanat", "ev"] },
  { id: "noktali-defter", title: "Deri Kapaklı Noktalı Ajanda & Dolma Kalem", description: "Kalın krem sayfalı not defteri ve kaliteli roller/dolma kalem.", minPrice: 300, maxPrice: 950, tags: ["kirtasiye", "ofis", "kitap"] },
  { id: "masa-duzenleyici", title: "Ahşap Masaüstü Düzenleyici", description: "Telefon, kalem ve notluk için modüler doğal ahşap organizer.", minPrice: 400, maxPrice: 1100, tags: ["ofis", "kirtasiye", "dekor"] },
  { id: "kablosuz-sarj", title: "Manyetik Kablosuz Şarj Standı", description: "Masaüstünde kablo karmaşasını bitiren hızlı şarj istasyonu.", minPrice: 550, maxPrice: 1600, tags: ["teknoloji", "ofis"] },
  { id: "powerbank", title: "İnce Hızlı Şarj Powerbank (10.000 mAh)", description: "Gün boyu ve seyahatlerde pratik taşınabilir şarj cihazı.", minPrice: 500, maxPrice: 1400, tags: ["teknoloji", "seyahat"] },
  { id: "bluetooth-hoparlor", title: "Kompakt Bluetooth Hoparlör", description: "Su sıçramasına dayanıklı, güçlü ses veren taşınabilir hoparlör.", minPrice: 700, maxPrice: 2200, tags: ["muzik", "teknoloji", "kamp", "seyahat"] },
  { id: "plak-album", title: "Klasik / Caz Vinil Plak", description: "Koleksiyonluk özel baskı plak albümü.", minPrice: 600, maxPrice: 1600, tags: ["muzik", "sanat"] },
  { id: "kulaklik-standi", title: "Alüminyum Kulaklık Standı", description: "Çalışma masasına düzen katan minimal kulaklık askısı.", minPrice: 300, maxPrice: 800, tags: ["muzik", "teknoloji", "ofis", "konsol"] },
  { id: "sukulent-teraryum", title: "El Yapımı Seramik Saksıda Sukulent Seti", description: "Bakımı kolay, çalışma masasına canlılık katan doğal bitki seti.", minPrice: 200, maxPrice: 650, tags: ["bitki", "dekor", "ofis"] },
  { id: "bitki-sulama", title: "Pirinç / Bakır Bitki Sulama Kabı", description: "Ev bitkileriyle ilgilenenler için dekoratif sulama ibriği.", minPrice: 350, maxPrice: 900, tags: ["bitki", "dekor", "ev"] },
  { id: "yoga-mati", title: "Kaymaz Mantar / TPE Yoga Matı", description: "Taşıma askılı, eklem dostu spor ve esneme matı.", minPrice: 500, maxPrice: 1400, tags: ["yoga", "spor"] },
  { id: "spor-matara", title: "BPA'sız İzolasyonlu Spor Matarası", description: "Spor salonu ve doğa yürüyüşleri için hafif metal matara.", minPrice: 300, maxPrice: 900, tags: ["spor", "yoga", "kamp"] },
  { id: "direnc-bandi", title: "Kumaş Direnç Bandı & Atlama İpi Seti", description: "Evde ve seyahatte pratik antrenman kiti.", minPrice: 250, maxPrice: 700, tags: ["spor", "yoga"] },
  { id: "kamp-feneri", title: "Şarjlı Retro Kamp Feneri", description: "Kısılabilir sıcak ışıklı, uzun ömürlü doğa ve balkon feneri.", minPrice: 400, maxPrice: 1100, tags: ["kamp", "seyahat", "dekor"] },
  { id: "emaye-kupa", title: "Doğa Temalı Emaye Kamp Kupası", description: "Hafif, dayanıklı ve nostaljik tasarımlı açık hava kupası.", minPrice: 200, maxPrice: 500, tags: ["kamp", "kahve", "cay"] },
  { id: "seyahat-organizer", title: "Su Geçirmez Kablo & Seyahat Çantası", description: "Şarj aleti, pasaport ve aksesuarlar için düzenli seyahat kiti.", minPrice: 300, maxPrice: 900, tags: ["seyahat", "teknoloji", "ofis"] },
  { id: "boyun-yastigi", title: "Visco Seyahat Boyun Yastığı & Göz Bandı", description: "Uzun uçuş ve yolculuklarda konforlu uyku seti.", minPrice: 300, maxPrice: 800, tags: ["seyahat", "ev"] },
  { id: "soya-mumu", title: "Doğal Soya Wax Kokulu Mum & Tütsülük", description: "El dökümü, uzun yanma süreli doğal esanslı ev mumu.", minPrice: 250, maxPrice: 750, tags: ["dekor", "ev", "mum", "yoga"] },
  { id: "oda-kokusu", title: "Bambu Çubuklu Doğal Oda Kokusu", description: "Sedir, bergamot veya lavanta notalı şık cam şişe difüzör.", minPrice: 300, maxPrice: 850, tags: ["dekor", "ev", "parfum"] },
  { id: "el-yapimi-cikolata", title: "Artizan Belçika Çikolata Kutusu", description: "Özel tasarım kutuda el yapımı trüf ve pralin seçkisi.", minPrice: 300, maxPrice: 950, tags: ["mutfak", "tatli", "cikolata"] },
  { id: "gurme-baharat", title: "Dünya Mutfakları Gurme Baharat Seti", description: "Yemek yapmayı sevenler için özel harman cam kavanoz seti.", minPrice: 300, maxPrice: 850, tags: ["mutfak", "yemek"] },
  { id: "zeytinyagi-set", title: "Erken Hasat Soğuk Sıkım Zeytinyağı & Sos Seti", description: "Gurme lezzetleri sevenler için hediyelik şişede doğal seçki.", minPrice: 450, maxPrice: 1200, tags: ["mutfak", "yemek"] },
  { id: "suluboya-seti", title: "12'li Sanatçı Suluboya & Eskiz Defteri", description: "Çizim ve boyama tutkunları için taşınabilir sanat kiti.", minPrice: 350, maxPrice: 1000, tags: ["sanat", "kirtasiye"] },
  { id: "seramik-workshop", title: "Evde Seramik / Kil Şekillendirme Kiti", description: "Hava ile kuruyan kil, şekillendirme aletleri ve boyalar.", minPrice: 400, maxPrice: 950, tags: ["sanat", "ev", "dekor"] },
  { id: "polaroid-album", title: "Keten Kapaklı Fotoğraf Albümü & Askı Seti", description: "Anıları saklamak için minimalist keten albüm.", minPrice: 300, maxPrice: 800, tags: ["fotograf", "dekor", "seyahat"] },
  { id: "telefon-tripod", title: "Esnek Mini Tripod & Bluetooth Deklanşör", description: "Mobil fotoğrafçılık ve video çekimi için pratik aksesuar.", minPrice: 300, maxPrice: 850, tags: ["fotograf", "teknoloji", "seyahat"] },
  { id: "sinema-afis", title: "Çerçeveli Minimalist Film Posteri", description: "Kült filmlerden ilham alan modern tipografik duvar baskısı.", minPrice: 300, maxPrice: 850, tags: ["film", "dekor", "sanat"] },
  { id: "misir-kovasi", title: "Evde Sinema Keyfi Seti", description: "Gurme patlamış mısır çekirdekleri, baharatlar ve büyük kase.", minPrice: 250, maxPrice: 650, tags: ["film", "mutfak", "ev"] },
  { id: "desk-mat", title: "Vegan Deri / Keçe Geniş Masa Matı", description: "Klavye ve fare için sıcak dokulu, su itici çalışma matı.", minPrice: 350, maxPrice: 950, tags: ["ofis", "teknoloji", "konsol"] },
  { id: "rgb-isik-bar", title: "Monitör Üstü Göz Koruyucu LED Bar", description: "Ekran parlaması yapmayan ayarlanabilir masa aydınlatması.", minPrice: 650, maxPrice: 1800, tags: ["teknoloji", "ofis", "konsol"] },
  { id: "kasmir-atki", title: "Yumuşak Yün Karışımlı Şal / Atkı", description: "Kış ayları için zarif dokulu, zamansız aksesuar.", minPrice: 400, maxPrice: 1300, tags: ["moda", "aksesuar"] },
  { id: "deri-kartlik", title: "Minimalist İnce Deri Kartlık", description: "Günlük kullanım için el işçiliği ince kart cüzdanı.", minPrice: 350, maxPrice: 1100, tags: ["moda", "aksesuar", "ofis"] },
  { id: "taki-kutusu", title: "Kadife Seyahat Takı & Saat Kutusu", description: "Bölmeli, kompakt ve şık aksesuar düzenleyici.", minPrice: 300, maxPrice: 850, tags: ["moda", "aksesuar", "seyahat"] },
  { id: "evcil-oyuncak", title: "Evcil Hayvan Ödül & Oyuncak Kutusu", description: "Kedi veya köpek dostları için doğal ödül ve interaktif oyuncak.", minPrice: 250, maxPrice: 750, tags: ["evcil", "ev"] },
  { id: "battaniye", title: "Pamuklu Örgü Koltuk Şalı / Battaniye", description: "Evde film ve kitap akşamları için yumuşak dokulu şal.", minPrice: 500, maxPrice: 1400, tags: ["ev", "dekor", "film", "kitap"] },
  { id: "kupa-isitici", title: "USB Masaüstü Kupa Isıtıcı Altlık", description: "Çalışırken kahve veya çayının soğumasını önleyen akıllı altlık.", minPrice: 350, maxPrice: 900, tags: ["ofis", "kahve", "cay", "teknoloji"] },
  { id: "el-kremi-set", title: "Doğal Bitkisel El Bakım & Sabun Seti", description: "Shea yağı ve doğal özlerle hazırlanan kış bakım seti.", minPrice: 250, maxPrice: 700, tags: ["bakim", "ev"] },
  { id: "tuz-lambasi", title: "Himalaya Kaya Tuzu Gece Lambası", description: "Sıcak kehribar ışığıyla çalışma ve dinlenme ortamı.", minPrice: 300, maxPrice: 800, tags: ["dekor", "ev", "yoga"] },
];
