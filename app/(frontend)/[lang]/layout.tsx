import "../../globals.css";
import { MailLink } from "@/components/MailLink";
import { mailCode, mailParts } from "@/lib/mail-code";
import { og } from "@/lib/og";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, Send, MapPin, Mail, Clock } from "lucide-react";
import { locales, isLocale, getDict, htmlLang, hreflang, localeLabel, localeName, SITE_URL, type Locale } from "@/lib/i18n";
import { loc } from "@/lib/settings";
import { scheduleText } from "@/lib/schedule";
import { holidayNow } from "@/lib/holiday";
import { HolidayBanner } from "@/components/HolidayBanner";
import { A11yPanel } from "@/components/A11yPanel";
import { yandexLink } from "@/lib/map";
import { getData } from "@/lib/cms";
import { href, isReady, type PageKey } from "@/lib/routes";
import { Header } from "@/components/Header";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LangSwitcher } from "@/components/LangSwitcher";
import { Logo } from "@/components/Logo";
import { MobileBar } from "@/components/MobileBar";
import { CookieConsent } from "@/components/CookieConsent";
import { Snow } from "@/components/Snow";
import { TopProgress } from "@/components/TopProgress";
import { TrackLink } from "@/components/TrackLink";
import { JsonLd } from "@/components/JsonLd";
import { Todo } from "@/components/Rich";
import { LicenseLink } from "@/components/LicenseLink";
import { AbcProvider } from "@/components/AbcProvider";
import { PwaRegister } from "@/components/PwaRegister";
import { EditBar } from "@/components/EditBar";
import { InstallApp } from "@/components/InstallApp";
import { ViewTransition } from "react";
import { themeScript } from "@/lib/sun";
import { CardTilt } from "@/components/CardTilt";
import { currentYear } from "@/lib/year-results";
import { LangSuggest } from "@/components/LangSuggest";
import { plural } from "@/lib/plural";
import { ClosedCallNotice } from "@/components/ClosedCallNotice";
import { LogoEgg } from "@/components/LogoEgg";
import { newAbcOn } from "@/lib/alphabet";
import { toNewAbc } from "@/lib/abc";

// dynamicParams bu yerda cheklanmaydi: aks holda ichki sahifalardagi (masalan, yangilik) dynamicParams = true ishlamaydi.
// Noma’lum til middleware’da /uz/... ga yo‘naltiriladi, layout’da isLocale tekshiruvi ham bor.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#E70023", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang as Locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: d.meta.homeTitle, template: "%s" },
    description: d.meta.homeDesc,
    applicationName: d.meta.siteName,
    openGraph: og(lang as Locale, d.meta.homeTitle, d.meta.homeDesc),
    twitter: { card: "summary_large_image" },
    manifest: `/manifest.webmanifest?lang=${lang}`,
    appleWebApp: { capable: true, title: "Agro Finans", statusBarStyle: "default" },
    icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", type: "image/png", sizes: "192x192" }, { url: "/icon-512.png", type: "image/png", sizes: "512x512" }], apple: "/apple-touch-icon.png" },
  };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLocale(raw)) notFound();
  const lang = raw;
  const d = getDict(lang);
  const { site } = await getData();
  const c = site.company;
  const navKeys: { key: PageKey; label: string }[] = [
    { key: "cars", label: d.nav.cars },
    { key: "conditions", label: d.nav.conditions },
    { key: "promo", label: d.nav.promo },
    { key: "shareholders", label: d.common.shareholders },
  ];
  const companyKids = ([["about", d.nav.about], ["news", d.nav.news], ["vacancies", d.nav.vacancies], ["contact", d.nav.contact]] as [PageKey, string][])
    .filter(([k]) => isReady(k))
    .map(([k, label]) => ({ label, href: href(lang, k) }));
  const nav = [
    ...navKeys.filter((n) => isReady(n.key)).map((n) => ({ label: n.label, href: href(lang, n.key) })),
    { label: d.nav.company, href: `/${lang}/#company`, children: companyKids },
  ];
  const footerNav = (["cars", "conditions", "promo", "about", "news", "vacancies", "contact"] as PageKey[])
    .filter(isReady)
    .map((k) => ({ href: href(lang, k), label: d.nav[k as keyof typeof d.nav] }));
  const address = loc(c.address, lang);
  const hours = loc(c.hours, lang);
  // Yangi alifbo yoqilgan bo‘lsa O‘Z versiya va uning nomi (O‘Z → ÖZ) ham yangi yozuvda
  const abcOn = newAbcOn();
  const hol0 = holidayNow(site.holiday, site.holidayDates);
  // Yubiley: kompaniya yoshi (tashkil topgan yildan), har 5 yilda nishon; tashkil topgan kuni — tabrik qatori va konfetti
  const tk = new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);
  const foundedYear = c.foundedDate ? Number(c.foundedDate.slice(0, 4)) : 2006;
  const age = Number(tk.slice(0, 4)) - foundedYear;
  const badge = c.jubileeBadge && age > 0 && age % 5 === 0 ? plural(d.common.jubilee.badge, age, lang).replace("{n}", String(age)) : null;
  const birthday = !!(c.jubileeBadge && c.foundedDate && age > 0 && c.foundedDate.slice(5) === tk.slice(5));
  const hol = birthday ? { kind: "yubiley" as const, id: `yubiley-${tk.slice(0, 4)}` } : hol0;
  const nu = (l: Locale, s: string) => (l === "uz" && abcOn ? toNewAbc(s) : s);
  const langs = locales.map((l) => ({ code: l, label: nu(l, localeLabel[l]), name: nu(l, localeName[l]), hreflang: hreflang[l] }));
  const mapHref = yandexLink(c.geo.lat, c.geo.lng);

  return (
    <html lang={htmlLang[lang]} suppressHydrationWarning>
      <head>
        {/* Qorong‘i/yorug‘ rejim sahifa chizilishidan oldin o‘rnatiladi (miltillash bo‘lmasligi uchun) */}
        {hol && <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("holiday-closed")===${JSON.stringify(hol.id)})document.documentElement.classList.add("hb-closed")}catch(e){}` }} />}
        {/* Maxsus imkoniyatlar (components/A11yPanel.tsx) — sahifa chizilishidan oldin */}
        <script dangerouslySetInnerHTML={{ __html: `try{var a=JSON.parse(localStorage.getItem("a11y")||"{}"),h=document.documentElement;if(a.fs)h.dataset.fs=a.fs;a.contrast&&h.classList.add("a11y-contrast");a.links&&h.classList.add("a11y-links");a.still&&h.classList.add("a11y-still")}catch(e){}` }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript(site.sunTheme, c.geo.lat, c.geo.lng) }} />
      </head>
      <body className="min-h-dvh pb-[76px] lg:pb-0">
        <AbcProvider on={lang === "uz" && abcOn}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-bold focus:text-ink">
          {d.common.skip}
        </a>

        {hol && <HolidayBanner kind={hol.kind} id={hol.id} text={hol.kind === "yubiley" ? plural(d.common.jubilee.today, age, lang).replace("{n}", String(age)) : d.common.holiday[hol.kind]} closeLabel={d.common.holiday.close} />}
        <div className="bg-night text-white">
          <div className="container-x flex h-10 items-center justify-between gap-2 text-[13px] max-[389px]:!px-3">
            <div className="flex items-center gap-4">
              <TrackLink event="phone_click" params={{ place: "topbar" }} href={`tel:${c.phone}`} className="inline-flex items-center gap-1.5 whitespace-nowrap font-bold hover:text-accent max-[359px]:hidden">
                <Phone className="h-3.5 w-3.5 max-[389px]:hidden" aria-hidden="true" /> {c.phoneDisplay}
              </TrackLink>
              {c.telegramUrl ? (
                <TrackLink event="telegram_click" params={{ place: "topbar" }} href={c.telegramUrl} target="_blank" rel="noopener" className="hidden items-center gap-1.5 hover:text-accent sm:inline-flex">
                  <Send className="h-3.5 w-3.5" aria-hidden="true" /> {d.common.telegram}
                </TrackLink>
              ) : (
                <span className="hidden sm:inline"><Todo>TO‘LDIRING: Telegram</Todo></span>
              )}
            </div>
            <div className="flex items-center gap-1 sm:gap-3">
              <LangSwitcher current={lang} langs={langs} label={d.common.language} />
              <A11yPanel lang={lang} />
              <ThemeToggle lang={lang} />
            </div>
          </div>
        </div>

        <Header home={`/${lang}/`} items={nav} call={{ label: d.common.call, href: `tel:${c.phone}` }} search={{ label: d.search.open, href: href(lang, "search") }} menuLabel={d.common.menu} closeLabel={d.common.close} badge={badge} />

        <main id="main" tabIndex={-1} className="outline-none"><ViewTransition>{children}</ViewTransition></main>

        <footer className="mt-10 bg-night text-white/85">
          <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.3fr_1.2fr]">
            <div>
              <Logo onDark />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">{d.footer.about}</p>
            </div>
            <nav aria-label={d.footer.menu}>
              <h2 className="mb-3 font-bold text-white">{d.footer.menu}</h2>
              <ul className="space-y-2 text-sm">
                {footerNav.map((n) => <li key={n.href}><Link className="hover:text-accent" href={n.href}>{n.label}</Link></li>)}
                {isReady("shareholders") && <li><Link className="hover:text-accent" href={href(lang, "shareholders")}>{d.common.shareholders}</Link></li>}
              </ul>
            </nav>
            <div>
              <h2 className="mb-3 font-bold text-white">{d.footer.contacts}</h2>
              <ul className="space-y-2.5 text-sm">
                <li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /><TrackLink event="phone_click" params={{ place: "footer" }} href={`tel:${c.phone}`} className="hover:text-accent">{c.phoneDisplay}</TrackLink></li>
                <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /><span>{address ? `${d.contact.city}, ${address}` : <Todo>TO‘LDIRING: to‘liq manzil</Todo>}{" · "}<a href={mapHref} target="_blank" rel="noopener" className="underline hover:text-accent">{d.contact.openMap}</a></span></li>
                <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />{c.email ? <MailLink code={mailCode(c.email)} {...mailParts(c.email)} className="hover:text-accent" event="email_click" params={{ place: "footer" }} /> : <Todo>TO‘LDIRING: email</Todo>}</li>
                <li className="flex gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />{hours ?? (c.schedule ? scheduleText(c.schedule, d.contact.sched) : <Todo>TO‘LDIRING: ish vaqti</Todo>)}</li>
              </ul>
              <p className="mt-4 text-sm"><span className="font-semibold text-white">{d.footer.social}:</span> {c.telegramUrl ? <TrackLink event="telegram_click" params={{ place: "footer" }} href={c.telegramUrl} target="_blank" rel="noopener" className="underline hover:text-accent">Telegram</TrackLink> : <Todo>TO‘LDIRING</Todo>}</p>
            </div>
            <div>
              <h2 className="mb-3 font-bold text-white">{d.footer.requisites}</h2>
              <dl className="space-y-1.5 text-sm">
                <div><dt className="inline text-white/60">{d.footer.inn}: </dt><dd className="inline">{c.inn ?? <Todo>TO‘LDIRING</Todo>}</dd></div>
                <div><dt className="inline text-white/60">{d.footer.bank}: </dt><dd className="inline">{c.bankDetails ?? <Todo>TO‘LDIRING</Todo>}</dd></div>
                <div><dt className="inline text-white/60">{d.footer.license}: </dt><dd className="inline">{c.license ? <LicenseLink number={c.license} url={c.licenseUrl} lang={lang} className="hover:text-accent" /> : <Todo>TO‘LDIRING</Todo>}</dd></div>
              </dl>
            </div>
          </div>
          <div className="border-t border-white/10">
            <div className="container-x flex flex-col gap-2 py-5 text-sm text-white/65 md:flex-row md:items-center md:justify-between">
              <p>© 2006–{new Date().getFullYear()} {d.footer.rights}</p>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <Link href={href(lang, "results")} className="hover:text-accent">{d.meta.resultsTitle.replace("{year}", String(currentYear())).split(" — ")[0]}</Link>
                <Link href={href(lang, "glossary")} className="hover:text-accent">{d.glossary.title}</Link>
                <Link href={href(lang, "privacy")} className="hover:text-accent">{d.footer.privacy}</Link>
                <InstallApp t={d.common.pwa} />
              </div>
            </div>
          </div>
        </footer>

        {site.progressBar && <TopProgress />}
        {site.snow && <Snow amount={site.snow.amount} until={site.snow.until} />}
        {/* Navro‘z — gul barglari, Mustaqillik kuni — bayroq ranglaridagi konfetti (bayram banneri ko‘rsatilayotgan kunlarda) */}
        {!site.snow && site.festive && (hol?.kind === "navruz" || hol?.kind === "mustaqillik") && <Snow amount="medium" until={null} kind={hol.kind === "navruz" ? "petals" : "confetti"} />}
        {!site.snow && birthday && <Snow amount="medium" until={null} kind="jubilee" />}
        <EditBar />
        <PwaRegister lang={lang} warm={[`/${lang}/`, href(lang, "contact")]} offlineText={d.common.pwa.offline} />
        {site.blocks.cardTilt && <CardTilt />}
        <LogoEgg />
        <LangSuggest current={lang} t={{ ru: getDict("ru").common.langSuggest, en: getDict("en").common.langSuggest }} />
        {c.schedule && c.closedNotice && <ClosedCallNotice s={c.schedule} sched={d.contact.sched} phone={c.phone} telegramUrl={c.telegramUrl} t={d.common.closedNotice} />}
        <MobileBar phone={c.phone} telegramUrl={c.telegramUrl} labels={{ call: d.common.call, telegram: d.common.telegram }} />
        <CookieConsent gtmId={site.analytics.gtmId} text={d.cookies.text} accept={d.cookies.accept} decline={d.cookies.decline} privacyHref={href(lang, "privacy")} privacyLabel={d.footer.privacy} />

        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FinancialService",
            "@id": `${SITE_URL}/#org`,
            name: "Agro Finans Lizing",
            legalName: "“Agro Finans Lizing” AJ",
            alternateName: "Paxta Lizing",
            url: `${SITE_URL}/${lang}/`,
            logo: `${SITE_URL}/logo-vertical.png`,
            telephone: c.phone,
            foundingDate: "2006-02-22",
            areaServed: { "@type": "Country", name: "Uzbekistan" },
            address: { "@type": "PostalAddress", addressLocality: "Tashkent", addressCountry: "UZ", ...(address ? { streetAddress: address } : {}) },
            geo: { "@type": "GeoCoordinates", latitude: c.geo.lat, longitude: c.geo.lng },
            ...(c.schedule
              ? {
                  openingHoursSpecification: (
                    [[["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], c.schedule.wd], [["Saturday"], c.schedule.sat], [["Sunday"], c.schedule.sun]] as const
                  )
                    .filter(([, r]) => r)
                    .map(([dayOfWeek, r]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek, opens: r![0], closes: r![1] })),
                }
              : {}),
          }}
        />
        </AbcProvider>
      </body>
    </html>
  );
}
