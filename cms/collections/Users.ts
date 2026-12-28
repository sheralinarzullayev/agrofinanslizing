import type { CollectionConfig } from "payload";
import { adminOnly, adminField, loggedIn } from "../access";
import { loginError, loginSuccess } from "../login-log";

// Xodimlar. Ochiq ro‘yxatdan o‘tish YO‘Q: yangi foydalanuvchini faqat administrator yaratadi.
export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Xodim", plural: "Xodimlar" },
  admin: { useAsTitle: "email", group: "Tizim", defaultColumns: ["name", "email", "role"] },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000, tokenExpiration: 8 * 60 * 60, cookies: { sameSite: "Strict", secure: process.env.NODE_ENV === "production" } },
  hooks: { afterLogin: [loginSuccess], afterError: [loginError] },
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: loggedIn,
    update: ({ req: { user }, id }) => (user as { role?: string; id?: unknown })?.role === "admin" || (user as { id?: unknown })?.id === id,
  },
  fields: [
    { name: "name", type: "text", label: "F.I.Sh." },
    {
      name: "role", type: "select", label: "Rol", required: true, defaultValue: "editor", saveToJWT: true,
      access: { update: adminField, create: adminField },
      options: [
        { label: "Administrator (xodimlar va sozlamalar)", value: "admin" },
        { label: "Muharrir (kontent)", value: "editor" },
      ],
    },
  ],
};
