// Email’ni spam botlardan yashirish: HTML va sahifa ma’lumotlarida (RSC) manzil ochiq holda bo‘lmaydi.
// Server teskari + base64 kodni beradi, brauzer (components/MailLink.tsx) uni ochib ko‘rsatadi.
export const mailCode = (email: string) => Buffer.from([...email].reverse().join(""), "utf8").toString("base64");
/** Sahifa ochilguncha ko‘rinadigan matn: info@… emas, “info [at] domen” (bot uchun email emas) */
export const mailParts = (email: string) => { const [u, d] = email.split("@"); return { u: u ?? "", d: d ?? "" }; };
