"use client";
// Admin → Lizing shartlari: muddat maydonlari ostida saytda qanday ko‘rinishini darhol ko‘rsatadi
import { useFormFields } from "@payloadcms/ui";

export function TermNote() {
  const lo = useFormFields(([f]) => f.termMin?.value) as number | undefined;
  const hi = useFormFields(([f]) => f.termMax?.value) as number | undefined;
  if (!lo || !hi) return null;
  const y = String(Math.round((hi / 12) * 10) / 10).replace(".", ",");
  return (
    <p style={{ margin: "-8px 0 24px", color: "var(--theme-elevation-500)", fontSize: 13 }}>
      Saytda: «{lo} oydan {hi} oygacha», sarlavhalarda — «{y} yilgacha». Bosh sahifa sarlavhasi va tavsifi, “Afzalliklar” kartochkasi, aksiya shartlari,
      “Lizing shartlari” jadvali va savol-javob — 4 tilda shu qiymatlar bilan chiqadi.
    </p>
  );
}
