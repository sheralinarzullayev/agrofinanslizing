"use client";
// Bayram tabrigi qatori (admin → Kontent → Bezaklar). Yopilsa — localStorage’da shu bayram uchun eslab qolinadi;
// qayta ochilganda miltillamasligi uchun layout’dagi kichik skript <html> ga “hb-closed” sinfini oldindan qo‘yadi.
import { Flag, Flower2, MoonStar, PartyPopper, Sparkles, X } from "lucide-react";
import type { Holiday } from "@/lib/cms";

const STYLE: Record<Holiday | "yubiley", { cls: string; Icon: typeof Flag }> = {
  yubiley: { cls: "bg-brand", Icon: PartyPopper },
  navruz: { cls: "bg-[#0b6b3a]", Icon: Flower2 },
  mustaqillik: { cls: "bg-[#0062a3]", Icon: Flag },
  yangiyil: { cls: "bg-brand-dark", Icon: Sparkles },
  ramazon: { cls: "bg-[#0b5d4b]", Icon: MoonStar },
  qurbon: { cls: "bg-[#0b5d4b]", Icon: MoonStar },
};

export function HolidayBanner({ kind, id, text, closeLabel }: { kind: Holiday | "yubiley"; id: string; text: string; closeLabel: string }) {
  const { cls, Icon } = STYLE[kind];
  const close = () => {
    try { localStorage.setItem("holiday-closed", id); } catch { /* maxfiy rejim */ }
    document.documentElement.classList.add("hb-closed");
  };
  return (
    <div className={`holiday-bar ${cls} text-white`} role="region" aria-label={text}>
      <div className="container-x flex min-h-10 items-center justify-center gap-2 py-1.5 pr-10 text-center text-sm font-bold relative">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{text}</span>
        <button type="button" onClick={close} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full hover:bg-white/15" aria-label={closeLabel}>
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
