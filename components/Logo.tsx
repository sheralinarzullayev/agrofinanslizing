// Rasmiy logotip (brendbuk): oq fonda — to‘liq rangli, to‘q/rangli fonda — faqat oq versiya.
// Fayllar: public/logo.svg, public/logo-white.svg (asl fayldan vektorlashtirilgan, nisbat 2000×228).
// Qorong‘i rejimda (onDark bo‘lmasa ham) oq versiya ko‘rsatiladi.
/* eslint-disable @next/next/no-img-element */
export function Logo({ onDark = false, className = "h-[26px] w-auto" }: { onDark?: boolean; className?: string }) {
  if (onDark) return <img src="/logo-white.svg" alt="Agro Finans Lizing" width={228} height={26} className={className} />;
  return (
    <>
      <img src="/logo.svg" alt="Agro Finans Lizing" width={228} height={26} className={`${className} dark:hidden`} />
      <img src="/logo-white.svg" alt="Agro Finans Lizing" width={228} height={26} className={`${className} hidden dark:inline`} />
    </>
  );
}
