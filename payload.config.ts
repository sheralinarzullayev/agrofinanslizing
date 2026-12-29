import path from "node:path";
import { guessDoc } from "./lib/doc-guess";
import { editLinks } from "./cms/edit-links";
import { clearCsp, readCsp } from "./lib/csp-log";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { uz } from "./cms/i18n/uz";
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
import { Company, syncCompanyVars } from "./cms/globals/Company";
import { Leasing, syncLeasingVars } from "./cms/globals/Leasing";
import { SitePhotos } from "./cms/globals/SitePhotos";
import { Partners } from "./cms/globals/Partners";
import { Decorations } from "./cms/globals/Decorations";
import { Alphabet, syncAlphabet } from "./cms/globals/Alphabet";
import { HomeBlocks } from "./cms/globals/HomeBlocks";
import { Managers } from "./cms/globals/Managers";
import { OrgStructure } from "./cms/globals/OrgStructure";
import { scheduleBackups, runBackup, listBackups, KEEP } from "./cms/backup";
import { mediaIssues, type MediaLike } from "./cms/media-check";
import { scheduleDocTextIndex } from "./cms/doc-text-index";
import { LoginLog } from "./cms/login-log";
import { SiteHealth } from "./cms/globals/SiteHealth";
import { AuditLog } from "./cms/collections/AuditLog";
import { auditCollection, auditGlobal } from "./cms/audit";
import { scanTodos } from "./cms/todo-scan";
import { auditSite } from "./cms/site-audit";
import { siteTextsGlobals, seedSiteTexts } from "./cms/globals/SiteTexts";
import { migrations } from "./cms/migrations";
import { importLegacy, formatReport } from "./cms/legacy-import";
import { compareOpeninfo, scheduleOpeninfoSync, syncOpeninfo } from "./cms/openinfo";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || "",
  serverURL: process.env.SITE_URL || "",
  admin: {
    user: Users.slug,
    avatar: "default", // gravatar.com’ga so‘rov yubormaslik (maxfiylik)
    meta: { titleSuffix: " — Agro Finans Lizing", robots: "noindex, nofollow", icons: [{ rel: "icon", type: "image/svg+xml", url: "/icon.svg" }] },
    components: { providers: ["/cms/components/AdminProvider#AdminProvider"], beforeDashboard: ["/cms/components/AdminWelcome"], graphics: { Logo: "/cms/components/AdminGraphics#AdminLogo", Icon: "/cms/components/AdminGraphics#AdminIcon" } },
    importMap: { baseDir: dirname },
  },
  // Admin interfeysi tili (Payload’da o‘zbek tili yo‘q — rus yoki ingliz; maydon nomlari o‘zbekcha)
  // Admin interfeysi faqat o‘zbekcha (lotin) — cms/i18n/uz.ts
  i18n: { supportedLanguages: { uz } as never, fallbackLanguage: "uz" as never },
  // Sayt kontenti tillari: har bir matn maydonida 4 til yonma-yon (cms/tr.ts) — Payload localization ishlatilmaydi
  collections: [CarModels, Promotions, News, Vacancies, Documents, ShareholderPages, Media, Files, Users, AuditLog, LoginLog].map(auditCollection),
  globals: [Company, Leasing, SitePhotos, Partners, Managers, OrgStructure, HomeBlocks, Decorations, Alphabet, SiteHealth, ...siteTextsGlobals].map(auditGlobal),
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
  endpoints: [
    {
      // Saytdagi “✏️ Tahrirlash” paneli: sahifa → admin’dagi tegishli joylar (faqat kirgan xodimga)
      path: "/edit-links",
      method: "get",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401, headers: { "Cache-Control": "no-store" } });
        const p = new URL(req.url ?? "http://x/").searchParams.get("path") ?? "/";
        return Response.json({ links: await editLinks(req.payload, p.slice(0, 300)) }, { headers: { "Cache-Control": "no-store" } });
      },
    },
    {
      // Admin → Sozlamalar → “Sayt holati”: to‘ldirilmagan joylar
      path: "/site-health/todo",
      method: "get",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        const l = new URL(req.url ?? "http://x/").searchParams.get("lang");
        const lang = (["uz", "oz", "ru", "en"].includes(l ?? "") ? l : "uz") as "uz" | "oz" | "ru" | "en";
        return Response.json(await scanTodos(lang), { headers: { "Cache-Control": "no-store" } });
      },
    },
    {
      path: "/site-health/audit",
      method: "get",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        const l = new URL(req.url ?? "http://x/").searchParams.get("lang");
        const lang = (["uz", "oz", "ru", "en"].includes(l ?? "") ? l : "uz") as "uz" | "oz" | "ru" | "en";
        return Response.json(await auditSite(lang), { headers: { "Cache-Control": "no-store" } });
      },
    },
    {
      // Admin → Aksiyadorlar hujjatlari: openinfo.uz bilan solishtirish va darhol sinxronlash
      path: "/openinfo/compare",
      method: "get",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        try { return Response.json(await compareOpeninfo(req.payload), { headers: { "Cache-Control": "no-store" } }); }
        catch (e) { return Response.json({ error: `openinfo.uz javob bermadi: ${(e as Error).message}` }, { status: 502 }); }
      },
    },
    {
      path: "/openinfo/sync",
      method: "post",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        try {
          const r = await syncOpeninfo(req.payload);
          return Response.json(r ?? { busy: true }, { headers: { "Cache-Control": "no-store" } });
        } catch (e) { return Response.json({ error: `openinfo.uz javob bermadi: ${(e as Error).message}` }, { status: 502 }); }
      },
    },
    {
      // Aksiyadorlar hujjatlari → “Ommaviy yuklash”: PDF “Hujjat fayllari”ga saqlanadi, bo‘lim/tur/yil/nom taxmin qilinadi
      path: "/documents-bulk/upload",
      method: "post",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        const form = await req.formData?.();
        const f = form?.get("file");
        if (!f || typeof f === "string") return Response.json({ error: "Fayl topilmadi" }, { status: 400 });
        const buf = Buffer.from(await f.arrayBuffer());
        if (buf.subarray(0, 4).toString() !== "%PDF") return Response.json({ error: "Bu PDF fayl emas" }, { status: 400 });
        if (buf.length > 40 * 1024 * 1024) return Response.json({ error: "Fayl 40 MB dan katta" }, { status: 400 });
        let text = "";
        try {
          const { extractText, getDocumentProxy } = await import("unpdf");
          const pdf = await getDocumentProxy(new Uint8Array(buf));
          text = String((await extractText(pdf, { mergePages: true })).text ?? "").slice(0, 20000);
          pdf.cleanup?.();
        } catch { /* skaner — matn yo‘q */ }
        const guess = guessDoc(f.name, text);
        // Fayl nomi standarti (cms/collections/Files.ts): YYYY-turi-davr.pdf; bir xil nom bo‘lsa Payload o‘zi -1, -2 qo‘shadi
        const safe = `${guess.year}-${guess.docType}${guess.period && guess.period !== "year" ? `-${guess.period}` : ""}.pdf`;
        const file = await req.payload.create({ collection: "files", data: {}, file: { data: buf, mimetype: "application/pdf", name: safe, size: buf.length }, req });
        return Response.json({ fileId: file.id, filename: (file as { filename?: string }).filename ?? safe, size: buf.length, hasText: text.trim().length > 50, guess });
      },
    },
    {
      // “Ommaviy yuklash” bekor qilinsa — yuklangan, lekin hujjatga biriktirilmagan fayl o‘chiriladi
      path: "/documents-bulk/file/:id",
      method: "delete",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        const id = String(req.routeParams?.id ?? "");
        const used = await req.payload.count({ collection: "documents", where: { file: { equals: id } } });
        if (!used.totalDocs) await req.payload.delete({ collection: "files", id, req }).catch(() => null);
        return Response.json({ ok: true });
      },
    },
    {
      // Sayt holati → “Xavfsizlik xabarlari” (CSP buzilishlari, lib/csp-log.ts)
      path: "/site-health/csp",
      method: "get",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        return Response.json({ items: readCsp() }, { headers: { "Cache-Control": "no-store" } });
      },
    },
    {
      path: "/site-health/csp",
      method: "delete",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        clearCsp();
        return Response.json({ ok: true });
      },
    },
    {
      // Sayt holati → “Rasmlar tekshiruvi”: past sifat, tavsifsiz, og‘ir rasmlar
      path: "/site-health/images",
      method: "get",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        const r = await req.payload.find({ collection: "media", depth: 0, limit: 5000, pagination: false, sort: "-createdAt", overrideAccess: true });
        const items = (r.docs as MediaLike[])
          .map((m) => ({ id: String(m.id), filename: m.filename ?? "", issues: mediaIssues(m).filter((i) => i.level === "warn").map((i) => i.text) }))
          .filter((x) => x.issues.length);
        // Galereyasida 5 tadan kam foto bo‘lgan modellar (saytda eslatma ko‘rsatilmaydi — faqat shu yerda)
        const cars = await req.payload.find({ collection: "car-models", depth: 0, limit: 500, pagination: false, overrideAccess: true, sort: "order" });
        const models = (cars.docs as { id: string | number; name?: string | null; gallery?: unknown[] | null }[])
          .map((m) => ({ id: String(m.id), name: m.name ?? "", count: (m.gallery ?? []).filter(Boolean).length }))
          .filter((m) => m.count < 5);
        return Response.json({ total: r.docs.length, items, models }, { headers: { "Cache-Control": "no-store" } });
      },
    },
    {
      path: "/site-health/backups",
      method: "get",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        return Response.json({ keep: KEEP, items: listBackups() }, { headers: { "Cache-Control": "no-store" } });
      },
    },
    {
      path: "/site-health/backups",
      method: "post",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Avval admin panelga kiring" }, { status: 401 });
        await runBackup(req.payload, true);
        return Response.json({ keep: KEEP, items: listBackups() }, { headers: { "Cache-Control": "no-store" } });
      },
    },
    {
      // Eski saytdagi hujjatlarni serverning o‘zidan ko‘chirish (hostingda CLI yo‘q).
      // Sozlash: LEGACY_DOCS_DIR=/home/<login>/public_html/documents → Restart → administrator sifatida /api/legacy-import/ ni oching.
      path: "/legacy-import",
      method: "get",
      handler: async (req) => {
        const text = (s: string, status = 200) => new Response(s, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
        if ((req.user as { role?: string } | null)?.role !== "admin") return text("Faqat administrator: avval /admin/ ga kiring.", 403);
        const dir = process.env.LEGACY_DOCS_DIR;
        if (!dir) return text("LEGACY_DOCS_DIR o‘zgaruvchisi berilmagan (Setup Node.js App → Переменные окружения).", 400);
        try {
          const r = await importLegacy(req.payload, dir);
          return text(`Eski saytdan ko‘chirish: ${dir}\n\n${formatReport(r)}\n\nTayyor bo‘lgach LEGACY_DOCS_DIR o‘zgaruvchisini o‘chiring.`);
        } catch (e) {
          return text(`Xato: ${(e as Error).message}`, 500);
        }
      },
    },
  ],
  onInit: async (payload) => {
    try { await seedSiteTexts(payload); } catch (e) { payload.logger.error(e, "Sayt matnlari: seed/sync xatosi"); }
    try { syncCompanyVars(await payload.findGlobal({ slug: "company", depth: 0 })); } catch (e) { payload.logger.error(e, "Kompaniya: telefon/email yozish xatosi"); }
    try { syncLeasingVars(await payload.findGlobal({ slug: "leasing", depth: 0 })); } catch (e) { payload.logger.error(e, "Lizing shartlari: foizni yozish xatosi"); }
    try { await syncAlphabet(payload); } catch (e) { payload.logger.error(e, "Yangi alifbo sozlamasi: sinxronlash xatosi"); }
    scheduleOpeninfoSync(payload);
    scheduleBackups(payload);
    scheduleDocTextIndex(payload, 30_000);
    const email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD;
    if (!email || !password || password.length < 12) return;
    const { totalDocs } = await payload.count({ collection: "users" });
    if (totalDocs > 0) return;
    await payload.create({ collection: "users", data: { email, password, role: "admin", name: "Administrator" } });
    payload.logger.info(`Birinchi administrator yaratildi: ${email}`);
  },
  sharp,
  graphQL: { disable: true },
  telemetry: false, // Payload’ga foydalanish statistikasi yuborilmaydi
  typescript: { outputFile: path.resolve(dirname, "cms/payload-types.ts") },
  upload: { limits: { fileSize: 20 * 1024 * 1024 } },
  plugins: [
    // Ikki bosqichli kirish (TOTP): har bir xodim birinchi kirishda Google Authenticator va h.k. ni ulaydi
    payloadTotp({ collection: "users", forceSetup: true, totp: { issuer: "Agro Finans Lizing" } }),
  ],
});
