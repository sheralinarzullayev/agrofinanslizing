import { NextRequest, NextResponse } from "next/server";

const LOCALES = ["uz", "oz", "ru", "en"] as const;

function detect(req: NextRequest): string {
  const al = (req.headers.get("accept-language") || "").toLowerCase();
  if (/uz-cyrl/.test(al)) return "oz";
  if (/^ru|,\s*ru/.test(al) && !/^uz/.test(al)) return "ru";
  if (/^en/.test(al)) return "en";
  return "uz";
}

export function middleware(req: NextRequest) {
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
  if ((LOCALES as readonly string[]).includes(first)) {
    const h = new Headers(req.headers);
    h.set("x-pathname", pathname);
    return NextResponse.next({ request: { headers: h } });
  }
  const url = req.nextUrl.clone();
  url.pathname = `/${detect(req)}${pathname === "/" ? "/" : pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: ["/((?!api|_next|images|docs|favicon.ico|icon.svg|robots.txt|sitemap.xml|.*\\.[a-z0-9]+$).*)"],
};
