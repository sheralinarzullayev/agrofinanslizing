// Bosh sahifa yuqori blokining pastida jonli lavha: yo‘l bo‘ylab elektromobil yurib boradi, ustidagi batareya to‘lib boradi,
// oxirida zaryadlash ustuni. Faqat SVG + CSS (JavaScript’siz, saytni sekinlashtirmaydi).
// “Harakatsiz” rejim (prefers-reduced-motion yoki maxsus imkoniyatlar paneli) — animatsiya to‘xtaydi, rasm qoladi.
export type Season = "winter" | "spring" | "summer" | "autumn";
/** Toshkent vaqti bo‘yicha fasl: dekabr–fevral qish, mart–may bahor, iyun–avgust yoz, sentabr–noyabr kuz */
export function seasonNow(now = new Date()): Season {
  const o = process.env.HERO_SEASON; // faqat sinov uchun: boshqa fasl manzarasini ko‘rish
  if (o === "winter" || o === "spring" || o === "summer" || o === "autumn") return o;
  const m = new Date(now.getTime() + 5 * 3600_000).getUTCMonth() + 1;
  return m === 12 || m <= 2 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "autumn";
}

const TREES = [6, 22, 41, 58, 76]; // daraxtlar joyi (% chapdan)
/** Yo‘l chetidagi fasl manzarasi: daraxtlar, qor uyumlari, gullar, quyosh yoki to‘kilayotgan barglar */
function Scenery({ season }: { season: Season }) {
  const pine = (
    <svg viewBox="0 0 24 34" className="h-9 w-7 md:h-11 md:w-8">
      <rect x="10.5" y="27" width="3" height="7" fill="#fff" opacity=".55" />
      <path d="M12 1 L21 14 H16 L23 27 H1 L8 14 H3 Z" fill="#fff" opacity=".7" />
      <path d="M12 1 L16 7 L13 6 L12 8 L10 6 L8 7 Z M4 13 L8 14 L6 15 Z M20 13 L16 14 L18 15 Z" fill="#fff" />
    </svg>
  );
  const round = (crown: string, dots?: string) => (
    <svg viewBox="0 0 30 36" className="h-9 w-8 md:h-11 md:w-9">
      <rect x="13.5" y="22" width="3" height="14" fill="#fff" opacity=".6" />
      <circle cx="15" cy="13" r="12" fill={crown} />
      {dots && [[8, 9], [17, 6], [21, 14], [11, 17], [15, 12], [24, 9], [6, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill={dots} />)}
    </svg>
  );
  const tree = { winter: pine, spring: round("rgb(255 255 255 / .75)", "#F49AB5"), summer: round("#BFEFC0"), autumn: round("#FFC857", "#F08A24") }[season];
  return (
    <div className="hero-scenery absolute inset-0" data-season={season}>
      {TREES.map((x) => <span key={x} className="absolute bottom-[14px]" style={{ left: `${x}%` }}>{tree}</span>)}
      {season === "winter" && TREES.map((x) => <span key={`s${x}`} className="absolute bottom-[12px] h-2 w-16 rounded-t-full bg-white/80" style={{ left: `calc(${x}% + 18px)` }} />)}
      {season === "summer" && <span className="absolute left-[33%] top-3 h-6 w-6 rounded-full bg-[#FFE27A] shadow-[0_0_14px_4px_rgb(255_226_122_/_.55)] md:h-7 md:w-7" />}
      {season === "spring" && [12, 33, 50, 68, 88].map((x) => <span key={x} className="absolute bottom-[15px] h-1.5 w-1.5 rounded-full bg-[#FBD3DF]" style={{ left: `${x}%` }} />)}
      {(season === "winter" || season === "autumn") && [9, 27, 46, 63, 81, 92].map((x, i) => (
        <span key={`f${x}`} className={`hero-fall absolute top-0 ${season === "winter" ? "h-1.5 w-1.5 rounded-full bg-white" : "h-2 w-1.5 rounded-[50%_0] bg-[#FFC857]"}`} style={{ left: `${x}%`, animationDelay: `${i * 0.7}s` }} />
      ))}
    </div>
  );
}

/** Chizilgan oq krossover (o‘ngga qaragan): tonlangan oynalar, eshik chiziqlari, ko‘zgu, LED faralar, zaryadlash qopqog‘i, aylanuvchi disklar */
function DrawnCar() {
  const wheel = (cx: number) => (
    <g className="hero-drive-wheel" style={{ transformOrigin: `${cx}px 44px` }}>
      <circle cx={cx} cy="44" r="10" fill="#1B232D" />
      <circle cx={cx} cy="44" r="6.6" fill="#C9CFD6" />
      {[0, 72, 144, 216, 288].map((a) => <rect key={a} x={cx - 0.9} y="38" width="1.8" height="6" rx=".9" fill="#7D8892" transform={`rotate(${a} ${cx} 44)`} />)}
      <circle cx={cx} cy="44" r="1.8" fill="#5E6872" />
    </g>
  );
  return (
    <svg viewBox="0 0 160 56" className="hero-drive-body block w-full overflow-visible">
      <defs>
        <linearGradient id="hd-body" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".65" stopColor="#F3F5F8" /><stop offset="1" stopColor="#DDE2E8" /></linearGradient>
        <linearGradient id="hd-glass" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#3A4654" /><stop offset=".55" stopColor="#1E2731" /><stop offset="1" stopColor="#2C3744" /></linearGradient>
      </defs>
      <ellipse cx="80" cy="54" rx="70" ry="2.4" fill="#000" opacity=".18" />
      {/* g‘ildirak o‘yiqlari (to‘q) */}
      <path d="M24 43 A12 12 0 0 1 48 43 Z M112 43 A12 12 0 0 1 136 43 Z" fill="#2A2F36" />
      {/* kuzov */}
      <path d="M8 40 L8 30 C8 26 10 23 14 22 L22 20 C30 12 40 9 58 8 L96 8 C106 8 114 12 122 19 L144 23 C150 24 153 28 153 33 L153 40 C153 42 152 43 150 43 L136 43 A12 12 0 0 0 112 43 L48 43 A12 12 0 0 0 24 43 L10 43 C9 43 8 42 8 40 Z" fill="url(#hd-body)" stroke="#C9CFD6" strokeWidth=".6" />
      {/* oynalar va ustunlar */}
      <path d="M28 21 C35 14 44 11.5 58 11.2 L95 11.2 C103 11.2 109 14 116 20.4 L116 21.4 L28 21.4 Z" fill="url(#hd-glass)" />
      <path d="M40 13.6 L48 12.2 L44 21.4 L38 21.4 Z" fill="#fff" opacity=".12" />
      <rect x="71.5" y="11" width="3" height="10.6" fill="#F3F5F8" />
      <path d="M28 21.4 L116 21.4" stroke="#C9CFD6" strokeWidth=".6" />
      {/* eshik chiziqlari va dastalar */}
      <path d="M73 22 L73 41 M110 21.6 C111 28 111.5 34 111 40 M44 21.6 C43 28 43.5 34 46 40" stroke="#C9CFD6" strokeWidth=".7" fill="none" />
      <rect x="61" y="25" width="7" height="1.6" rx=".8" fill="#AEB6BF" />
      <rect x="97" y="25" width="7" height="1.6" rx=".8" fill="#AEB6BF" />
      {/* ko‘zgu */}
      <path d="M112 18.5 L118.5 16.8 C119.6 16.6 120.2 17.4 119.8 18.4 L118.8 20.8 L113 21.4 Z" fill="#fff" stroke="#AEB6BF" strokeWidth=".6" />
      {/* pastki qoplama */}
      <path d="M48 38.5 L112 38.5 L112 43 L48 43 Z M137 38.5 L152.6 38.5 L152.6 40 C152.6 42 151.8 43 150 43 L137 43 Z M8.4 38.5 L23.5 38.5 L23.5 43 L10 43 C8.9 43 8.4 42 8.4 40 Z" fill="#5B6470" opacity=".85" />
      {/* faralar: old LED chiziq, orqa qizil chiroq */}
      <path className="hero-lamp" d="M139.5 25.2 L151.6 28.4 L151.2 30.4 L140 28 Z" fill="#DCE6F0" />
      <rect x="8.6" y="24.6" width="4.2" height="4.6" rx="1.4" fill="#E70023" />
      {/* zaryadlash qopqog‘i */}
      <rect x="27" y="25" width="8" height="6.4" rx="1.6" fill="#fff" stroke="#C9CFD6" strokeWidth=".6" />
      <path d="M31.6 26 l-2.2 2.6 h1.6 l-.8 2 2.4-2.8 h-1.6 l.8-1.8z" fill="#E70023" />
      {/* g‘ildiraklar */}
      {wheel(36)}
      {wheel(124)}
    </svg>
  );
}

export function HeroDrive({ season, image }: { season?: Season; image?: string | null }) {
  return (
    <div className="hero-drive pointer-events-none relative h-16 overflow-hidden md:h-20" aria-hidden="true">
      {season && <Scenery season={season} />}
      {/* yo‘l */}
      <div className="absolute inset-x-0 bottom-3 h-[3px] bg-white/25" />
      <div className="hero-drive-dashes absolute inset-x-0 bottom-[3px] h-[2px]" />
      {/* zaryadlash ustuni */}
      <svg viewBox="0 0 28 48" className="absolute bottom-3 right-[4%] h-12 w-7 md:h-14">
        <rect x="4" y="4" width="16" height="44" rx="3" fill="#fff" opacity=".9" />
        <rect x="7" y="9" width="10" height="8" rx="1.5" fill="#E70023" />
        <path d="M13 21l-4 7h3.5l-1.5 6 5-8h-3.5l1.5-5z" fill="#E70023" />
        <path d="M20 16c5 0 6 4 6 8v10" fill="none" stroke="#fff" strokeWidth="2" opacity=".9" />
      </svg>
      {/* avtomobil */}
      <div className="hero-drive-car absolute bottom-3 left-0 w-28 md:w-32">
        <div className="hero-drive-battery mx-auto mb-1 flex h-3 w-9 items-center rounded-[3px] border-2 border-white p-[1px]">
          <span className="block h-full rounded-[1px] bg-white" />
        </div>
        <div className="relative">
          {image ? (
            // Admin → Saytdagi fotolar → “Yo‘lda yuradigan kichik elektromobil” (foni shaffof, o‘ngga qaragan)
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="hero-drive-body block h-auto w-full" />
          ) : (
            <>
              {/* Qorong‘i rejimda faralar yonadi: avtomobil oldidagi yorug‘lik nuri */}
              <span className="hero-beam absolute left-[94%] h-6 w-28 md:w-36" style={{ bottom: "calc(52% - 12px)" }} />
              <DrawnCar />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
