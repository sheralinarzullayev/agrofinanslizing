import { Breadcrumbs } from "./Breadcrumbs";

export function PageHead({ crumbs, crumbsLabel, title, lead, children }: { crumbs: { name: string; href: string }[]; crumbsLabel: string; title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <section className="border-b border-line bg-white">
      <div className="container-x py-8 md:py-12">
        <Breadcrumbs items={crumbs} label={crumbsLabel} />
        <h1 className="mt-4 text-[clamp(1.9rem,1.3rem+2.4vw,3rem)] font-extrabold leading-tight tracking-tight">{title}</h1>
        {lead && <p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink-2">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
