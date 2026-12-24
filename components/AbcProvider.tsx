"use client";
import { createContext, useContext } from "react";
import { toNewAbc } from "@/lib/abc";

// Brauzer komponentlari uchun: O‘Z versiya yangi alifboda chiqayotgan bo‘lsa (layout’dan uzatiladi)
const Ctx = createContext(false);

export function AbcProvider({ on, children }: { on: boolean; children: React.ReactNode }) {
  return <Ctx.Provider value={on}>{children}</Ctx.Provider>;
}

/** Matnni kerak bo‘lsa yangi alifboga o‘giradigan funksiya */
export function useAbc(): (s: string) => string {
  const on = useContext(Ctx);
  return on ? toNewAbc : (s) => s;
}
