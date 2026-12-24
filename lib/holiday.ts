// Bayram banneri: qaysi bayram hozir ko‘rsatiladi (Toshkent vaqti bo‘yicha sana).
import type { Holiday, Site } from "@/lib/cms";

/** [oy, kun] oraliqlari — boshi va oxiri kiradi. Yangi yil yil oxiridan keyingi yil boshiga o‘tadi. */
const RANGES: Record<Holiday, [[number, number], [number, number]]> = {
  navruz: [[3, 15], [3, 25]],
  mustaqillik: [[8, 25], [9, 3]],
  yangiyil: [[12, 20], [1, 5]],
};

const key = (m: number, d: number) => m * 100 + d;

export function holidayNow(mode: Site["holiday"], now = new Date()): { kind: Holiday; id: string } | null {
  const tk = new Date(now.getTime() + 5 * 3600_000);
  const m = tk.getUTCMonth() + 1, d = tk.getUTCDate(), y = tk.getUTCFullYear();
  const k = key(m, d);
  const inRange = (h: Holiday) => {
    const [[m1, d1], [m2, d2]] = RANGES[h];
    const a = key(m1, d1), b = key(m2, d2);
    return a <= b ? k >= a && k <= b : k >= a || k <= b;
  };
  const kind = mode === "off" ? null : mode === "auto" ? ((Object.keys(RANGES) as Holiday[]).find(inRange) ?? null) : mode;
  if (!kind) return null;
  // Yopilganini eslab qolish kaliti: bayram + yil (Yangi yil yanvarda — o‘tgan yil dekabri bilan bir xil)
  const year = kind === "yangiyil" && m === 1 ? y - 1 : y;
  return { kind, id: `${kind}-${year}` };
}
