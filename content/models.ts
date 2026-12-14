// Elektromobillar katalogi. CMS (Payload) ga ko‘chirilgunga qadar ma’lumotlar manbai.
// null = tasdiqlanmagan → saytda ko‘rinadigan [TO‘LDIRING] belgisi chiqadi.

export type BodyType = "sedan" | "crossover" | "suv";
export type Availability = "stock" | "order" | null;

export type CarModel = {
  slug: string;
  brand: string;
  name: string;
  year: number | null;
  body: BodyType | null;
  priceFrom: number | null; // so‘m
  availability: Availability;
  published: boolean; // katalogda ko‘rinadimi
  popular?: boolean; // bosh sahifada
  promo?: boolean; // davlat xizmatchilari aksiyasi
  rangeKm: number | null; // CLTC
  topSpeedKmh: number | null;
  batteryKwh: number | null;
  batteryNeedsCheck?: boolean;
  powerKw: number | null;
  accel0100s: number | null;
  seats: number | null;
  dimensionsMm: [number, number, number] | null; // U × E × B
  chargeNormalH: number | null;
  chargeFastMin: number | null;
  chargeFastRange: [number, number] | null; // %dan %gacha
  images: string[]; // /images/models/{slug}-{n}.webp
};

export const models: CarModel[] = [
  { slug: "byd-song-plus-ev", brand: "BYD", name: "BYD Song Plus EV", year: 2022, body: "crossover", priceFrom: null, availability: null, published: true, popular: true,
    rangeKm: 505, topSpeedKmh: 140, batteryKwh: 71.7, powerKw: 135, accel0100s: 8.5, seats: 5, dimensionsMm: [4705, 1890, 1680], chargeNormalH: null, chargeFastMin: 30, chargeFastRange: null, images: [] },
  { slug: "volkswagen-id6-crozz-pure-plus", brand: "Volkswagen", name: "Volkswagen ID.6 Crozz Pure+", year: 2022, body: "suv", priceFrom: null, availability: null, published: true, popular: true,
    rangeKm: 601, topSpeedKmh: 160, batteryKwh: 84.8, powerKw: 150, accel0100s: 8.5, seats: 7, dimensionsMm: [4891, 1848, 1679], chargeNormalH: null, chargeFastMin: 25, chargeFastRange: null, images: [] },
  { slug: "leapmotor-c11", brand: "Leapmotor", name: "Leapmotor C11", year: 2022, body: "crossover", priceFrom: null, availability: null, published: true, popular: true,
    rangeKm: 610, topSpeedKmh: 170, batteryKwh: 90, powerKw: 200, accel0100s: 8.5, seats: 5, dimensionsMm: [4750, 1905, 1675], chargeNormalH: null, chargeFastMin: 25, chargeFastRange: null, images: [] },
  { slug: "byd-qin-ev", brand: "BYD", name: "BYD Qin EV", year: 2022, body: "sedan", priceFrom: null, availability: null, published: true, popular: true, promo: true,
    rangeKm: 450, topSpeedKmh: 160, batteryKwh: 53, powerKw: 130, accel0100s: 8.8, seats: 5, dimensionsMm: [4765, 1837, 1515], chargeNormalH: null, chargeFastMin: 25, chargeFastRange: null, images: [] },
  { slug: "xpeng-p5-550g", brand: "XPENG", name: "XPENG P5 550G", year: 2022, body: "sedan", priceFrom: null, availability: null, published: true, popular: true,
    rangeKm: 550, topSpeedKmh: 170, batteryKwh: 66.2, powerKw: 155, accel0100s: 8.5, seats: 5, dimensionsMm: [4808, 1840, 1520], chargeNormalH: null, chargeFastMin: 25, chargeFastRange: null, images: [] },
  { slug: "honda-ens1", brand: "Honda", name: "Honda e:NS1", year: 2022, body: "crossover", priceFrom: null, availability: null, published: true, popular: true,
    rangeKm: 510, topSpeedKmh: 150, batteryKwh: 84.8, batteryNeedsCheck: true, powerKw: 150, accel0100s: 7.4, seats: 5, dimensionsMm: [4390, 1790, 1560], chargeNormalH: null, chargeFastMin: 25, chargeFastRange: null, images: [] },

  // Xususiyatlari to‘ldirilmaguncha katalogda yashirin (published: false)
  { slug: "volkswagen-id4-crozz-pure-plus", brand: "Volkswagen", name: "Volkswagen ID.4 Crozz Pure+", year: null, body: "crossover", priceFrom: null, availability: null, published: false,
    rangeKm: null, topSpeedKmh: null, batteryKwh: null, powerKw: null, accel0100s: null, seats: null, dimensionsMm: null, chargeNormalH: null, chargeFastMin: null, chargeFastRange: null, images: [] },
  { slug: "volkswagen-id4-crozz-pure", brand: "Volkswagen", name: "Volkswagen ID.4 Crozz Pure", year: null, body: "crossover", priceFrom: null, availability: null, published: false,
    rangeKm: null, topSpeedKmh: null, batteryKwh: null, powerKw: null, accel0100s: null, seats: null, dimensionsMm: null, chargeNormalH: null, chargeFastMin: null, chargeFastRange: null, images: [] },
  { slug: "volkswagen-id3-pure", brand: "Volkswagen", name: "Volkswagen ID.3 Pure", year: null, body: null, priceFrom: null, availability: null, published: false,
    rangeKm: null, topSpeedKmh: null, batteryKwh: null, powerKw: null, accel0100s: null, seats: null, dimensionsMm: null, chargeNormalH: null, chargeFastMin: null, chargeFastRange: null, images: [] },

  // Aksiya modellari — faqat aksiya sahifasida; xususiyat va narxlar [TO‘LDIRING]
  { slug: "changan-benben-e-star", brand: "Changan", name: "Changan Benben E-Star", year: null, body: null, priceFrom: null, availability: null, published: false, promo: true,
    rangeKm: null, topSpeedKmh: null, batteryKwh: null, powerKw: null, accel0100s: null, seats: null, dimensionsMm: null, chargeNormalH: null, chargeFastMin: null, chargeFastRange: null, images: [] },
  { slug: "kaiyi-x3-pro", brand: "KAIYI", name: "KAIYI X3 Pro", year: null, body: null, priceFrom: null, availability: null, published: false, promo: true,
    rangeKm: null, topSpeedKmh: null, batteryKwh: null, powerKw: null, accel0100s: null, seats: null, dimensionsMm: null, chargeNormalH: null, chargeFastMin: null, chargeFastRange: null, images: [] },
  { slug: "chery-arrizo-e", brand: "Chery", name: "Chery Arrizo E", year: null, body: null, priceFrom: null, availability: null, published: false, promo: true,
    rangeKm: null, topSpeedKmh: null, batteryKwh: null, powerKw: null, accel0100s: null, seats: null, dimensionsMm: null, chargeNormalH: null, chargeFastMin: null, chargeFastRange: null, images: [] },
];

export const publishedModels = () => models.filter((m) => m.published);
export const promoModels = () => models.filter((m) => m.promo);
export const getModel = (slug: string) => models.find((m) => m.slug === slug);
export const kwToHp = (kw: number) => Math.round(kw / 0.73549875);
