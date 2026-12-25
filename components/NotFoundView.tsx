"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EvRunner, type RunnerText } from "./EvRunner";

type T = { title: string; text: string; home: string } & RunnerText;
// 404 matni manzildagi til bo‘yicha tanlanadi (server tomonda headers() ishlatilmaydi — aks holda butun sayt dinamik bo‘lib qoladi)
export function NotFoundView({ texts }: { texts: Record<string, T> }) {
  const seg = usePathname()?.split("/")[1] ?? "uz";
  const lang = seg in texts ? seg : "uz";
  const d = texts[lang];
  return (
    <section className="section">
      <div className="container-x max-w-xl text-center">
        <p className="text-7xl font-extrabold text-brand">404</p>
        <h1 className="mt-4 text-3xl font-extrabold">{d.title}</h1>
        <p className="mt-2 text-ink-2">{d.text}</p>
        <Link href={`/${lang}/`} className="btn btn-brand mt-6">{d.home}</Link>
      </div>
      <div className="container-x"><EvRunner t={d} /></div>
    </section>
  );
}
