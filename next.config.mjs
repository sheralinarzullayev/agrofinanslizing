import { withPayload } from "@payloadcms/next/withPayload";
import redirects from "./content/redirects.mjs";

const isDev = process.env.NODE_ENV !== "production";

// Content-Security-Policy: faqat o‘z domenimiz + GTM/GA4/Yandex Metrika + Yandex xarita.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://mc.yandex.ru`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com https://www.googletagmanager.com https://www.google-analytics.com https://mc.yandex.ru",
  "font-src 'self'",
  "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://mc.yandex.ru",
  "frame-src https://www.youtube-nocookie.com https://yandex.uz https://yandex.ru https://yandex.com https://www.googletagmanager.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
  // Buzilishlar haqida brauzer xabar yuboradi → Admin → Sayt holati → “Xavfsizlik xabarlari”
  "report-uri /api/csp-report/",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // cPanel (Passenger) uchun mustaqil paket: scripts/build-cpanel.sh
  ...(process.env.BUILD_STANDALONE === "1" ? { output: "standalone" } : {}),
  trailingSlash: true,
  poweredByHeader: false,
  // metadata har doim <head> ichida (Lighthouse/SEO uchun streaming o‘chirilgan)
  htmlLimitedBots: /.*/,
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return redirects;
  },
  async headers() {
    return [
      // CSP faqat sayt sahifalari uchun (admin panel o‘z skriptlaridan foydalanadi)
      { source: "/:lang(uz|oz|ru|en)/:path*", headers: [{ key: "Content-Security-Policy", value: csp }] },
      { source: "/:lang(uz|oz|ru|en)", headers: [{ key: "Content-Security-Policy", value: csp }] },
      // Service worker: har safar yangisi tekshiriladi
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }, { key: "Content-Type", value: "application/javascript; charset=utf-8" }] },
      // Brend shriftlari: fayl nomi o‘zgarmaydi, lekin kamdan-kam yangilanadi — 30 kun
      { source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default withPayload(nextConfig);
