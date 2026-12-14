"use client";
import { useRef, useState } from "react";
import { formatPhone, phoneDigits } from "@/lib/format";
import { track } from "@/lib/track";
import { Turnstile, readTurnstile } from "./Turnstile";

type T = { button: string; success: string; phone: string; consent: string; consentLink: string; errPhone: string; errConsent: string; errServer: string; sending: string };
export function CallbackForm({ t, lang, privacyHref, turnstileKey }: { t: T; lang: string; privacyHref: string; turnstileKey?: string }) {
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const ref = useRef<HTMLFormElement>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phone.length !== 9) return setErr(t.errPhone);
    if (!consent) return setErr(t.errConsent);
    setErr("");
    setState("sending");
    const fd = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/lead/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "callback", phone: "+998" + phone, consent, website: fd.get("website") || "", lang, page: location.pathname, turnstileToken: readTurnstile(ref.current) }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) throw new Error();
      track("lead_submit", { lead_id: d.id, form: "callback" });
      setState("done");
    } catch {
      setErr(t.errServer);
      setState("idle");
    }
  };

  if (state === "done") return <p role="status" className="rounded-2xl bg-white/10 p-5 text-lg font-bold">{t.success}</p>;
  return (
    <form ref={ref} onSubmit={submit} noValidate className="w-full max-w-xl">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="cb-phone" className="sr-only">{t.phone}</label>
        <input
          id="cb-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+998 __ ___ __ __"
          className="field flex-1 tabular-nums !text-ink"
          value={phone ? formatPhone(phone) : ""}
          onChange={(e) => setPhone(phoneDigits(e.target.value))}
          aria-invalid={!!err && phone.length !== 9}
          aria-describedby={err ? "cb-err" : undefined}
        />
        <button className="btn btn-accent" disabled={state === "sending"}>{state === "sending" ? t.sending : t.button}</button>
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm text-white/85">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-accent" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{t.consent} <a href={privacyHref} className="font-semibold underline" target="_blank" rel="noopener">{t.consentLink}</a></span>
      </label>
      <Turnstile siteKey={turnstileKey} />
      {err && <p id="cb-err" role="alert" className="mt-2 font-semibold text-[#ffd0cc]">{err}</p>}
    </form>
  );
}
