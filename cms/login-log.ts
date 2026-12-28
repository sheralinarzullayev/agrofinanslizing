// Kirishlar jurnali: admin panelga kim, qachon, qaysi IP manzildan kirgani yoki kira olmagani.
// Muvaffaqiyatli kirish — afterLogin; xato parol, bloklangan hisob — afterError (REST /api/users/login).
// 5 marta ketma-ket xato parol → hisob 15 daqiqaga bloklanadi (Users → auth.maxLoginAttempts/lockTime).
// Faqat administratorlar ko‘radi, o‘zgartirib/o‘chirib bo‘lmaydi; 180 kundan eskilari avtomatik o‘chiriladi.
import type { CollectionAfterErrorHook, CollectionAfterLoginHook, CollectionConfig, Payload, PayloadRequest } from "payload";
import { adminOnly } from "./access";

export const LOGIN_LOG = "login-log";
const KEEP_DAYS = 180;

export const LoginLog: CollectionConfig = {
  slug: LOGIN_LOG,
  labels: { singular: "Kirish urinishi", plural: "Kirishlar jurnali" },
  admin: {
    group: "Tizim",
    useAsTitle: "email",
    defaultColumns: ["createdAt", "email", "result", "ip", "device"],
    description: "Admin panelga kirishlar va muvaffaqiyatsiz urinishlar: vaqt, email, IP manzil, qurilma. 5 marta ketma-ket xato parol kiritilsa, hisob 15 daqiqaga bloklanadi. Notanish IP yoki ko‘p xato urinishlar ko‘rinsa — parolni almashtiring. 180 kun saqlanadi.",
    pagination: { defaultLimit: 50 },
    listSearchableFields: ["email", "ip"],
  },
  access: { read: adminOnly, create: () => false, update: () => false, delete: () => false },
  timestamps: true,
  defaultSort: "-createdAt",
  fields: [
    { name: "email", type: "text", label: "Email", index: true, admin: { readOnly: true } },
    {
      name: "result", type: "select", label: "Natija", index: true, admin: { readOnly: true },
      options: [
        { label: "✅ Kirdi", value: "success" },
        { label: "❌ Xato parol", value: "wrong-password" },
        { label: "❌ Bunday foydalanuvchi yo‘q", value: "unknown-user" },
        { label: "🔒 Bloklangan (ko‘p xato urinish)", value: "locked" },
        { label: "❌ Boshqa xato", value: "error" },
      ],
    },
    { name: "ip", type: "text", label: "IP manzil", index: true, admin: { readOnly: true } },
    { name: "device", type: "text", label: "Qurilma / brauzer", admin: { readOnly: true } },
    { name: "note", type: "text", label: "Izoh", admin: { readOnly: true } },
  ],
};

const ipOf = (req: PayloadRequest) => {
  const h = req.headers;
  return (h.get("cf-connecting-ip") || h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0] || "").trim() || "—";
};

/** Qisqa qurilma tavsifi: brauzer + tizim */
const deviceOf = (req: PayloadRequest) => {
  const ua = req.headers.get("user-agent") ?? "";
  const br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /YaBrowser/.test(ua) ? "Yandex" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return [br, os].filter(Boolean).join(", ") || ua.slice(0, 80) || "—";
};

let lastCleanup = 0;
async function write(payload: Payload, req: PayloadRequest, data: { email: string; result: string; note?: string }) {
  try {
    await payload.create({ collection: LOGIN_LOG as never, overrideAccess: true, data: { ...data, ip: ipOf(req), device: deviceOf(req) } as never });
    if (Date.now() - lastCleanup > 86_400_000) {
      lastCleanup = Date.now();
      const before = new Date(Date.now() - KEEP_DAYS * 86_400_000).toISOString();
      await payload.delete({ collection: LOGIN_LOG as never, overrideAccess: true, where: { createdAt: { less_than: before } } });
    }
  } catch (e) {
    payload.logger.warn(`Kirishlar jurnali: yozib bo‘lmadi — ${(e as Error).message}`);
  }
}

export const loginSuccess: CollectionAfterLoginHook = async ({ req, user }) => {
  await write(req.payload, req, { email: String((user as { email?: string })?.email ?? "") , result: "success" });
  return user;
};

export const loginError: CollectionAfterErrorHook = async ({ error, req }) => {
  if (!/\/login\/?(\?|$)/.test(req.url ?? "")) return;
  const email = String((req.data as { email?: string } | undefined)?.email ?? "").trim().toLowerCase().slice(0, 120);
  const name = (error as { name?: string })?.name ?? "";
  let result = "error";
  if (name === "LockedAuth" || /locked/i.test(error.message)) result = "locked";
  else if (name === "AuthenticationError" || /incorrect/i.test(error.message)) {
    const found = email ? await req.payload.count({ collection: "users", overrideAccess: true, where: { email: { equals: email } } }).catch(() => null) : null;
    result = found && found.totalDocs === 0 ? "unknown-user" : "wrong-password";
  }
  await write(req.payload, req, { email: email || "—", result, note: result === "error" ? error.message.slice(0, 200) : undefined });
};
