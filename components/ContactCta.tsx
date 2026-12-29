import { Phone, Send, Mail } from "lucide-react";
import { MailLink } from "@/components/MailLink";
import { mailCode, mailParts } from "@/lib/mail-code";
import { getDict, type Locale } from "@/lib/i18n";
import { getData } from "@/lib/cms";
import { TrackLink } from "./TrackLink";
import { Todo } from "./Rich";

// Sahifa oxiridagi aloqa bloki: telefon va Telegram (saytda formalar yo‘q)
export async function ContactCta({ lang, place, title, text, email = false }: { lang: Locale; place: string; title?: string; text?: string; email?: boolean }) {
  const d = getDict(lang);
  const { site } = await getData();
  const c = site.company;
  return (
    <div className="flex flex-col gap-6 rounded-[28px] bg-night p-6 text-white md:p-10 lg:flex-row lg:items-center lg:justify-between">
      <div className="lg:max-w-xl">
        <h2 className="h2">{title ?? d.bottomCta.title}</h2>
        <p className="mt-2 text-lg text-white/80">{text ?? d.bottomCta.text}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end [&_a]:whitespace-nowrap [&>span]:whitespace-nowrap">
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
        {email && (c.email ? (
          <MailLink code={mailCode(c.email)} {...mailParts(c.email)} event="email_click" params={{ place }} className="btn btn-onDark text-lg">
            <Mail className="h-5 w-5" aria-hidden="true" />{" "}
          </MailLink>
        ) : (
          <span className="self-center"><Todo>TO‘LDIRING: email</Todo></span>
        ))}
      </div>
    </div>
  );
}
