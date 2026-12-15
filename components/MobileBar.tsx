import { Phone, Send } from "lucide-react";
import { TrackLink } from "./TrackLink";

// Mobil: pastki yopishqoq panel. Desktop: o‘ng pastda suzuvchi tugmalar.
export function MobileBar({ phone, telegramUrl, labels }: { phone: string; telegramUrl: string | null; labels: { call: string; telegram: string } }) {
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className={`grid gap-2 p-2.5 ${telegramUrl ? "grid-cols-[1fr_auto]" : "grid-cols-1"}`}>
          <TrackLink event="phone_click" params={{ place: "mobile_bar" }} href={`tel:${phone}`} className="btn btn-accent !min-h-12 !px-3">
            <Phone className="h-5 w-5" aria-hidden="true" /> {labels.call}
          </TrackLink>
          {telegramUrl && (
            <TrackLink event="telegram_click" params={{ place: "mobile_bar" }} href={telegramUrl} target="_blank" rel="noopener" className="btn btn-ghost !min-h-12 !px-3.5" aria-label={labels.telegram}>
              <Send className="h-5 w-5" aria-hidden="true" />
            </TrackLink>
          )}
        </div>
      </div>
      <div className="fixed bottom-6 right-6 z-40 hidden flex-col gap-3 lg:flex">
        {telegramUrl && (
          <TrackLink event="telegram_click" params={{ place: "floating" }} href={telegramUrl} target="_blank" rel="noopener" aria-label={labels.telegram} className="grid h-14 w-14 place-items-center rounded-full bg-[#229ED9] text-white shadow-lg hover:scale-105 transition-transform">
            <Send className="h-6 w-6" aria-hidden="true" />
          </TrackLink>
        )}
        <TrackLink event="phone_click" params={{ place: "floating" }} href={`tel:${phone}`} aria-label={labels.call} className="grid h-14 w-14 place-items-center rounded-full bg-brand text-white shadow-lg hover:scale-105 transition-transform">
          <Phone className="h-6 w-6" aria-hidden="true" />
        </TrackLink>
      </div>
    </>
  );
}
