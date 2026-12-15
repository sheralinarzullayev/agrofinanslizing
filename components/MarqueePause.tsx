"use client";
import { useState } from "react";
import { Pause, Play } from "lucide-react";

// WCAG 2.2.2: harakatlanuvchi kontentni to‘xtatish imkoniyati
export function MarqueePause({ pauseLabel, playLabel }: { pauseLabel: string; playLabel: string }) {
  const [paused, setPaused] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={(e) => {
        const next = !paused;
        setPaused(next);
        e.currentTarget.closest("[data-marquee]")?.setAttribute("data-paused", String(next));
      }}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-2 hover:text-ink"
    >
      {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
      <span className="sr-only">{paused ? playLabel : pauseLabel}</span>
    </button>
  );
}
