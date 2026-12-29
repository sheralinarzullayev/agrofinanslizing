import type { GlobalConfig } from "payload";
import { loggedIn } from "../access";

// “Sayt holati”: to‘ldirilmagan joylar ro‘yxati va kunlik zaxira nusxalar (cms/todo-scan.ts, cms/backup.ts).
// Saqlanadigan maydon yo‘q — faqat ko‘rish paneli.
export const SiteHealth: GlobalConfig = {
  slug: "site-health",
  label: "Sayt holati",
  admin: {
    group: "Sozlamalar",
    description: "Saytni tekshirish (tezlik, SEO, maxsus imkoniyatlar, havolalar, rasmlar), to‘ldirilmagan joylar va zaxira nusxalar. Bu sahifada saqlash shart emas.",
    hideAPIURL: true,
    components: { elements: { SaveButton: "/cms/components/SiteHealth#NoSave" } },
  },
  access: { read: loggedIn, update: () => false },
  fields: [
    { name: "audit", type: "ui", admin: { components: { Field: "/cms/components/SiteHealth#AuditPanel" } } },
    { name: "images", type: "ui", admin: { components: { Field: "/cms/components/SiteHealth#ImagesPanel" } } },
    { name: "csp", type: "ui", admin: { components: { Field: "/cms/components/SiteHealth#CspPanel" } } },
    { name: "todo", type: "ui", admin: { components: { Field: "/cms/components/SiteHealth#TodoPanel" } } },
    { name: "backups", type: "ui", admin: { components: { Field: "/cms/components/SiteHealth#BackupsPanel" } } },
  ],
};
