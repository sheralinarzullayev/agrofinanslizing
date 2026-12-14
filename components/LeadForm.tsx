"use client";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Send, Upload } from "lucide-react";
import type { ClientType } from "@/lib/calc";
import type { Dict } from "@/lib/i18n";
import { formatPhone, num, phoneDigits } from "@/lib/format";
import { fill } from "@/lib/t";
import { track } from "@/lib/track";
import { Todo } from "./Rich";
import { Turnstile, readTurnstile } from "./Turnstile";
import type { PrefillDetail } from "./Calculator";

type Props = {
  lang: string;
  t: Dict["form"];
  types: Dict["calc"]["types"];
  models: { slug: string; name: string }[];
  privacyHref: string;
  govAvailable: boolean;
  variant?: "full" | "gov";
  agencies?: { id: string; t: string }[];
  agencyLabel?: string;
  telegramBotUrl: string | null;
  turnstileKey?: string;
  initialModel?: string;
  maxFileMb: number;
  maxFiles: number;
};

type Errors = Partial<Record<"name" | "phone" | "consent" | "file" | "server", string>>;

export function LeadForm(p: Props) {
  const { t } = p;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState<ClientType>(p.variant === "gov" ? "gov" : "individual");
  const [model, setModel] = useState(p.initialModel || "");
  const [region, setRegion] = useState("");
  const [agency, setAgency] = useState("");
  const [comment, setComment] = useState("");
  const [consent, setConsent] = useState(false);
  const [calc, setCalc] = useState<{ price: number; down: number; term: number } | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [stage, setStage] = useState<"form" | "sending" | "files" | "uploading" | "done">("form");
  const [leadId, setLeadId] = useState("");
  const [filesOk, setFilesOk] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  // URL parametrlari (kalkulyatordan o‘tilganda) va shu sahifadagi kalkulyatordan to‘ldirish
  useEffect(() => {
    const apply = (d: Partial<PrefillDetail>) => {
      if (d.model !== undefined && (d.model === "" || p.models.some((m) => m.slug === d.model))) setModel(d.model);
      if (d.type && (d.type !== "gov" || p.govAvailable)) setType(p.variant === "gov" ? "gov" : d.type);
      if (d.price && d.term) setCalc({ price: d.price, down: d.down ?? 0, term: d.term });
    };
    const q = new URLSearchParams(window.location.search);
    if (q.has("model") || q.has("price")) {
      apply({ model: q.get("model") || "", type: (q.get("type") as ClientType) || undefined, price: Number(q.get("price")) || 0, down: Number(q.get("down")) || 0, term: Number(q.get("term")) || 0 });
    }
    const onPrefill = (e: Event) => apply((e as CustomEvent<PrefillDetail>).detail);
    window.addEventListener("afl:prefill", onPrefill);
    return () => window.removeEventListener("afl:prefill", onPrefill);
  }, [p.models, p.govAvailable, p.variant]);

  useEffect(() => {
    if (stage === "done") doneRef.current?.focus();
  }, [stage]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (name.trim().length < 2) e.name = t.errors.name;
    if (phone.length !== 9) e.phone = t.errors.phone;
    if (!consent) e.consent = t.errors.consent;
    return e;
  };

  const submit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setStage("sending");
    const fd = new FormData(ev.currentTarget);
    try {
      const res = await fetch("/api/lead/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "lead",
          name: name.trim(),
          phone: "+998" + phone,
          clientType: type,
          model: model || null,
          price: calc?.price ?? null,
          downPercent: calc?.down ?? null,
          termMonths: calc?.term ?? null,
          region: region || null,
          agency: agency || null,
          comment: comment.trim() || null,
          consent,
          website: fd.get("website") || "",
          lang: p.lang,
          page: window.location.pathname,
          turnstileToken: readTurnstile(formRef.current),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "server");
      setLeadId(data.id);
      track("lead_submit", { lead_id: data.id, client_type: type, model: model || "none", region: region || "none", form: p.variant || "full" });
      setStage("files");
    } catch {
      setErrors({ server: t.errors.server });
      setStage("form");
      requestAnimationFrame(() => summaryRef.current?.focus());
    }
  };

  const upload = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const input = ev.currentTarget.elements.namedItem("files") as HTMLInputElement;
    const files = Array.from(input.files || []);
    const bad = !files.length || files.length > p.maxFiles || files.some((f) => f.size > p.maxFileMb * 1024 * 1024 || !/\.(pdf|jpe?g)$/i.test(f.name));
    if (bad) {
      setErrors({ file: t.errors.file });
      return;
    }
    setErrors({});
    setStage("uploading");
    const fd = new FormData();
    fd.append("id", leadId);
    files.forEach((f) => fd.append("files", f));
    try {
      const res = await fetch("/api/lead/files/", { method: "POST", body: fd });
      if (!res.ok) throw new Error();
      setFilesOk(true);
      track("lead_files_upload", { lead_id: leadId, count: files.length });
      setStage("done");
    } catch {
      setErrors({ file: t.errors.server });
      setStage("files");
    }
  };

  if (stage === "done" || stage === "files" || stage === "uploading") {
    return (
      <div className="card p-6 md:p-8">
        {stage === "done" ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-brand" aria-hidden="true" />
            <h3 ref={doneRef} tabIndex={-1} className="mt-4 text-2xl font-extrabold">{t.thanksTitle}</h3>
            <p className="mt-2 text-ink-2">{fill(t.thanksText, { id: leadId })}</p>
            {filesOk && <p className="mt-1 font-semibold text-brand">{t.filesSent}</p>}
            <div className="mt-6">
              {p.telegramBotUrl ? (
                <a className="btn btn-brand" href={`${p.telegramBotUrl}?start=${encodeURIComponent(leadId)}`} target="_blank" rel="noopener" onClick={() => track("telegram_click", { place: "thanks" })}>
                  <Send className="h-5 w-5" aria-hidden="true" /> {t.track}
                </a>
              ) : (
                <p>{t.track}: <Todo>TO‘LDIRING: Telegram bot havolasi</Todo></p>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={upload} noValidate>
            <p className="text-sm font-semibold text-brand">{fill(t.step, { n: 2 })}</p>
            <h3 className="mt-1 text-xl font-extrabold">{t.step2Title}</h3>
            <p className="mt-2 text-ink-2">{t.step2Text}</p>
            <label htmlFor="lead-files" className="field-label mt-5">{t.upload}</label>
            <input id="lead-files" name="files" type="file" multiple accept=".pdf,.jpg,.jpeg,application/pdf,image/jpeg" className="field !py-2.5" aria-invalid={!!errors.file} aria-describedby={errors.file ? "lead-files-err" : undefined} />
            {errors.file && <p id="lead-files-err" className="field-error" role="alert">{errors.file}</p>}
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="submit" className="btn btn-brand" disabled={stage === "uploading"}>
                <Upload className="h-5 w-5" aria-hidden="true" /> {stage === "uploading" ? t.sending : t.uploadSend}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setStage("done")}>{t.skip}</button>
            </div>
          </form>
        )}
      </div>
    );
  }

  const errList = Object.entries(errors).filter(([, v]) => v);
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="card p-5 md:p-8" aria-describedby="lead-lead">
      <p className="text-sm font-semibold text-brand">{fill(t.step, { n: 1 })}</p>
      <p id="lead-lead" className="mt-1 text-ink-2">{t.lead}</p>

      {errList.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="mt-4 rounded-xl border border-[#b42318] bg-[#fef3f2] p-4 text-[#7a1a12]">
          <p className="font-bold">{errors.server || t.errors.summary}</p>
          {!errors.server && (
            <ul className="mt-1 list-disc pl-5 text-sm">
              {errList.map(([k, v]) => <li key={k}><a href={`#lead-${k}`} className="underline">{v}</a></li>)}
            </ul>
          )}
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-name" className="field-label">{t.name} <span className="text-[#b42318]" aria-hidden="true">*</span><span className="sr-only">({t.required})</span></label>
          <input id="lead-name" name="name" className="field" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required aria-invalid={!!errors.name} aria-describedby={errors.name ? "lead-name-err" : undefined} />
          {errors.name && <p id="lead-name-err" className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="lead-phone" className="field-label">{t.phone} <span className="text-[#b42318]" aria-hidden="true">*</span><span className="sr-only">({t.required})</span></label>
          <input
            id="lead-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="field tabular-nums"
            placeholder="+998 __ ___ __ __"
            value={phone ? formatPhone(phone) : ""}
            onChange={(e) => setPhone(phoneDigits(e.target.value))}
            required
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "lead-phone-err" : undefined}
          />
          {errors.phone && <p id="lead-phone-err" className="field-error">{errors.phone}</p>}
        </div>

        {p.variant === "gov" ? (
          <div>
            <label htmlFor="lead-agency" className="field-label">{p.agencyLabel}</label>
            <select id="lead-agency" className="field" value={agency} onChange={(e) => setAgency(e.target.value)}>
              <option value="">—</option>
              {p.agencies?.map((a) => <option key={a.id} value={a.t}>{a.t}</option>)}
            </select>
          </div>
        ) : (
          <div>
            <label htmlFor="lead-type" className="field-label">{t.clientType}</label>
            <select id="lead-type" className="field" value={type} onChange={(e) => setType(e.target.value as ClientType)}>
              <option value="individual">{p.types.individual}</option>
              <option value="legal">{p.types.legal}</option>
              {p.govAvailable && <option value="gov">{p.types.gov}</option>}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="lead-model" className="field-label">{t.model}</label>
          <select id="lead-model" className="field" value={model} onChange={(e) => setModel(e.target.value)}>
            <option value="">{t.modelNone}</option>
            {p.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
          </select>
        </div>

        {calc && (
          <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand sm:col-span-2">
            {fill(t.downTerm, { down: calc.down, term: calc.term, price: num(calc.price) })}
          </p>
        )}

        <div className="sm:col-span-2">
          <label htmlFor="lead-region" className="field-label">{t.region}</label>
          <select id="lead-region" className="field" value={region} onChange={(e) => setRegion(e.target.value)} autoComplete="address-level1">
            <option value="">{t.regionPick}</option>
            {t.regions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="lead-comment" className="field-label">{t.comment}</label>
          <textarea id="lead-comment" className="field min-h-24" maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
      </div>

      {/* honeypot: odamlar ko‘rmaydi, botlar to‘ldiradi */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="lead-website">Website</label>
        <input id="lead-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-5">
        <label htmlFor="lead-consent" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input id="lead-consent" type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-brand" checked={consent} onChange={(e) => setConsent(e.target.checked)} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "lead-consent-err" : undefined} />
          <span>
            {t.consent}{" "}
            <a href={p.privacyHref} className="font-semibold text-brand underline" target="_blank" rel="noopener">{t.consentLink}</a>
          </span>
        </label>
        {errors.consent && <p id="lead-consent-err" className="field-error">{errors.consent}</p>}
      </div>

      <Turnstile siteKey={p.turnstileKey} />

      <button type="submit" className="btn btn-accent mt-6 w-full sm:w-auto" disabled={stage === "sending"}>
        {stage === "sending" ? t.sending : t.submit}
      </button>
    </form>
  );
}
