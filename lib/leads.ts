import "server-only";
import { mkdir, appendFile, writeFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";

export type Lead = {
  id: string; kind: "lead" | "callback"; createdAt: string;
  name?: string | null; phone: string; clientType?: string | null; model?: string | null;
  price?: number | null; downPercent?: number | null; termMonths?: number | null;
  region?: string | null; agency?: string | null; comment?: string | null;
  lang: string; page: string; ip?: string;
};

const env = (k: string) => process.env[k] || "";
export const channels = () => ({
  telegram: !!(env("TELEGRAM_BOT_TOKEN") && env("TELEGRAM_CHAT_ID")),
  email: !!(env("SMTP_HOST") && env("LEADS_EMAIL_TO")),
  crm: !!env("CRM_WEBHOOK_URL"),
  store: !!env("LEADS_DIR"),
});

// --- oddiy rate-limit (bitta server instansiyasi uchun) ---
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max = 5, windowMs = 10 * 60_000) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  return arr.length > max;
}

// Berilgan ariza ID’lari (hujjat yuklash faqat yangi yaratilgan arizaga ruxsat etiladi)
const issued = new Map<string, number>();
export function newId() {
  const id = "AFL-" + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).slice(2, 5).toUpperCase();
  issued.set(id, Date.now());
  return id;
}
export const idValid = (id: string) => {
  const t = issued.get(id);
  return !!t && Date.now() - t < 60 * 60_000;
};

export async function verifyTurnstile(token: string | null | undefined, ip?: string) {
  const secret = env("TURNSTILE_SECRET_KEY");
  if (!secret) return true;
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token, ...(ip ? { remoteip: ip } : {}) });
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body }).then((x) => x.json()).catch(() => ({ success: false }));
  return !!r.success;
}

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
const fmt = (n?: number | null) => (n == null ? "—" : n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " "));

export function leadText(l: Lead) {
  const rows: [string, string | null | undefined][] = [
    ["Ariza", `${l.id} (${l.kind === "callback" ? "qayta qo‘ng‘iroq" : "lizing arizasi"})`],
    ["Ism", l.name], ["Telefon", l.phone], ["Mijoz turi", l.clientType], ["Idora", l.agency], ["Model", l.model],
    ["Narx", l.price ? fmt(l.price) + " so‘m" : null], ["Boshl. to‘lov", l.downPercent != null ? l.downPercent + "%" : null],
    ["Muddat", l.termMonths ? l.termMonths + " oy" : null], ["Viloyat", l.region], ["Izoh", l.comment],
    ["Til / sahifa", `${l.lang} · ${l.page}`], ["Vaqt", l.createdAt],
  ];
  return rows.filter(([, v]) => v).map(([k, v]) => `<b>${k}:</b> ${esc(String(v))}`).join("\n");
}

export async function deliver(l: Lead): Promise<{ delivered: string[]; failed: string[] }> {
  const ch = channels();
  const delivered: string[] = [];
  const failed: string[] = [];
  const text = leadText(l);
  const tasks: [string, () => Promise<unknown>][] = [];
  if (ch.store) tasks.push(["store", async () => {
    const dir = path.resolve(env("LEADS_DIR"));
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, `leads-${l.createdAt.slice(0, 7)}.jsonl`), JSON.stringify(l) + "\n", { mode: 0o600 });
  }]);
  if (ch.telegram) tasks.push(["telegram", async () => {
    const r = await fetch(`https://api.telegram.org/bot${env("TELEGRAM_BOT_TOKEN")}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env("TELEGRAM_CHAT_ID"), text, parse_mode: "HTML" }),
    });
    if (!r.ok) throw new Error("telegram " + r.status);
  }]);
  if (ch.email) tasks.push(["email", () => mailer().sendMail({
    from: env("LEADS_EMAIL_FROM") || env("SMTP_USER"), to: env("LEADS_EMAIL_TO"),
    subject: `Yangi ariza ${l.id}${l.model ? " — " + l.model : ""}`, html: text.replace(/\n/g, "<br>"),
  })]);
  if (ch.crm) tasks.push(["crm", async () => {
    const r = await fetch(env("CRM_WEBHOOK_URL"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(l) });
    if (!r.ok) throw new Error("crm " + r.status);
  }]);
  const res = await Promise.allSettled(tasks.map(([, f]) => f()));
  res.forEach((r, i) => (r.status === "fulfilled" ? delivered : failed).push(tasks[i][0]));
  res.forEach((r, i) => r.status === "rejected" && console.error(`[lead] ${tasks[i][0]} failed:`, r.reason));
  return { delivered, failed };
}

export async function deliverFiles(id: string, files: { name: string; type: string; buf: Buffer }[]) {
  const ch = channels();
  const ok: string[] = [];
  if (ch.store) {
    const dir = path.resolve(env("LEADS_DIR"), "files", id);
    await mkdir(dir, { recursive: true });
    await Promise.all(files.map((f, i) => writeFile(path.join(dir, `${i + 1}-${f.name}`), f.buf, { mode: 0o600 })));
    ok.push("store");
  }
  if (ch.telegram) {
    for (const f of files) {
      const fd = new FormData();
      fd.append("chat_id", env("TELEGRAM_CHAT_ID"));
      fd.append("caption", `${id}: ${f.name}`);
      fd.append("document", new Blob([new Uint8Array(f.buf)], { type: f.type }), f.name);
      const r = await fetch(`https://api.telegram.org/bot${env("TELEGRAM_BOT_TOKEN")}/sendDocument`, { method: "POST", body: fd });
      if (!r.ok) console.error("[lead files] telegram", r.status);
    }
    ok.push("telegram");
  }
  if (ch.email) {
    await mailer().sendMail({
      from: env("LEADS_EMAIL_FROM") || env("SMTP_USER"), to: env("LEADS_EMAIL_TO"), subject: `Ariza ${id}: hujjatlar`,
      text: `${id} arizasi uchun ${files.length} ta hujjat.`, attachments: files.map((f) => ({ filename: f.name, content: f.buf, contentType: f.type })),
    });
    ok.push("email");
  }
  return ok;
}

let _m: ReturnType<typeof nodemailer.createTransport> | null = null;
function mailer() {
  if (!_m) _m = nodemailer.createTransport({ host: env("SMTP_HOST"), port: Number(env("SMTP_PORT") || 587), secure: env("SMTP_PORT") === "465", auth: env("SMTP_USER") ? { user: env("SMTP_USER"), pass: env("SMTP_PASS") } : undefined });
  return _m;
}

export function clientIp(req: Request) {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}
