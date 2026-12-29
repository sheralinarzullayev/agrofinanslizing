// Rahbariyat (Jamiyat boshqaruvi, Kuzatuv kengashi…) matnini kartochkalar ko‘rinishida chiqarish.
// Admin’da matn odatdagidek yoziladi: har bir shaxs — sarlavha (H3: F.I.Sh.), qalin qator (lavozim),
// “Nomi: qiymati” qatorlari (tug‘ilgan yili, ma’lumoti…) va ro‘yxat (email, telefon, qabul kunlari).
// Matn shu tuzilishga mos kelmasa — oddiy matn sifatida chiqadi (CmsRichText).
import { MailLink } from "@/components/MailLink";
import { mailCode, mailParts } from "@/lib/mail-code";
import { CalendarClock, Mail, Phone } from "lucide-react";
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import { CmsRichText } from "@/components/CmsRichText";

type N = { type: string; tag?: string; text?: string; format?: number; children?: N[] };
type Line = { label: string | null; value: string };
type Person = { name: string; role: string; facts: Line[]; contacts: Line[] };

const textOf = (n: N): string => (n.type === "linebreak" ? "\n" : n.text ?? (n.children ?? []).map(textOf).join(""));
const lines = (n: N) => textOf(n).split("\n").map((s) => s.trim()).filter(Boolean);
const toLine = (s: string): Line => {
  const m = s.match(/^([^:]{2,40}):\s*(.+)$/);
  return m ? { label: m[1].trim(), value: m[2].trim() } : { label: null, value: s };
};
/** Paragraf butunlay qalin (lavozim qatori) */
const allBold = (n: N) => {
  const t = (n.children ?? []).filter((c) => c.type === "text" && c.text?.trim());
  return t.length > 0 && t.every((c) => ((c.format ?? 0) & 1) === 1);
};

/** Matnni shaxslarga ajratish: kamida 2 ta shaxs va tanish tuzilish bo‘lsa — natija, aks holda null */
export function splitPeople(data: unknown): { intro: N[]; people: Person[] } | null {
  const kids = (data as SerializedEditorState | null)?.root?.children as unknown as N[] | undefined;
  if (!kids?.length) return null;
  const intro: N[] = [], people: Person[] = [];
  for (const n of kids) {
    const isName = n.type === "heading" && (n.tag === "h3" || n.tag === "h4");
    if (isName) { people.push({ name: textOf(n).trim(), role: "", facts: [], contacts: [] }); continue; }
    const p = people.at(-1);
    if (!p) { intro.push(n); continue; }
    if (n.type === "paragraph") {
      if (!textOf(n).trim()) continue;
      if (allBold(n) && !p.facts.length) { p.role = [p.role, textOf(n).trim()].filter(Boolean).join(" "); continue; }
      p.facts.push(...lines(n).map(toLine));
    } else if (n.type === "list") {
      for (const li of n.children ?? []) p.contacts.push(...lines(li).map(toLine));
    } else return null; // rasm, jadval va h.k. — oddiy matn sifatida qoldiramiz
  }
  return people.length >= 2 && people.every((p) => p.name) ? { intro, people } : null;
}

const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/;
const telHref = (v: string) => {
  const d = v.replace(/\D/g, "");
  return d.length === 9 ? `tel:+998${d}` : d.startsWith("998") ? `tel:+${d}` : `tel:${d}`;
};
const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w.charAt(0)).join("").toLocaleUpperCase();

function Contact({ c }: { c: Line }) {
  const email = c.value.match(EMAIL)?.[0];
  const isPhone = !email && /^\+?[\d\s()-]{7,}$/.test(c.value);
  const cls = "inline-flex min-h-10 items-center gap-2 rounded-xl border border-line px-3 py-1.5 text-sm font-semibold";
  const label = c.label ? <span className="sr-only">{c.label}: </span> : null;
  if (email) return <MailLink code={mailCode(email)} {...mailParts(email)} className={`${cls} hover:border-brand hover:text-brand`} title={c.label ?? undefined} addressClass="break-all"><Mail className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{label}</MailLink>;
  if (isPhone) return <a href={telHref(c.value)} className={`${cls} whitespace-nowrap hover:border-brand hover:text-brand`} title={c.label ?? undefined}><Phone className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{label}{c.value}</a>;
  return (
    <span className={`${cls} bg-bg font-normal text-ink-2`}>
      <CalendarClock className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
      <span>{c.label && <span className="font-semibold text-ink">{c.label}: </span>}{c.value}</span>
    </span>
  );
}

export function PeopleCards({ data, fallback }: { data: unknown; fallback?: string }) {
  const s = splitPeople(data);
  if (!s) {
    // Bo‘lim matni kiritilmagan bo‘lsa — blok umuman ko‘rsatilmaydi (faqat hujjatlar ro‘yxati qoladi)
    const kids = (data as SerializedEditorState | null)?.root?.children ?? [];
    if (!kids.some((n) => textOf(n).trim() || (n as { type?: string }).type === "upload")) return fallback ? <div className="card p-5 md:p-7"><CmsRichText data={data} fallback={fallback} /></div> : null;
    return <div className="card p-5 md:p-7"><CmsRichText data={data} /></div>;
  }
  return (
    <>
      {s.intro.some((n) => textOf(n).trim()) && (
        <div className="card mb-6 p-5 md:p-7"><CmsRichText data={{ root: { ...(data as SerializedEditorState).root, children: s.intro } }} /></div>
      )}
      <ul className="grid gap-5 xl:grid-cols-2">
        {s.people.map((p, i) => (
          <li key={`${p.name}-${i}`} className={`card relative flex flex-col overflow-hidden p-5 md:p-6 ${i === 0 ? "xl:col-span-2" : ""}`}>
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand to-[#ff8a8a]" aria-hidden="true" />
            <div className="flex items-start gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand to-[#7a0010] text-lg font-extrabold text-white shadow-md" aria-hidden="true">{initials(p.name)}</span>
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold leading-snug md:text-xl">{p.name}</h3>
                {p.role && <p className="mt-1 font-semibold leading-snug text-brand">{p.role}</p>}
              </div>
            </div>
            {p.facts.length > 0 && (
              <dl className={`mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2 ${i === 0 ? "xl:grid-cols-4" : ""}`}>
                {p.facts.map((f, j) => (
                  <div key={j} className="min-w-0 rounded-xl bg-bg px-3 py-2">
                    {f.label && <dt className="text-xs font-semibold uppercase tracking-wide text-ink-2">{f.label}</dt>}
                    <dd className="font-semibold">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {p.contacts.length > 0 && <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">{p.contacts.map((c, j) => <Contact key={j} c={c} />)}</div>}
          </li>
        ))}
      </ul>
    </>
  );
}
