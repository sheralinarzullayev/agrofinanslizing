"use client";
// GTM dataLayer hodisalari: lead_submit, calc_used, phone_click, telegram_click, document_download
declare global {
  interface Window { dataLayer?: Record<string, unknown>[] }
}
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}
