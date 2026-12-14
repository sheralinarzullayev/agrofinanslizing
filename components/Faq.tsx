import { ChevronDown } from "lucide-react";
import { Rich } from "./Rich";
import { JsonLd } from "./JsonLd";

export function Faq({ title, items, withSchema = true }: { title: string; items: { q: string; a: string }[]; withSchema?: boolean }) {
  // FAQPage schema’ga faqat tasdiqlangan (belgisiz) javoblar kiritiladi
  const clean = items.filter((i) => !/\[.+\]/.test(i.a));
  return (
    <section className="section" aria-labelledby="faq-h">
      <div className="container-x max-w-3xl">
        <h2 id="faq-h" className="h2 mb-8">{title}</h2>
        <div className="divide-y divide-line card">
          {items.map((it, i) => (
            <details key={i} className="group px-5 md:px-6" {...(i === 0 ? { open: true } : {})}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-bold text-[1.05rem] [&::-webkit-details-marker]:hidden">
                {it.q}
                <ChevronDown className="h-5 w-5 shrink-0 text-brand transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="pb-5 -mt-1 leading-relaxed text-ink-2"><Rich text={it.a} /></p>
            </details>
          ))}
        </div>
      </div>
      {withSchema && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: clean.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
          }}
        />
      )}
    </section>
  );
}
