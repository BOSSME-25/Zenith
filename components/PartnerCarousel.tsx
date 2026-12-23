"use client";

import { useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Partner } from "@/lib/partners";

function Tile({ partner }: { partner: Partner }) {
  return (
    <div className="flex h-20 w-44 md:h-24 md:w-52 shrink-0 items-center justify-center rounded-2xl border border-ion bg-white px-6">
      {partner.logo ? (
        <Image
          src={partner.logo}
          alt={partner.name}
          width={320}
          height={128}
          className="max-h-14 w-auto object-contain"
        />
      ) : (
        <span className="text-center text-sm md:text-base font-semibold leading-snug text-midnight">
          {partner.name}
        </span>
      )}
    </div>
  );
}

/**
 * A slow, endless row of partner logos. The list is drawn twice so the loop
 * has no seam; the copy is hidden from screen readers. It pauses on hover and
 * has a pause button for keyboard and touch. With reduced motion turned on,
 * it becomes a still, wrapped grid instead.
 */
export function PartnerCarousel({ partners }: { partners: Partner[] }) {
  const [paused, setPaused] = useState(false);
  // About four seconds per partner keeps the pace readable at any list length.
  const duration = `${partners.length * 4}s`;

  return (
    <div className="partner-carousel relative" data-paused={paused || undefined}>
      <div className="partner-viewport overflow-hidden">
        <div className="partner-track flex w-max gap-4" style={{ animationDuration: duration }}>
          <ul className="flex gap-4" aria-label="Community and strategic partners">
            {partners.map((p) => (
              <li key={p.name}>
                <Tile partner={p} />
              </li>
            ))}
          </ul>
          <ul className="partner-copy flex gap-4" aria-hidden="true">
            {partners.map((p) => (
              <li key={p.name}>
                <Tile partner={p} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((v) => !v)}
        aria-pressed={paused}
        className={cn(
          "partner-toggle mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-ion px-4 text-sm font-semibold text-eventide hover:bg-ion-soft",
        )}
      >
        {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
        {paused ? "Play partner logos" : "Pause partner logos"}
      </button>
    </div>
  );
}
