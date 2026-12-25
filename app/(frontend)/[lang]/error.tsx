"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAbc } from "@/components/AbcProvider";

const t = {
  uz: { title: "Xatolik yuz berdi", text: "Sahifani yuklashda kutilmagan xato yuz berdi. Qaytadan urinib ko‘ring yoki bizga qo‘ng‘iroq qiling.", retry: "Qayta urinish", home: "Bosh sahifa" },
  oz: { title: "Хатолик юз берди", text: "Саҳифани юклашда кутилмаган хато юз берди. Қайтадан уриниб кўринг ёки бизга қўнғироқ қилинг.", retry: "Қайта уриниш", home: "Бош саҳифа" },
  ru: { title: "Произошла ошибка", text: "При загрузке страницы произошла непредвиденная ошибка. Попробуйте ещё раз или позвоните нам.", retry: "Повторить", home: "На главную" },
  en: { title: "Something went wrong", text: "An unexpected error occurred while loading the page. Please try again or call us.", retry: "Try again", home: "Home page" },
} as const;

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const lang = (usePathname()?.split("/")[1] ?? "uz") as keyof typeof t;
  const abc = useAbc(); // O‘Z + yangi alifbo yoqilgan bo‘lsa
  const r = t[lang] ?? t.uz;
  const x = { title: abc(r.title), text: abc(r.text), retry: abc(r.retry), home: abc(r.home) };
  useEffect(() => { console.error(error); }, [error]);
  // Ofis telefoni — sahifa tepasidagi havoladan (admin → Kompaniya va aloqa); topilmasa standart raqam
  const [tel, setTel] = useState({ href: "tel:+998781134349", text: "+998 78 113 43 49" });
  useEffect(() => {
    const a = [...document.querySelectorAll<HTMLAnchorElement>('a[href^="tel:"]')].find((x) => /\d{2}\s?\d{3}/.test(x.textContent ?? ""));
    if (a) setTel({ href: a.getAttribute("href")!, text: a.textContent!.trim() });
  }, []);
  return (
    <section className="section">
      <div className="container-x max-w-xl text-center">
        <p className="text-7xl font-extrabold text-brand">500</p>
        <h1 className="mt-4 text-3xl font-extrabold">{x.title}</h1>
        <p className="mt-2 text-ink-2">{x.text}</p>
        <p className="mt-2"><a href={tel.href} className="font-bold text-brand">{tel.text}</a></p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-brand">{x.retry}</button>
          <a href={`/${t[lang] ? lang : "uz"}/`} className="btn btn-ghost">{x.home}</a>
        </div>
        {error.digest && <p className="mt-6 text-xs text-ink-2">ID: {error.digest}</p>}
      </div>
    </section>
  );
}
