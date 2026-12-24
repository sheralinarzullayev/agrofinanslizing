import type { Locale } from "@/lib/i18n";

// Yandex Xaritalar: sahifaga joylanadigan xarita (map-widget) va to‘liq xaritada ochish havolasi.
// Koordinatalar: admin → “Kompaniya va aloqa” (kenglik/uzunlik).
const YLANG: Record<Locale, string> = { uz: "uz_UZ", oz: "uz_UZ", ru: "ru_RU", en: "en_US" };

export const yandexEmbed = (lat: number, lng: number, lang: Locale, z = 17) =>
  `https://yandex.uz/map-widget/v1/?ll=${lng}%2C${lat}&z=${z}&pt=${lng}%2C${lat}%2Cpm2rdm&lang=${YLANG[lang]}`;

export const yandexLink = (lat: number, lng: number) => `https://yandex.uz/maps/?pt=${lng},${lat}&z=17&l=map`;
