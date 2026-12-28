// O‘zgarishlar jurnali: admin panelda kim, qachon, nimani o‘zgartirgani (cms/collections/AuditLog.ts).
// Barcha kolleksiya va sozlamalarga avtomatik ulanadi (payload.config.ts → withAudit).
// Faqat tizimga kirgan foydalanuvchi qilgan o‘zgarishlar yoziladi (openinfo sinxronlash kabi avtomatik ishlar — yo‘q).
// Parol, 2FA kaliti kabi maxfiy maydonlar yozilmaydi. 1 yildan eski yozuvlar avtomatik o‘chiriladi.
import type {
  CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig, Field, GlobalAfterChangeHook, GlobalConfig, PayloadRequest,
} from "payload";

export const AUDIT_SLUG = "audit-log";
const SKIP_COLLECTIONS = new Set([AUDIT_SLUG, "login-log"]);
const SKIP_GLOBALS = new Set(["site-health"]);
const SECRET = new Set(["hash", "salt", "password", "totpSecret", "sessions", "resetPasswordToken", "resetPasswordExpiration", "loginAttempts", "lockUntil", "apiKey", "apiKeyIndex"]);
const IGNORE = new Set(["id", "createdAt", "updatedAt", "globalType", "_status", "sizes", "url", "thumbnailURL"]);
const LANG: Record<string, string> = { uz: "O‘Z", oz: "ЎЗ", ru: "РУ", en: "EN" };
const MAX_LINES = 40;
const KEEP_DAYS = 365;

type Lbl = { label: string; children?: Map<string, Lbl>; kind?: string };

const labelOf = (f: { label?: unknown; name?: string }) => {
  const l = f.label;
  if (typeof l === "string") return l.replace(/\s*\*$/, "");
  if (l && typeof l === "object") return String((l as Record<string, string>).uz ?? (l as Record<string, string>).ru ?? Object.values(l)[0] ?? f.name);
  return f.name ?? "";
};

/** Maydonlar sxemasidan nom → sarlavha xaritasi (nomsiz row/collapsible/tabs ichiga kiradi) */
function labelMap(fields: Field[], out = new Map<string, Lbl>()): Map<string, Lbl> {
  for (const f of fields as (Field & { name?: string; fields?: Field[]; tabs?: (Field & { name?: string; fields: Field[] })[] })[]) {
    if (f.type === "tabs") {
      for (const t of f.tabs ?? []) {
        if (t.name) out.set(t.name, { label: labelOf(t), children: labelMap(t.fields) });
        else labelMap(t.fields, out);
      }
    } else if (!f.name && f.fields) labelMap(f.fields, out);
    else if (f.name) out.set(f.name, { label: labelOf(f), kind: f.type, children: f.fields ? labelMap(f.fields) : undefined });
  }
  return out;
}

const show = (v: unknown): string => {
  if (v == null || v === "") return "—";
  if (typeof v === "string") { const s = v.replace(/\s+/g, " ").trim(); return `«${s.length > 160 ? `${s.slice(0, 159)}…` : s}»`; }
  if (typeof v === "number" || typeof v === "boolean") return v === true ? "ha" : v === false ? "yo‘q" : String(v);
  if (typeof v === "object" && "id" in (v as object)) return `#${(v as { id: unknown }).id}`;
  if (typeof v === "object" && "root" in (v as object)) return "(matn)";
  return "(o‘zgardi)";
};
const norm = (v: unknown): unknown => (v && typeof v === "object" && !Array.isArray(v) && "id" in (v as object) && Object.keys(v as object).length > 2 ? (v as { id: unknown }).id : v);
const same = (a: unknown, b: unknown) => JSON.stringify(norm(a) ?? null) === JSON.stringify(norm(b) ?? null);
const isPlain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v) && !("root" in (v as object));

function diff(prev: unknown, next: unknown, labels: Map<string, Lbl> | undefined, path: string[], out: string[]) {
  const a = isPlain(prev) ? prev : {}, b = isPlain(next) ? next : {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (out.length >= MAX_LINES) return;
    if (IGNORE.has(k) || SECRET.has(k)) continue;
    const x = a[k], y = b[k];
    if (same(x, y)) continue;
    const lb = labels?.get(k);
    const name = lb?.label || LANG[k] || k;
    // 4 tilli guruh yoki oddiy guruh — ichiga kiramiz
    if ((isPlain(x) || isPlain(y)) && !(lb?.kind === "upload" || lb?.kind === "relationship") && !("id" in ((y ?? x) as object) && !lb?.children)) {
      diff(x, y, lb?.children, [...path, name], out);
      continue;
    }
    if (Array.isArray(x) || Array.isArray(y)) {
      const n1 = Array.isArray(x) ? x.length : 0, n2 = Array.isArray(y) ? y.length : 0;
      out.push(`${[...path, name].join(" → ")}: ro‘yxat o‘zgardi${n1 !== n2 ? ` (${n1} → ${n2} ta)` : ""}`);
      continue;
    }
    out.push(`${[...path, name].join(" → ")}: ${show(x)} → ${show(y)}`);
  }
}

const docTitle = (doc: Record<string, unknown> | undefined, useAsTitle?: string): string => {
  if (!doc) return "";
  for (const k of [useAsTitle, "titleAdmin", "name", "title", "filename", "email", "slug"]) {
    if (!k) continue;
    const v = doc[k];
    if (typeof v === "string" && v) return v;
    if (isPlain(v) && typeof v.uz === "string") return v.uz;
  }
  return doc.id != null ? `#${doc.id}` : "";
};

async function write(req: PayloadRequest, data: Record<string, unknown>) {
  const u = req.user as { email?: string; name?: string } | null;
  if (!u) return;
  try {
    await req.payload.create({
      collection: AUDIT_SLUG as never, overrideAccess: true, req,
      data: { user: u.name ? `${u.name} (${u.email})` : u.email, summary: [data.section, data.title].filter(Boolean).join(" — ") || "Yozuv", ...data } as never,
    });
    if (Math.random() < 0.02) {
      const before = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString();
      await req.payload.delete({ collection: AUDIT_SLUG as never, where: { createdAt: { less_than: before } }, overrideAccess: true, req });
    }
  } catch (e) {
    req.payload.logger.error(`O‘zgarishlar jurnali: yozib bo‘lmadi — ${(e as Error).message}`);
  }
}

const colLabel = (c: CollectionConfig) => labelOf({ label: c.labels?.singular, name: c.slug });

export function auditCollection(c: CollectionConfig): CollectionConfig {
  if (SKIP_COLLECTIONS.has(c.slug)) return c;
  const labels = labelMap(c.fields);
  const after: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
    const lines: string[] = [];
    if (operation === "update") diff(previousDoc, doc, labels, [], lines);
    if (operation === "update" && !lines.length) return doc;
    await write(req, {
      action: operation === "create" ? "create" : "update",
      section: colLabel(c), slugRef: c.slug, docId: String(doc?.id ?? ""), title: docTitle(doc, c.admin?.useAsTitle),
      changes: lines.join("\n") + (lines.length >= MAX_LINES ? "\n…" : ""),
    });
    return doc;
  };
  const del: CollectionAfterDeleteHook = async ({ doc, req }) => {
    await write(req, { action: "delete", section: colLabel(c), slugRef: c.slug, docId: String(doc?.id ?? ""), title: docTitle(doc, c.admin?.useAsTitle), changes: "" });
    return doc;
  };
  const hooks = { ...c.hooks, afterChange: [...(c.hooks?.afterChange ?? []), after], afterDelete: [...(c.hooks?.afterDelete ?? []), del] };
  if (c.auth) {
    hooks.afterLogin = [...(c.hooks?.afterLogin ?? []), async ({ req, user }) => {
      if (!req.user) req.user = user as PayloadRequest["user"];
      await write(req, { action: "login", section: "Kirish", slugRef: c.slug, docId: String(user?.id ?? ""), title: (user as { email?: string })?.email ?? "", changes: "" });
      return user;
    }];
  }
  return { ...c, hooks };
}

export function auditGlobal(g: GlobalConfig): GlobalConfig {
  if (SKIP_GLOBALS.has(g.slug)) return g;
  const labels = labelMap(g.fields);
  const after: GlobalAfterChangeHook = async ({ doc, previousDoc, req }) => {
    const lines: string[] = [];
    diff(previousDoc, doc, labels, [], lines);
    if (!lines.length) return doc;
    await write(req, {
      action: "update", section: labelOf({ label: g.label, name: g.slug }), slugRef: g.slug, docId: "",
      title: [...new Set(lines.map((x) => x.split(": ")[0].split(" → ").slice(0, 2).join(" → ")))].slice(0, 3).join("; ").slice(0, 200),
      changes: lines.join("\n") + (lines.length >= MAX_LINES ? "\n…" : ""),
    });
    return doc;
  };
  return { ...g, hooks: { ...g.hooks, afterChange: [...(g.hooks?.afterChange ?? []), after] } };
}
