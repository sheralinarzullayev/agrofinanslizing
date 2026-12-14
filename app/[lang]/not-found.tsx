import Link from "next/link";
import { headers } from "next/headers";
import { getDict, isLocale } from "@/lib/i18n";

export default async function NotFound() {
  const h = await headers();
  const seg = (h.get("x-pathname") || "").split("/")[1] || "uz";
  const lang = isLocale(seg) ? seg : "uz";
  const d = getDict(lang);
  return (
    <section className="section">
      <div className="container-x max-w-xl text-center">
        <p className="text-7xl font-extrabold text-brand">404</p>
        <h1 className="mt-4 text-3xl font-extrabold">{d.notFound.title}</h1>
        <p className="mt-2 text-ink-2">{d.notFound.text}</p>
        <Link href={`/${lang}/`} className="btn btn-brand mt-6">{d.notFound.home}</Link>
      </div>
    </section>
  );
}
