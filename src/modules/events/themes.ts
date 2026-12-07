import { EventType } from "@prisma/client";

export interface EventTheme {
  type: EventType;
  label: string;
  shortLabel: string;
  description: string;
  icon: "gift" | "cake" | "sparkles" | "moon" | "award" | "hand" | "party" | "calendar" | "shuffle";
  envelopeGradient: string;
  sealGradient: string;
  accentText: string;
  revealHeadline: string;
}

export const EVENT_THEMES: Record<EventType, EventTheme> = {
  SECRET_SANTA: {
    type: "SECRET_SANTA",
    label: "Secret Santa (Gizli Hediyeleşme)",
    shortLabel: "Secret Santa",
    description: "Klasik ofis içi gizli eşleşme ve sürpriz hediye deneyimi.",
    icon: "gift",
    envelopeGradient: "from-[#541329] via-[#7B1738] to-[#541329]",
    sealGradient: "from-[#F8E4B0] via-[#D7B66D] to-[#A6853C]",
    accentText: "text-[#D7B66D]",
    revealHeadline: "Bu yıl hediyeni sen alıyorsun!",
  },
  NEW_YEAR: {
    type: "NEW_YEAR",
    label: "Yılbaşı Hediyeleşmesi",
    shortLabel: "Yılbaşı",
    description: "Yeni yıla girerken ofiste sıcak ve ışıltılı bir gelenek.",
    icon: "sparkles",
    envelopeGradient: "from-[#6E1226] via-[#A61B34] to-[#541329]",
    sealGradient: "from-[#FFF1C2] via-[#D7B66D] to-[#B08935]",
    accentText: "text-[#F8E4B0]",
    revealHeadline: "Yeni yıl sürprizini sen hazırlıyorsun!",
  },
  BIRTHDAY: {
    type: "BIRTHDAY",
    label: "Doğum Günü Hediyeleşmesi",
    shortLabel: "Doğum Günü",
    description: "Aylık veya ekip içi neşeli doğum günü eşleşmeleri.",
    icon: "cake",
    envelopeGradient: "from-[#6B1D5C] via-[#9C2766] to-[#C2416C]",
    sealGradient: "from-[#FFE4A3] via-[#F4B95F] to-[#D9822B]",
    accentText: "text-[#FFE4A3]",
    revealHeadline: "Doğum günü sürprizini sen hazırlıyorsun!",
  },
  HOLIDAY: {
    type: "HOLIDAY",
    label: "Bayram Sürprizi",
    shortLabel: "Bayram",
    description: "Bayram dönemlerinde sıcak, zarif kurumsal hediyeleşme.",
    icon: "moon",
    envelopeGradient: "from-[#4A2511] via-[#7B3F1D] to-[#541329]",
    sealGradient: "from-[#F9E7B6] via-[#D7B66D] to-[#9E7B33]",
    accentText: "text-[#F9E7B6]",
    revealHeadline: "Bayram hediyesini sen seçiyorsun!",
  },
  APPRECIATION: {
    type: "APPRECIATION",
    label: "Çalışan Takdir Günü",
    shortLabel: "Takdir Günü",
    description: "Ekip arkadaşlarının birbirine teşekkür ve takdir hediyesi.",
    icon: "award",
    envelopeGradient: "from-[#1F3A3D] via-[#2B5257] to-[#1A2F33]",
    sealGradient: "from-[#F8E4B0] via-[#D7B66D] to-[#A6853C]",
    accentText: "text-[#D7B66D]",
    revealHeadline: "Takdir hediyesini sen hazırlıyorsun!",
  },
  WELCOME: {
    type: "WELCOME",
    label: "Hoş Geldin Hediyesi",
    shortLabel: "Hoş Geldin",
    description: "Yeni katılan çalışma arkadaşlarıyla kaynaşma etkinliği.",
    icon: "hand",
    envelopeGradient: "from-[#1E3A5F] via-[#2A4E7C] to-[#1A2D4A]",
    sealGradient: "from-[#F8E4B0] via-[#D7B66D] to-[#A6853C]",
    accentText: "text-[#F8E4B0]",
    revealHeadline: "Hoş geldin sürprizini sen hazırlıyorsun!",
  },
  TEAM_SURPRISE: {
    type: "TEAM_SURPRISE",
    label: "Ekip Sürprizleri",
    shortLabel: "Ekip Sürprizi",
    description: "Departman veya proje ekibi içi motivasyon sürprizleri.",
    icon: "party",
    envelopeGradient: "from-[#4C1D4F] via-[#7B1738] to-[#541329]",
    sealGradient: "from-[#F8E4B0] via-[#D7B66D] to-[#A6853C]",
    accentText: "text-[#D7B66D]",
    revealHeadline: "Ekip sürprizini sen hazırlıyorsun!",
  },
  SPECIAL_DAY: {
    type: "SPECIAL_DAY",
    label: "Özel Günler",
    shortLabel: "Özel Gün",
    description: "Şirket kuruluş yıldönümü, 8 Mart veya özel kutlamalar.",
    icon: "calendar",
    envelopeGradient: "from-[#541329] via-[#7B1738] to-[#3B0C1C]",
    sealGradient: "from-[#F8E4B0] via-[#D7B66D] to-[#A6853C]",
    accentText: "text-[#D7B66D]",
    revealHeadline: "Özel gün hediyesini sen hazırlıyorsun!",
  },
  FREE_EXCHANGE: {
    type: "FREE_EXCHANGE",
    label: "Serbest Hediyeleşme",
    shortLabel: "Serbest",
    description: "İstediğiniz konseptte esnek şirket içi hediye çekilişi.",
    icon: "shuffle",
    envelopeGradient: "from-[#3D1B2C] via-[#662241] to-[#3D1B2C]",
    sealGradient: "from-[#F8E4B0] via-[#D7B66D] to-[#A6853C]",
    accentText: "text-[#D7B66D]",
    revealHeadline: "Sürpriz hediyeni sen hazırlıyorsun!",
  },
};

export const EVENT_THEME_LIST: EventTheme[] = Object.values(EVENT_THEMES);

export function getEventTheme(type?: EventType | string | null): EventTheme {
  if (type && type in EVENT_THEMES) {
    return EVENT_THEMES[type as EventType];
  }
  return EVENT_THEMES.SECRET_SANTA;
}
