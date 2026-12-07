import { cookies } from "next/headers";
import { LOCALE_COOKIE, normalizeLocale, type Locale } from "./types";
import { getDictionary } from "./dictionaries";

export async function getServerLocale(): Promise<Locale> {
  const store = await cookies();
  return normalizeLocale(store.get(LOCALE_COOKIE)?.value);
}

export async function getServerI18n() {
  const locale = await getServerLocale();
  return { locale, t: getDictionary(locale) };
}
