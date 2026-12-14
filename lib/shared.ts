import { getDict, type Locale } from "@/lib/i18n";
import type { CarModel } from "@/content/models";
import type { CardModel, CardText } from "@/components/ModelCard";

export function cardText(l: Locale): CardText {
  const d = getDict(l);
  return { priceFrom: d.common.priceFrom, sum: d.common.sum, more: d.common.more, km: d.units.km, kwh: d.units.kwh };
}

export function toCard(m: CarModel): CardModel {
  return { slug: m.slug, name: m.name, brand: m.brand, body: m.body, rangeKm: m.rangeKm, batteryKwh: m.batteryKwh, priceFrom: m.priceFrom, image: m.images[0] };
}
