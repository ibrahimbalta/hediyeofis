/**
 * Turkish diacritic-folding normalizer for robust keyword matching.
 */
export function normalizeTurkish(text: string): string {
  return text
    .toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/i̇/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const TAG_KEYWORDS: Record<string, string[]> = {
  kahve: ["kahve", "espresso", "filtre", "latte", "barista", "cekirdek", "v60", "chemex", "turk kahvesi"],
  cay: ["cay", "bitki cayi", "matcha", "yesil cay", "demlik", "kupa"],
  kitap: ["kitap", "roman", "okuma", "edebiyat", "bilim kurgu", "biyografi", "tarih", "siir"],
  oyun: ["oyun", "masa oyunu", "kutu oyunu", "satranc", "tavla", "puzzle", "yapboz", "board game"],
  konsol: ["konsol", "playstation", "xbox", "nintendo", "gaming", "bilgisayar oyunu", "oyuncu"],
  spor: ["spor", "fitness", "kosu", "pilates", "yuzme", "bisiklet", "futbol", "basketbol", "antrenman"],
  yoga: ["yoga", "meditasyon", "mindfulness", "esneme", "nefes"],
  muzik: ["muzik", "plak", "vinil", "kulaklik", "konser", "gitar", "piyano", "caz", "rock"],
  bitki: ["bitki", "cicek", "sukulent", "kaktus", "saksi", "bahce", "teraryum"],
  teknoloji: ["teknoloji", "gadget", "elektronik", "sarj", "yazilim", "kod", "bilgisayar", "akilli"],
  mutfak: ["mutfak", "yemek", "pisirme", "gurme", "pasta", "ekmek", "tarif"],
  tatli: ["tatli", "cikolata", "seker", "kurabiye", "truf"],
  cikolata: ["cikolata", "fistik", "findik", "kakao", "pralin"],
  seyahat: ["seyahat", "gezi", "tatil", "ucak", "valiz", "rota", "kesif"],
  kamp: ["kamp", "doga", "trekking", "yuruyus", "dagcilik", "cadir", "outdoor"],
  sanat: ["sanat", "resim", "cizim", "suluboya", "seramik", "el isi", "tasarim", "illüstrasyon"],
  fotograf: ["fotograf", "kamera", "lens", "polaroid", "cekim", "video"],
  kirtasiye: ["kirtasiye", "defter", "kalem", "ajanda", "planlayici", "notluk"],
  film: ["film", "sinema", "dizi", "belgesel", "netflix"],
  moda: ["moda", "giyim", "atki", "sal", "cuzdan", "kartlik", "taki", "saat"],
  aksesuar: ["aksesuar", "cuzdan", "kartlik", "taki", "kolye", "bileklik"],
  dekor: ["dekor", "dekorasyon", "ev", "lamba", "cerceve", "poster", "vazo"],
  mum: ["mum", "kokulu mum", "tutsu"],
  parfum: ["parfum", "koku", "oda kokusu", "kolonya", "esans"],
  ev: ["ev", "battaniye", "yastik", "konfor", "dinlenme"],
  evcil: ["evcil", "kedi", "kopek", "hayvan", "pati"],
  ofis: ["ofis", "masa", "calisma", "termos", "kupa", "organizer"],
  bakim: ["bakim", "krem", "kozmetik", "cilt", "sabun"],
};

export function extractMatchedTags(rawText: string | null | undefined): Set<string> {
  const matched = new Set<string>();
  if (!rawText) return matched;
  const norm = normalizeTurkish(rawText);
  if (!norm) return matched;

  for (const [tag, keywords] of Object.entries(TAG_KEYWORDS)) {
    for (const kw of keywords) {
      if (norm.includes(kw)) {
        matched.add(tag);
        break;
      }
    }
  }
  return matched;
}
