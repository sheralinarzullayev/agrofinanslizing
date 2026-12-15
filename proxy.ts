import { NextRequest, NextResponse } from "next/server";

const LOCALES = ["uz", "oz", "ru", "en"] as const;

// Eski saytning rus tilidagi sahifalari (kirill slug’lar) → yangi sahifalar (301)
const LEGACY_RU: Record<string, string> = {
  "/ru/лизинг/": "/ru/lizing-shartlari/",
  "/ru/о-нас/": "/ru/kompaniya/",
  "/ru/акционерам/": "/ru/aksiyadorlarga/",
  "/ru/садоводство/": "/ru/agro/",
  "/ru/аудиторские-заключения/": "/ru/aksiyadorlarga/audit-xulosalari/",
  "/ru/документация/": "/ru/aksiyadorlarga/hujjatlar/",
  "/ru/финансовые-показатели/": "/ru/aksiyadorlarga/moliyaviy-hisobotlar/",
};

function legacy(pathname: string): string | undefined {
  if (!pathname.startsWith("/ru/%")) return undefined;
  let p: string;
  try { p = decodeURIComponent(pathname).toLowerCase(); } catch { return undefined; }
  return LEGACY_RU[p.endsWith("/") ? p : `${p}/`];
}

// Tilsiz manzil (/, /aloqa/ ...) har doim asosiy til — o‘zbekcha (lotin) — versiyaga yo‘naltiriladi.
// Brauzer tili hisobga olinmaydi: kompaniya qarori, boshqa tillar til almashtirgichdan tanlanadi.
function detect(): string {
  return "uz";
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  // Admin panel: TOTP plagini joriy yo‘lni x-pathname sarlavhasidan oladi (aks holda cheksiz redirect)
  if (first === "admin") {
    const h = new Headers(req.headers);
    h.set("x-pathname", pathname);
    const res = NextResponse.next({ request: { headers: h } });
    res.headers.set("x-pathname", pathname);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  const old = legacy(pathname);
  if (old) {
    const url = req.nextUrl.clone();
    url.pathname = old;
    return NextResponse.redirect(url, 301);
  }
  if ((LOCALES as readonly string[]).includes(first)) {
    const h = new Headers(req.headers);
    h.set("x-pathname", pathname);
    return NextResponse.next({ request: { headers: h } });
  }
  const url = req.nextUrl.clone();
  url.pathname = `/${detect()}${pathname === "/" ? "/" : pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: ["/((?!api|_next|images|docs|documents|favicon.ico|icon.svg|robots.txt|sitemap.xml|.*\\.[a-z0-9]+$).*)"],
};
