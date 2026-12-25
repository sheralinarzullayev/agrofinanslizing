// Foto yuklanmaguncha ishlatiladigan neytral illyustratsiya (uchinchi tomon rasmlari ishlatilmaydi).
const palette = ["#E70023", "#1F1F1F", "#787878", "#A0A0A0", "#3A3A3A", "#C8C8C8"];
export function CarArt({ seed = "", body = "crossover", className = "", color: fixed, lights = false }: { seed?: string; body?: string | null; className?: string; color?: string; lights?: boolean }) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const color = fixed ?? palette[h % palette.length];
  const sedan = body === "sedan";
  const roof = sedan ? "M70 92 C95 60 140 52 190 54 C230 56 255 70 280 92" : "M62 92 C80 56 130 46 195 48 C240 50 268 64 290 92";
  return (
    <svg viewBox="0 0 360 180" className={className} overflow={lights ? "visible" : undefined} role="presentation" aria-hidden="true">
      <defs>
        <linearGradient id={`g${h}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.95" />
          <stop offset="1" stopColor={color} stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <ellipse cx="180" cy="150" rx="150" ry="10" fill="#111111" opacity="0.12" />
      <path d={`${roof} L318 100 C330 104 334 116 332 128 L330 138 L30 138 L28 120 C28 104 40 96 62 92 Z`} fill={`url(#g${h})`} />
      <path d={sedan ? "M92 90 C110 68 140 62 178 62 L180 90 Z M188 62 C222 62 244 70 262 90 L188 90 Z" : "M86 90 C100 64 130 58 172 57 L174 90 Z M184 57 C226 58 252 66 272 90 L184 90 Z"} fill="#DCEBF5" opacity="0.9" />
      {lights && (
        // Qorong‘i rejimda faralar yonadi (globals.css: .car-beam) — kunduzi ko‘rinmaydi
        <>
          <defs>
            <linearGradient id={`b${h}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#FFF6C8" stopOpacity="0.85" />
              <stop offset="1" stopColor="#FFF6C8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="car-beam" d="M318 106 L470 78 L470 150 L318 114 Z" fill={`url(#b${h})`} />
        </>
      )}
      <rect className={lights ? "car-lamp" : undefined} x="300" y="106" width="22" height="6" rx="3" fill="#FFFFFF" opacity="0.9" />
      <circle cx="98" cy="138" r="24" fill="#1B232D" /><circle cx="98" cy="138" r="11" fill="#9AA6B2" />
      <circle cx="262" cy="138" r="24" fill="#1B232D" /><circle cx="262" cy="138" r="11" fill="#9AA6B2" />
      <path d="M168 104 l-8 14 h9 l-4 12 12-17 h-9 l5-9z" fill="#FFFFFF" opacity="0.9" />
    </svg>
  );
}
