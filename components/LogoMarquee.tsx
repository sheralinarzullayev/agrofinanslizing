import type { Site } from "@/lib/cms";
import type { Locale } from "@/lib/i18n";
import { pick } from "@/lib/t";
import { abcDeep } from "@/lib/alphabet";
import { MarqueePause } from "./MarqueePause";

const T: Record<Locale, { label: string; pause: string; play: string }> = {
  uz: { label: "Hamkorlar va foydali havolalar", pause: "Logotiplar harakatini to‘xtatish", play: "Logotiplar harakatini davom ettirish" },
  oz: { label: "Ҳамкорлар ва фойдали ҳаволалар", pause: "Логотиплар ҳаракатини тўхтатиш", play: "Логотиплар ҳаракатини давом эттириш" },
  ru: { label: "Партнёры и полезные ссылки", pause: "Остановить прокрутку логотипов", play: "Возобновить прокрутку логотипов" },
  en: { label: "Partners and useful links", pause: "Pause logo scrolling", play: "Resume logo scrolling" },
};

type Item = Site["partners"]["items"][number];

function Logo({ it, lang, hidden }: { it: Item; lang: Locale; hidden?: boolean }) {
  const name = pick(it.name, lang);
  const body = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={it.logo} alt={hidden ? "" : name} title={name} loading="lazy" decoding="async" className="h-10 w-auto max-w-[220px] object-contain md:h-12" />
    </>
  );
  const cls = "flex h-20 shrink-0 items-center rounded-2xl px-6 md:px-10 dark:mx-2 dark:bg-white";
  return (
    <li className="shrink-0" aria-hidden={hidden || undefined}>
      {it.url ? (
        <a href={it.url} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : undefined} className={`${cls} transition-colors hover:bg-bg`}>{body}</a>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}

/** Bosh sahifa: qator bo‘lib yurib turadigan logotiplar (admin → “Hamkorlar (logotiplar)”) */
export function LogoMarquee({ partners, lang }: { partners: Site["partners"]; lang: Locale }) {
  if (!partners.items.length) return null;
  const t = abcDeep(T[lang], lang);
  const title = pick(partners.title, lang);
  // Keng ekranni to‘ldirish uchun ro‘yxat kamida ~8 ta elementgacha takrorlanadi, so‘ng uzluksiz aylanish uchun 2 marta
  const reps = Math.max(1, Math.ceil(8 / partners.items.length));
  const set = Array.from({ length: reps }, () => partners.items).flat();
  // Bir logotipga ketadigan soniya: Sekin 8, O‘rtacha 5, Tez 3
  const perItem = { slow: 8, medium: 5, fast: 3 }[partners.speed] ?? 5;
  const duration = Math.max(12, set.length * perItem);

  return (
    <section className="relative bg-surface py-10 md:py-14" aria-label={title || t.label} data-marquee="" data-paused="false">
      {title ? (
        <div className="container-x mb-6 flex items-center justify-between gap-4">
          <h2 className="h2">{title}</h2>
          <MarqueePause pauseLabel={t.pause} playLabel={t.play} />
        </div>
      ) : (
        <div className="absolute bottom-2 right-4 z-10 md:right-6">
          <MarqueePause pauseLabel={t.pause} playLabel={t.play} />
        </div>
      )}
      <div className="marquee">
        <ul className="marquee-track" style={{ ["--marquee-dur" as string]: `${duration}s` }}>
          {set.map((it, i) => <Logo key={`a${i}`} it={it} lang={lang} hidden={i >= partners.items.length} />)}
          {set.map((it, i) => <Logo key={`b${i}`} it={it} lang={lang} hidden />)}
        </ul>
      </div>
    </section>
  );
}
