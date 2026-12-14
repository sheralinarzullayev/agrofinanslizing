import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { ru } from "@payloadcms/translations/languages/ru";
import { en } from "@payloadcms/translations/languages/en";
import { payloadTotp } from "payload-totp";
import sharp from "sharp";
import { Users } from "./cms/collections/Users";
import { Media } from "./cms/collections/Media";
import { Files } from "./cms/collections/Files";
import { CarModels } from "./cms/collections/CarModels";
import { Promotions } from "./cms/collections/Promotions";
import { News } from "./cms/collections/News";
import { Vacancies } from "./cms/collections/Vacancies";
import { Documents } from "./cms/collections/Documents";
import { ShareholderPages } from "./cms/collections/ShareholderPages";
import { Company } from "./cms/globals/Company";
import { Leasing } from "./cms/globals/Leasing";
import { SitePhotos } from "./cms/globals/SitePhotos";
import { migrations } from "./cms/migrations";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || "",
  serverURL: process.env.SITE_URL || "",
  admin: {
    user: Users.slug,
    avatar: "default", // gravatar.com’ga so‘rov yubormaslik (maxfiylik)
    meta: { titleSuffix: " — Agro Finans Lizing", robots: "noindex, nofollow", icons: [{ rel: "icon", type: "image/svg+xml", url: "/icon.svg" }] },
    components: { graphics: { Logo: "/cms/components/AdminGraphics#AdminLogo", Icon: "/cms/components/AdminGraphics#AdminIcon" } },
    importMap: { baseDir: dirname },
  },
  // Admin interfeysi tili (Payload’da o‘zbek tili yo‘q — rus yoki ingliz; maydon nomlari o‘zbekcha)
  i18n: { supportedLanguages: { ru, en }, fallbackLanguage: "ru" },
  // Sayt kontenti tillari
  localization: {
    locales: [
      { code: "uz", label: "O‘zbekcha (lotin)" },
      { code: "oz", label: "Ўзбекча (кирилл)" },
      { code: "ru", label: "Русский" },
      { code: "en", label: "English" },
    ],
    defaultLocale: "uz",
    fallback: true,
  },
  collections: [CarModels, Promotions, News, Vacancies, Documents, ShareholderPages, Media, Files, Users],
  globals: [Company, Leasing, SitePhotos],
  editor: lexicalEditor(),
  db: sqliteAdapter({
    client: { url: process.env.DATABASE_URI || `file:${path.resolve(dirname, "data/cms.db")}` },
    push: false,
    migrationDir: path.resolve(dirname, "cms/migrations"),
    // Production’da yangi migratsiyalar ishga tushishda avtomatik qo‘llanadi (CLI’siz hosting uchun ham)
    prodMigrations: migrations,
  }),
  // Birinchi administrator: baza bo‘sh bo‘lsa va ADMIN_EMAIL + ADMIN_PASSWORD (≥12 belgi) berilgan bo‘lsa,
  // ishga tushishda yaratiladi. Hostingda shu yo‘l bilan: o‘zgaruvchilarni qo‘shing → Restart → kiring → parolni o‘chiring.
  onInit: async (payload) => {
    const email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD;
    if (!email || !password || password.length < 12) return;
    const { totalDocs } = await payload.count({ collection: "users" });
    if (totalDocs > 0) return;
    await payload.create({ collection: "users", data: { email, password, role: "admin", name: "Administrator" } });
    payload.logger.info(`Birinchi administrator yaratildi: ${email}`);
  },
  sharp,
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, "cms/payload-types.ts") },
  upload: { limits: { fileSize: 20 * 1024 * 1024 } },
  plugins: [
    // Ikki bosqichli kirish (TOTP): har bir xodim birinchi kirishda Google Authenticator va h.k. ni ulaydi
    payloadTotp({ collection: "users", forceSetup: true, totp: { issuer: "Agro Finans Lizing" } }),
  ],
});
