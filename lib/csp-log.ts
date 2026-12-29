// Brauzerlardan kelgan CSP (sayt himoyasi) buzilish xabarlari — data/csp-reports.json.
// Bir xil xabar (yo‘riq + bloklangan manzil + sahifa) bitta qatorga yig‘iladi va soni oshadi. Ko‘pi bilan 200 qator.
import fs from "node:fs";
import path from "node:path";

export type CspEntry = { directive: string; blocked: string; page: string; sample?: string; count: number; first: string; last: string };

const db = (process.env.DATABASE_URI || "file:./data/cms.db").replace(/^file:/, "");
const FILE = path.join(path.dirname(path.resolve(db)), "csp-reports.json");
const MAX = 200;

export function readCsp(): CspEntry[] {
  try { return JSON.parse(fs.readFileSync(FILE, "utf8")) as CspEntry[]; } catch { return []; }
}
export function clearCsp() {
  try { fs.rmSync(FILE, { force: true }); } catch { /* */ }
}

let minute = 0, writes = 0;
export function addCsp(e: Omit<CspEntry, "count" | "first" | "last">) {
  const m = Math.floor(Date.now() / 60_000);
  if (m !== minute) { minute = m; writes = 0; }
  if (++writes > 60) return; // bir daqiqada 60 tadan ko‘p — e’tiborsiz (bir xil xabar yog‘ilib qolmasligi uchun)
  const now = new Date().toISOString();
  const list = readCsp();
  const hit = list.find((x) => x.directive === e.directive && x.blocked === e.blocked && x.page === e.page);
  if (hit) { hit.count++; hit.last = now; if (e.sample) hit.sample = e.sample; }
  else list.unshift({ ...e, count: 1, first: now, last: now });
  list.sort((a, b) => b.last.localeCompare(a.last));
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(list.slice(0, MAX)));
  } catch { /* */ }
}
