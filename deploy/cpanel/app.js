// cPanel → "Setup Node.js App" → "Файл запуска приложения": app.js
// Papkalar: server/ — sayt (o‘zgartirmang), data/ — baza, media/ — yuklangan rasm va PDF’lar.
// Yangilashda faqat server/ va app.js almashtiriladi; data/ va media/ ga tegilmaydi.
const path = require("node:path");
const fs = require("node:fs");

const root = __dirname;
process.env.NODE_ENV = "production";
process.env.MEDIA_DIR ||= path.join(root, "media");
process.env.DATABASE_URI ||= `file:${path.join(root, "data", "cms.db")}`;
for (const d of ["data", "media/images", "media/files"]) fs.mkdirSync(path.join(root, d), { recursive: true });

process.chdir(path.join(root, "server"));
require("./server/server.js");
