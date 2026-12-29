import type { Locale } from "@/lib/i18n";

// Yandex Xaritalar: sahifaga joylanadigan xarita (map-widget) va to‘liq xaritada ochish havolasi.
// Koordinatalar: admin → “Kompaniya va aloqa” (kenglik/uzunlik).
const YLANG: Record<Locale, string> = { uz: "uz_UZ", oz: "uz_UZ", ru: "ru_RU", en: "en_US" };

export const yandexEmbed = (lat: number, lng: number, lang: Locale, z = 17) =>
  `https://yandex.uz/map-widget/v1/?ll=${lng}%2C${lat}&z=${z}&pt=${lng}%2C${lat}%2Cpm2rdm&lang=${YLANG[lang]}`;

export const yandexLink = (lat: number, lng: number) => `https://yandex.uz/maps/?pt=${lng},${lat}&z=17&l=map`;
/** Yandex Xaritalarda shu nuqtagacha avtomobil yo‘li (boshlanish — foydalanuvchi joylashuvi) */
export const yandexRoute = (lat: number, lng: number) => `https://yandex.uz/maps/?rtext=~${lat},${lng}&rtt=auto`;
/** Yandex Go: taksi shu manzilga (ilova o‘rnatilgan bo‘lsa — ilovada, aks holda do‘kon sahifasi ochiladi) */
export const yandexGo = (lat: number, lng: number) =>
  `https://3.redirect.appmetrica.yandex.com/route?end-lat=${lat}&end-lon=${lng}&ref=agrofinanslizing.uz&appmetrica_tracking_id=1178268795219780156`;
