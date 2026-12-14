"use client";
import Script from "next/script";

// Cloudflare Turnstile — kalit berilmasa hech narsa chiqarmaydi (server honeypot + rate-limit bilan himoyalaydi)
export function Turnstile({ siteKey }: { siteKey?: string }) {
  if (!siteKey) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
      <div className="cf-turnstile mt-4" data-sitekey={siteKey} data-size="flexible" />
    </>
  );
}
export function readTurnstile(form: HTMLFormElement | null): string | null {
  const el = form?.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]');
  return el?.value || null;
}
