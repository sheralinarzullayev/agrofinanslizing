"use client";
// Spamdan himoyalangan email havolasi: manzil serverdan kod ko‘rinishida keladi (lib/mail-code.ts) va faqat brauzerda ochiladi.
// Sahifa yuklanguncha “info [at] agrofinanslizing.uz” ko‘rinadi; keyin oddiy mailto havolasi bo‘ladi.
import { useEffect, useState } from "react";
import { track } from "@/lib/track";

const decode = (code: string) => {
  try { return [...new TextDecoder().decode(Uint8Array.from(atob(code), (c) => c.charCodeAt(0)))].reverse().join(""); } catch { return ""; }
};

type Props = {
  code: string; u: string; d: string; className?: string; subject?: string; title?: string;
  event?: string; params?: Record<string, unknown>; children?: React.ReactNode; hideAddress?: boolean; addressClass?: string;
};

export function MailLink({ code, u, d, className, subject, title, event, params, children, hideAddress, addressClass }: Props) {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => setEmail(decode(code)), [code]);
  const href = email ? `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}` : undefined;
  return (
    <a href={href} className={className} title={title} onClick={() => event && track(event, params)}>
      {children}
      {!hideAddress && <span className={addressClass}>{email ?? `${u} [at] ${d}`}</span>}
    </a>
  );
}
