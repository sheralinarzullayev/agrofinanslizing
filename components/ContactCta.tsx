import { Phone, Send } from "lucide-react";
import { getDict, type Locale } from "@/lib/i18n";
import { getData } from "@/lib/cms";
import { TrackLink } from "./TrackLink";
import { Todo } from "./Rich";

// Sahifa oxiridagi aloqa bloki: telefon va Telegram (saytda formalar yo‘q)
export async function ContactCta({ lang, place, title }: { lang: Locale; place: string; title?: string }) {
  const d = getDict(lang);
  const { site } = await getData();
  const c = site.company;
  return (
    <div className="flex flex-col gap-6 rounded-[28px] bg-ink p-6 text-white md:p-10 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 className="h2">{title ?? d.bottomCta.title}</h2>
        <p className="mt-2 text-lg text-white/80">{d.bottomCta.text}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <TrackLink event="phone_click" params={{ place }} href={`tel:${c.phone}`} className="btn btn-accent text-lg">
          <Phone className="h-5 w-5" aria-hidden="true" /> {c.phoneDisplay}
        </TrackLink>
        {c.telegramUrl ? (
          <TrackLink event="telegram_click" params={{ place }} href={c.telegramUrl} target="_blank" rel="noopener" className="btn btn-onDark text-lg">
            <Send className="h-5 w-5" aria-hidden="true" /> {d.common.telegram}
          </TrackLink>
        ) : (
          <span className="self-center"><Todo>TO‘LDIRING: Telegram</Todo></span>
        )}
      </div>
    </div>
  );
}
