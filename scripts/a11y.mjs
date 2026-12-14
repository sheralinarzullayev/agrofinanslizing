// WCAG 2.1 AA auditi (axe-core): sitemap’dagi barcha sahifalar, desktop va mobil.
// Ishga tushirish: server ishlab turgan holda  BASE=http://localhost:3000 npm run a11y
import { createRequire } from "node:module";
// Playwright: loyihada o‘rnatilgan bo‘lsa — o‘sha, aks holda global (NODE_PATH) versiya
const { chromium } = createRequire(import.meta.url)("playwright");
import { AxeBuilder } from "@axe-core/playwright";

const BASE = process.env.BASE || "http://localhost:3000";
const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, BASE));
const browser = await chromium.launch();
const found = new Map();
let n = 0;
for (const [label, viewport] of [["desktop", { width: 1366, height: 900 }], ["mobil", { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  for (const url of urls) {
    await page.goto(url, { waitUntil: "load" });
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    n++;
    for (const v of r.violations) {
      const key = `${v.id} (${v.impact})`;
      const e = found.get(key) ?? { help: v.help, pages: new Set(), sample: v.nodes[0]?.target.join(" ") };
      e.pages.add(`${label} ${url.replace(BASE, "")}`);
      found.set(key, e);
    }
  }
  await ctx.close();
}
await browser.close();
console.log(`Tekshirildi: ${n} sahifa ko‘rinishi`);
if (!found.size) console.log("WCAG AA buzilishlari topilmadi ✓");
for (const [k, e] of found) console.log(`\n✗ ${k}: ${e.help}\n  misol: ${e.sample}\n  sahifalar (${e.pages.size}): ${[...e.pages].slice(0, 5).join(", ")}${e.pages.size > 5 ? " …" : ""}`);
process.exit(found.size ? 1 : 0);
