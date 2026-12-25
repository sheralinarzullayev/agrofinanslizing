// Internet yo‘q paytda ko‘rsatiladigan sahifa (service worker oldindan saqlab qo‘yadi: public/sw.js).
// 4 tilda, kompaniya telefoni admin paneldan olinadi.
import { getData } from "@/lib/cms";

export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function GET() {
  const { site } = await getData();
  const c = site.company;
  const T = {
    uz: ["Internet aloqasi yo‘q", "Sahifani ochib bo‘lmadi. Internetga ulanib, qaytadan urinib ko‘ring.", "Qayta urinish", "Qo‘ng‘iroq qilish"],
    oz: ["Интернет алоқаси йўқ", "Саҳифани очиб бўлмади. Интернетга уланиб, қайтадан уриниб кўринг.", "Қайта уриниш", "Қўнғироқ қилиш"],
    ru: ["Нет подключения к интернету", "Не удалось открыть страницу. Подключитесь к интернету и попробуйте снова.", "Повторить", "Позвонить"],
    en: ["You are offline", "The page could not be opened. Connect to the internet and try again.", "Try again", "Call us"],
  };
  const blocks = (Object.entries(T) as [string, string[]][]).map(([l, [h, p, retry, call]]) => `
    <section lang="${l === "oz" ? "uz-Cyrl" : l}" data-l="${l}">
      <h1>${esc(h)}</h1><p>${esc(p)}</p>
      <div class="b"><button type="button" onclick="location.reload()">${esc(retry)}</button>
      <a href="tel:${esc(c.phone)}">${esc(call)}: ${esc(c.phoneDisplay)}</a></div>
    </section>`).join("");
  const html = `<!DOCTYPE html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><meta name="theme-color" content="#E70023"><title>Agro Finans Lizing</title>
<style>
body{margin:0;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#f5f5f5;color:#111;display:grid;min-height:100vh;place-items:center}
main{max-width:520px;margin:24px;background:#fff;border-radius:20px;padding:32px;box-shadow:0 4px 24px rgba(0,0,0,.06)}
img{height:40px;width:auto}h1{font-size:24px;margin:20px 0 8px}p{color:#555;margin:0 0 20px}
.b{display:flex;flex-wrap:wrap;gap:10px}button,a{font:inherit;font-weight:700;border-radius:12px;padding:12px 18px;text-decoration:none;cursor:pointer}
button{background:#E70023;color:#fff;border:0}a{border:1px solid #ddd;color:#111}
section{display:none}section.on{display:block}
@media (prefers-color-scheme:dark){body{background:#111;color:#eee}main{background:#1f1f23}p{color:#aaa}a{color:#eee;border-color:#444}}
</style></head><body><main><img src="/logo.svg" alt="Agro Finans Lizing">${blocks}</main>
<script>(function(){var l=(location.pathname.split("/")[1]||"");try{l=l||localStorage.getItem("pwa-lang")||""}catch(e){}
if(!/^(uz|oz|ru|en)$/.test(l))l="uz";var s=document.querySelector('[data-l="'+l+'"]');s.className="on";document.documentElement.lang=s.lang;})();</script>
</body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
