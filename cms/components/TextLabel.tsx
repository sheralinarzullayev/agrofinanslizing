"use client";
// “Sayt matnlari”: maydon sarlavhasi — hozirgi O‘Z matni (yozish bilan birga yangilanadi).
// Bo‘sh bo‘lsa — koddagi standart matn. Ro‘yxat elementlari uchun ham (Element 01 o‘rniga matnning boshi).
import { useFormFields, useRowLabel } from "@payloadcms/ui";

const short = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const strip = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

type LabelProps = { path?: string; field?: { label?: unknown; name?: string } };

export function TextGroupLabel({ path, field }: LabelProps) {
  const p = path ?? field?.name ?? "";
  const cur = useFormFields(([fields]) => fields[`${p}.uz`]?.value);
  const fallback = typeof field?.label === "string" ? field.label : "";
  const text = typeof cur === "string" && cur.trim() ? short(strip(cur)) : fallback;
  return <h3 className="group-field__title">{text}</h3>;
}

/** Ro‘yxat elementi: ichidagi birinchi to‘ldirilgan O‘Z matni */
export function TextRowLabel() {
  const { path, rowNumber } = useRowLabel<Record<string, unknown>>();
  const first = useFormFields(([fields]) => {
    const pre = `${path}.`;
    for (const [k, f] of Object.entries(fields)) {
      if (k.startsWith(pre) && k.endsWith(".uz") && typeof f?.value === "string" && f.value.trim()) return f.value;
    }
    return "";
  });
  const n = String((rowNumber ?? 0) + 1).padStart(2, "0");
  return <span>{first ? `${n}. ${short(strip(first), 80)}` : `Element ${n}`}</span>;
}
