// Kontent tekshiruvi: imlo belgilari, title/description uzunligi, tillar sinxronligi, [TO‘LDIRING] belgilari.
// Ishga tushirish: npm run check   (ishga tushirishdan oldin: npm run check -- --strict)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
const strict = process.argv.includes("--strict");
const require = createRequire(import.meta.url);
const ts = require("typescript");

const load = (l) => {
  const src = readFileSync(`dictionaries/${l}.ts`, "utf8").replace(/^import .*$/m, "");
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const m = { exports: {} };
  new Function("module", "exports", js)(m, m.exports);
  return m.exports.default;
};
const L = ["uz", "oz", "ru", "en"];
const D = Object.fromEntries(L.map((l) => [l, load(l)]));
let errors = 0, warns = 0;
const err = (s) => { errors++; console.log("✗ " + s); };
const warn = (s) => { warns++; console.log("! " + s); };

const strings = (o, p = "") => typeof o === "string" ? [[p, o]] : Array.isArray(o) ? o.flatMap((v, i) => strings(v, `${p}[${i}]`)) : Object.entries(o).flatMap(([k, v]) => strings(v, p ? `${p}.${k}` : k));
const shape = (o) => typeof o === "string" ? "s" : Array.isArray(o) ? `[${o.length}:${o.map(shape).join(",")}]` : `{${Object.keys(o).sort().map((k) => k + ":" + shape(o[k])).join(",")}}`;

// 1. Tillar tuzilmasi bir xil
for (const l of L.slice(1)) if (shape(D[l]) !== shape(D.uz)) err(`${l}: tuzilma uz bilan mos emas`);

// 2. O‘zbek lotin imlosi
const markerRe = /\[[^\]]*\]/g;
for (const [k, v] of strings(D.uz)) {
  const t = v.replace(markerRe, "");
  if (/[Ѐ-ӿ]/.test(t)) err(`uz.${k}: lotin matnda kirill harf`);
  if (/[oOgG]['`ʻʼ’]/.test(t)) err(`uz.${k}: o‘/g‘ uchun U+2018 (‘) ishlatilmagan: "${t.match(/.{0,10}[oOgG]['`ʻʼ’].{0,10}/)[0]}"`);
  if (/[a-zA-Z]['`ʻʼ][a-zA-Z]/.test(t)) err(`uz.${k}: tutuq belgisi U+2019 (’) bo‘lishi kerak`);
}
for (const [k, v] of strings(D.oz)) {
  if (k.endsWith(".id")) continue;
  const t = v.replace(markerRe, "").replace(/\{\w+\}/g, "").replace(/openinfo\.uz|Paxta Lizing|FOTO YUKLANG|Agro Finans Lizing|BYD|Volkswagen|Leapmotor|XPENG|Honda|Telegram|Email|PDF|JPG|SUV|CLTC|ID|F1|F2|cookie|Google Analytics|XX|Yandex|WebP|IP|email|Cookie/g, "");
  if (/[a-zA-Z]{2,}/.test(t)) warn(`oz.${k}: kirill matnda lotin so‘z: "${t.match(/[a-zA-Z]{2,}/)[0]}"`);
}

// 3. SEO uzunliklari (model sablonlari eng uzun nom bilan tekshiriladi)
const longest = "Volkswagen ID.6 Crozz Pure+";
for (const l of L) for (const [k, v] of Object.entries(D[l].meta)) {
  const longSec = Object.values(D[l].sh.sections).map((x) => x.t).sort((a, b) => b.length - a.length)[0];
  const longCat = Object.values(D[l].news.categories).sort((a, b) => b.length - a.length)[0];
  const s = v.replace("{cat}", longCat).replace("{section}", longSec).replace("{model}", longest).replace("{range}", "601").replace("{battery}", "84,8");
  if (k.endsWith("Title") && k !== "notFoundTitle" && s.length > 60) err(`${l}.meta.${k}: title ${s.length} > 60`);
  if (k.endsWith("Desc") && s.length > 155) err(`${l}.meta.${k}: description ${s.length} > 155`);
}
// aksiyadorlar bo‘limlari tavsifi (meta description sifatida ishlatiladi)
for (const l of L) for (const [k, x] of Object.entries(D[l].sh.sections)) if (x.d.length > 155) err(`${l}.sh.sections.${k}.d: description ${x.d.length} > 155`);
// agro sahifalari: seo title va lead (description)
for (const l of L) for (const [k, x] of Object.entries(D[l].agroPages.pages)) {
  if (x.seo.length > 60) err(`${l}.agroPages.${k}.seo: title ${x.seo.length} > 60`);
  if (x.lead.length > 155) err(`${l}.agroPages.${k}.lead: description ${x.lead.length} > 155`);
}
// noyob title
for (const l of L) { const t = Object.entries(D[l].meta).filter(([k]) => k.endsWith("Title")).map(([, v]) => v); if (new Set(t).size !== t.length) err(`${l}: takroriy title`); }

// 4. Taqiqlangan matnlar
const banned = /lorem ipsum|powered by|theme by|href="#"/i;
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of [...walk("app"), ...walk("components"), ...walk("dictionaries")]) if (banned.test(readFileSync(f, "utf8"))) err(`${f}: taqiqlangan matn`);

// 5. [TO‘LDIRING] belgilari
const todos = new Set();
for (const f of [...walk("app"), ...walk("components"), ...walk("dictionaries")]) for (const m of readFileSync(f, "utf8").matchAll(/(TO‘LDIRING|TASDIQLANG|TEKSHIRING|YUKLANG|FOTO YUKLANG)[^\]<"`]*/g)) todos.add(m[0].trim());
const settings = JSON.parse(readFileSync("content/settings.json", "utf8"));
const nulls = []; const scan = (o, p) => { for (const [k, v] of Object.entries(o)) { if (k.startsWith("_")) continue; const q = p ? `${p}.${k}` : k; if (/^promo\.(start|end)Date$/.test(q)) continue; /* aksiya muddatsiz bo‘lishi mumkin */ if (v === null) nulls.push(q); else if (v === false && /Confirmed$/.test(k)) nulls.push(q + " (=false)"); else if (v && typeof v === "object" && !Array.isArray(v)) scan(v, q); } };
scan(settings, "");
console.log(`\nKodda belgilar (${todos.size} xil): ` + [...todos].sort().join(" | "));
console.log(`settings.json da to‘ldirilmagan (${nulls.length}): ` + nulls.join(", "));
const total = todos.size + nulls.length;
console.log(`\nXatolar: ${errors}, ogohlantirishlar: ${warns}`);
if (errors || (strict && total)) { if (strict && total) console.log("--strict: [TO‘LDIRING] belgilari qolgan — sayt ishga tushirishga tayyor emas."); process.exit(1); }
