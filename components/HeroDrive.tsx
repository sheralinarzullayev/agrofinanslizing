// Bosh sahifa yuqori blokining pastida jonli lavha: yo‘l bo‘ylab elektromobil yurib boradi, ustidagi batareya to‘lib boradi,
// oxirida zaryadlash ustuni. Faqat SVG + CSS (JavaScript’siz, saytni sekinlashtirmaydi).
// “Harakatsiz” rejim (prefers-reduced-motion yoki maxsus imkoniyatlar paneli) — animatsiya to‘xtaydi, rasm qoladi.
export function HeroDrive() {
  return (
    <div className="hero-drive pointer-events-none relative h-16 overflow-hidden md:h-20" aria-hidden="true">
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
      <div className="hero-drive-car absolute bottom-3 left-0 w-24 md:w-28">
        {/* Qorong‘i rejimda faralar yonadi: avtomobil oldidagi yorug‘lik nuri */}
        <span className="hero-beam absolute bottom-[14%] left-[93%] h-10 w-28 md:w-36" />
        <div className="hero-drive-battery mx-auto mb-1 flex h-3 w-9 items-center rounded-[3px] border-2 border-white p-[1px]">
          <span className="block h-full rounded-[1px] bg-white" />
        </div>
        <svg viewBox="0 0 120 48" className="hero-drive-body w-full">
          <path d="M12 30 C18 16 34 10 58 10 C76 10 88 16 98 26 L108 28 C113 29 115 33 114 37 L113 40 L8 40 L7 35 C7 32 9 30 12 30 Z" fill="#fff" />
          <path d="M30 27 C35 18 44 15 56 15 L57 27 Z M62 15 C74 15 82 19 89 27 L62 27 Z" fill="#E70023" opacity=".35" />
          <rect className="hero-lamp" x="106" y="30" width="7" height="3.5" rx="1.75" fill="#E70023" opacity=".55" />
          <path d="M57 29 l-3 6 h3.5 l-1.5 5 5-7 h-3.5 l2-4z" fill="#E70023" />
          <g className="hero-drive-wheel" style={{ transformOrigin: "30px 40px" }}><circle cx="30" cy="40" r="8" fill="#1B232D" /><circle cx="30" cy="40" r="3.5" fill="#c8ced6" /><rect x="29" y="33" width="2" height="14" fill="#c8ced6" opacity=".6" /></g>
          <g className="hero-drive-wheel" style={{ transformOrigin: "92px 40px" }}><circle cx="92" cy="40" r="8" fill="#1B232D" /><circle cx="92" cy="40" r="3.5" fill="#c8ced6" /><rect x="91" y="33" width="2" height="14" fill="#c8ced6" opacity=".6" /></g>
        </svg>
      </div>
    </div>
  );
}
