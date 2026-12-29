// Saytdagi “✏️ Tahrirlash” paneli uchun: sahifa manzili → admin’dagi tegishli joylar.
// Faqat admin’ga kirgan xodimga qaytariladi (payload.config.ts → /edit-links endpoint).
import type { Payload } from "payload";
import { SECTION_SLUGS } from "@/lib/sh-meta";

export type EditLink = { label: string; href: string };

const A = "/admin";
const G = (slug: string, label: string): EditLink => ({ label, href: `${A}/globals/${slug}/` });
const C = (slug: string, label: string, query = ""): EditLink => ({ label, href: `${A}/collections/${slug}/${query}` });

const GENERAL = G("texts-general", "Menyu va futer matnlari");

async function docBy(payload: Payload, collection: "car-models" | "news" | "shareholder-pages", field: string, value: string) {
  try {
    const r = await payload.find({ collection, where: { [field]: { equals: value } }, limit: 1, depth: 0, overrideAccess: true, draft: true });
    return r.docs[0]?.id ?? null;
  } catch {
    return null;
  }
}

export async function editLinks(payload: Payload, pathname: string): Promise<EditLink[]> {
  const parts = pathname.split("?")[0].split("/").filter(Boolean);
  if (["uz", "oz", "ru", "en"].includes(parts[0] ?? "")) parts.shift();
  const [p0 = "", p1, p2] = parts;
  let links: EditLink[] = [];

  switch (p0) {
    case "":
      links = [G("home-blocks", "Bosh sahifa bloklari"), G("site-photos", "Saytdagi fotolar"), G("texts-home", "Bosh sahifa matnlari")];
      break;
    case "elektromobillar":
      if (p1) {
        const id = await docBy(payload, "car-models", "slug", p1);
        links = [id ? { label: "Shu modelni tahrirlash", href: `${A}/collections/car-models/${id}/` } : C("car-models", "Elektromobillar")];
      } else links = [C("car-models", "Elektromobillar")];
      links.push(G("texts-home", "Modellar sahifasi matnlari"));
      break;
    case "aksiyalar":
      links = [C("promotions", "Aksiyalar"), G("texts-home", "Aksiyalar sahifasi matnlari")];
      break;
    case "aloqa":
      links = [G("company", "Telefon, manzil, ish vaqti"), G("managers", "Viloyat menejerlari"), G("texts-pages", "Aloqa sahifasi matnlari")];
      break;
    case "kompaniya":
      links = [G("texts-company", "Kompaniya sahifasi matnlari"), G("org-structure", "Tashkiliy tuzilma"), G("partners", "Hamkorlar"), G("company", "Kompaniya ma’lumotlari")];
      break;
    case "lizing-shartlari":
      links = [G("leasing", "Lizing shartlari"), G("texts-pages", "Shartlar sahifasi matnlari")];
      break;
    case "lugat":
      links = [G("texts-pages", "Lug‘at")];
      break;
    case "maxfiylik-siyosati":
      links = [G("texts-pages", "Maxfiylik siyosati matni")];
      break;
    case "vakansiyalar":
      links = [C("vacancies", "Vakansiyalar"), G("texts-company", "Vakansiyalar sahifasi matnlari")];
      break;
    case "yangiliklar":
      if (p1 && p1 !== "kategoriya") {
        const id = await docBy(payload, "news", "slug", p1);
        links = [id ? { label: "Shu yangilikni tahrirlash", href: `${A}/collections/news/${id}/` } : C("news", "Yangiliklar")];
      } else links = [C("news", "Yangiliklar"), C("news", "Yangilik qo‘shish", "create/")];
      links.push(G("texts-company", "Yangiliklar sahifasi matnlari"));
      break;
    case "yil-yakunlari":
      links = [G("texts-company", "Yil yakunlari matnlari")];
      break;
    case "aksiyadorlarga":
      if (p1 && (SECTION_SLUGS as string[]).includes(p1)) {
        const id = await docBy(payload, "shareholder-pages", "section", p1);
        links = [
          id ? { label: "Bo‘lim matnini tahrirlash", href: `${A}/collections/shareholder-pages/${id}/` } : C("shareholder-pages", "Bo‘lim matnini qo‘shish", "create/"),
          C("documents", "Shu bo‘lim hujjatlari", `?where[section][equals]=${encodeURIComponent(p1)}`),
        ];
      } else if (p1 === "hujjatlar") links = [C("documents", "Aksiyadorlar hujjatlari")];
      else links = [C("shareholder-pages", "Aksiyadorlar bo‘limlari"), C("documents", "Aksiyadorlar hujjatlari")];
      links.push(G("texts-shareholders", "Aksiyadorlar sahifalari matnlari"));
      void p2;
      break;
    default:
      links = [];
  }
  return [...links, GENERAL];
}
