// Birinchi (yoki yangi) administratorni yaratish. Admin panelda ochiq ro‘yxatdan o‘tish yo‘q.
// Ishga tushirish: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin
import { getPayload } from "payload";
import config from "@payload-config";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 12) {
  console.error("ADMIN_EMAIL va ADMIN_PASSWORD (kamida 12 belgi) kerak.");
  process.exit(1);
}
const payload = await getPayload({ config });
const found = await payload.find({ collection: "users", where: { email: { equals: email } }, limit: 1 });
if (found.docs.length) {
  console.log(`${email} allaqachon mavjud.`);
  process.exit(0);
}
await payload.create({ collection: "users", data: { email, password, role: "admin", name: "Administrator" } });
console.log(`Administrator yaratildi: ${email}. Birinchi kirishda ikki bosqichli kirish (TOTP) sozlanadi.`);
process.exit(0);
