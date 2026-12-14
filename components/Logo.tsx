// Rasmiy logotip (brendbuk): oq fonda — to‘liq rangli, to‘q/rangli fonda — faqat oq versiya.
// Fayllar: public/logo.svg, public/logo-white.svg (asl fayldan vektorlashtirilgan, nisbat 2000×228).
export function Logo({ onDark = false, className = "h-[26px] w-auto" }: { onDark?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={onDark ? "/logo-white.svg" : "/logo.svg"} alt="Agro Finans Lizing" width={228} height={26} className={className} />
  );
}
