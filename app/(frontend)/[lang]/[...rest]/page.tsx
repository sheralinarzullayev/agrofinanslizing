import { notFound } from "next/navigation";
export default function CatchAll() {
  notFound();
}

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
