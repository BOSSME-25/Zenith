import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import type { EventRow } from "@/lib/events";
import { PHX_TZ, formatMeetingTime } from "@/lib/meetings-shared";

const part = (d: Date, opts: Intl.DateTimeFormatOptions) =>
  d.toLocaleDateString("en-US", { timeZone: PHX_TZ, ...opts });

/** One upcoming event: a date block, the name, time and place. */
export function EventCard({ event }: { event: EventRow }) {
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex gap-5 rounded-2xl bg-white border border-ion p-6 h-full hover:border-eventide hover:shadow-sm transition"
    >
      <div className="shrink-0 w-16 rounded-xl bg-midnight text-white text-center py-2.5" aria-hidden>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ion">
          {part(event.starts_at, { month: "short" })}
        </p>
        <p className="text-2xl font-bold leading-none mt-1">{part(event.starts_at, { day: "numeric" })}</p>
        <p className="text-[11px] mt-1 text-white/75">{part(event.starts_at, { weekday: "short" })}</p>
      </div>
      <div className="min-w-0">
        <h3 className="text-lg md:text-xl font-semibold text-midnight leading-snug">{event.title}</h3>
        <p className="mt-2 flex items-start gap-2 text-sm text-midnight-75">
          <Clock size={16} className="mt-0.5 shrink-0 text-eventide" aria-hidden />
          <span>
            <span className="sr-only">{part(event.starts_at, { weekday: "long", month: "long", day: "numeric" })}, </span>
            {formatMeetingTime(event.starts_at, event.ends_at)}
          </span>
        </p>
        {event.location && (
          <p className="mt-1 flex items-start gap-2 text-sm text-midnight-75">
            <MapPin size={16} className="mt-0.5 shrink-0 text-eventide" aria-hidden />
            <span>{event.location}</span>
          </p>
        )}
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-eventide group-hover:text-midnight">
          Details <ArrowRight size={15} aria-hidden />
        </p>
      </div>
    </Link>
  );
}
