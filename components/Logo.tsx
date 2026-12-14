// Vaqtinchalik so‘z-belgi. Rasmiy logotip (SVG) brendbukdan olingach almashtiriladi: [BREND RANGLARI va LOGOTIP]
export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="#0F6B3E" />
        <path d="M10 25c0-8 5.5-14 16-14-1 9-6.5 14-13 14" fill="none" stroke="#F5A623" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M10 25l7-7" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className={`leading-none font-extrabold tracking-tight ${onDark ? "text-white" : "text-ink"}`}>
        <span className="block text-[17px]">Agro Finans</span>
        <span className={`block text-[12px] font-bold uppercase tracking-[0.18em] ${onDark ? "text-white/75" : "text-brand"}`}>Lizing</span>
      </span>
    </span>
  );
}
