"use client";
// Admin → Rasmlar → rasm sahifasi: shu rasm bo‘yicha ogohlantirishlar (cms/media-check.ts)
import { useFormFields } from "@payloadcms/ui";
import { mediaIssues } from "../media-check";

export function MediaCheck() {
  const f = useFormFields(([fields]) => fields);
  const v = (k: string) => f[k]?.value as never;
  if (!v("filename")) return null;
  const issues = mediaIssues({
    filename: v("filename"), mimeType: v("mimeType"), width: v("width"), height: v("height"), filesize: v("filesize"),
    alt: { uz: v("alt.uz"), ru: v("alt.ru"), en: v("alt.en") },
  });
  const warn = issues.filter((i) => i.level === "warn");
  return (
    <div style={{ border: `1px solid ${warn.length ? "#e0b44a" : "var(--theme-success-250, #b5e3c4)"}`, background: warn.length ? "rgba(224,180,74,.08)" : "transparent", borderRadius: 8, padding: "12px 16px", margin: "0 0 20px" }}>
      <strong>{warn.length ? `Rasm tekshiruvi: ${warn.length} ta ogohlantirish` : "Rasm tekshiruvi: ✓ muammo yo‘q"}</strong>
      {issues.length > 0 && (
        <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 14 }}>
          {issues.map((i) => <li key={i.text} style={{ color: i.level === "warn" ? "inherit" : "var(--theme-elevation-500)" }}>{i.text}</li>)}
        </ul>
      )}
    </div>
  );
}
