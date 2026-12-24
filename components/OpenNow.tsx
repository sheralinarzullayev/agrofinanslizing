"use client";
// “Hozir ochiq / yopiq” — brauzerda hisoblanadi (sahifa keshlangan bo‘lsa ham to‘g‘ri), har daqiqada yangilanadi.
import { useEffect, useState } from "react";
import type { Schedule } from "@/lib/cms";
import { openState, type SchedT } from "@/lib/schedule";

export function OpenNow({ s, t, className = "" }: { s: Schedule; t: SchedT; className?: string }) {
  const [st, setSt] = useState<ReturnType<typeof openState> | null>(null);
  useEffect(() => {
    const tick = () => setSt(openState(s, t));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [s, t]);
  if (!st) return null;
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-bold ${className}`}>
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${st.open ? "bg-emerald-500" : "bg-grey-2"}`} aria-hidden="true" />
      {st.text}
    </span>
  );
}
