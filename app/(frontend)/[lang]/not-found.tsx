import type { Metadata } from "next";
import { getDict, locales } from "@/lib/i18n";
import { NotFoundView } from "@/components/NotFoundView";

export const metadata: Metadata = { title: "404 — Agro Finans Lizing", robots: { index: false, follow: true } };

export default function NotFound() {
  return <NotFoundView texts={Object.fromEntries(locales.map((l) => [l, getDict(l).notFound]))} />;
}
