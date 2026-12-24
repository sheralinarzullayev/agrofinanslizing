// Bayram banneri: qaysi bayram hozir ko‘rsatiladi (Toshkent vaqti bo‘yicha sana).
import type { Holiday, Site } from "@/lib/cms";

type Fixed = "navruz" | "mustaqillik" | "yangiyil";
/** [oy, kun] oraliqlari — boshi va oxiri kiradi. Yangi yil yil oxiridan keyingi yil boshiga o‘tadi. */
const RANGES: Record<Fixed, [[number, number], [number, number]]> = {
  navruz: [[3, 15], [3, 25]],
  mustaqillik: [[8, 25], [9, 3]],
  yangiyil: [[12, 20], [1, 5]],
};
/** Hayitlar: kiritilgan sanadan BEFORE kun oldin va AFTER kun keyingacha */
const BEFORE = 1, AFTER = 2;

const key = (m: number, d: number) => m * 100 + d;
const DAY = 86_400_000;

export function holidayNow(mode: Site["holiday"], dates: Site["holidayDates"], now = new Date()): { kind: Holiday; id: string } | null {
  if (mode === "off") return null;
  const tk = new Date(now.getTime() + 5 * 3600_000);
  const m = tk.getUTCMonth() + 1, d = tk.getUTCDate(), y = tk.getUTCFullYear();
  const today = Date.UTC(y, m - 1, d);
  // Hayitlar (sanasi kiritilgan bo‘lsa) — birinchi navbatda
  const lunar = (["ramazon", "qurbon"] as const).find((h) => {
    const s = dates[h];
    if (!s) return false;
    const t = Date.parse(`${s}T00:00:00Z`);
    return today >= t - BEFORE * DAY && today <= t + AFTER * DAY;
  });
  if (mode === "ramazon" || mode === "qurbon") return { kind: mode, id: `${mode}-${dates[mode] ?? y}` };
  if (mode === "auto" && lunar) return { kind: lunar, id: `${lunar}-${dates[lunar]}` };
  const k = key(m, d);
  const inRange = (h: Fixed) => {
    const [[m1, d1], [m2, d2]] = RANGES[h];
    const a = key(m1, d1), b = key(m2, d2);
    return a <= b ? k >= a && k <= b : k >= a || k <= b;
  };
  const kind: Fixed | null = mode === "auto" ? ((Object.keys(RANGES) as Fixed[]).find(inRange) ?? null) : mode;
  if (!kind) return null;
  // Yopilganini eslab qolish kaliti: bayram + yil (Yangi yil yanvarda — o‘tgan yil dekabri bilan bir xil)
  const year = kind === "yangiyil" && m === 1 ? y - 1 : y;
  return { kind, id: `${kind}-${year}` };
}
