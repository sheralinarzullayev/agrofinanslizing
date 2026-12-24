// Ish jadvali: matn ko‘rinishi va “hozir ochiqmi” hisobi (Toshkent vaqti, UTC+5, yozgi vaqt yo‘q). Brauzerda ham ishlaydi.
import type { Schedule } from "@/lib/cms";
import { fill } from "@/lib/fill";

export type SchedT = { wd: string; sat: string; sun: string; off: string; open: string; closed: string; until: string; opens: string; today: string; tomorrow: string; days: string[] };

const r = (x: [string, string] | null, t: SchedT) => (x ? `${x[0]}–${x[1]}` : t.off);
export const scheduleText = (s: Schedule, t: SchedT) => `${t.wd}: ${r(s.wd, t)} · ${t.sat}: ${r(s.sat, t)} · ${t.sun}: ${r(s.sun, t)}`;

const mins = (hm: string) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
/** Hafta kuni (0 — dushanba) bo‘yicha oraliq */
const dayRange = (s: Schedule, i: number) => (i < 5 ? s.wd : i === 5 ? s.sat : s.sun);

export function openState(s: Schedule, t: SchedT, now = new Date()): { open: boolean; text: string } {
  const tk = new Date(now.getTime() + 5 * 3600_000);
  const day = (tk.getUTCDay() + 6) % 7;
  const m = tk.getUTCHours() * 60 + tk.getUTCMinutes();
  const today = dayRange(s, day);
  if (today && m >= mins(today[0]) && m < mins(today[1])) return { open: true, text: `${t.open} · ${fill(t.until, { time: today[1] })}` };
  for (let k = 0; k < 7; k++) {
    const i = (day + k) % 7;
    const x = dayRange(s, i);
    if (!x || (k === 0 && m >= mins(x[0]))) continue;
    const when = k === 0 ? t.today : k === 1 ? t.tomorrow : t.days[i];
    return { open: false, text: `${t.closed} · ${fill(t.opens, { day: when, time: x[0] })}` };
  }
  return { open: false, text: t.closed };
}
