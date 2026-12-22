import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/Section";
import { EventCard } from "@/components/EventCard";
import { listUpcomingEvents } from "@/lib/events";

/** The next few events on the homepage. Shows nothing when none are scheduled. */
export async function UpcomingEvents() {
  const events = await listUpcomingEvents(3);
  if (events.length === 0) return null;
  return (
    <Section eyebrow="Upcoming Events" title="Come meet us." bg="ion-soft" className="border-b border-ion/40">
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events.map((e) => (
          <li key={e.id}>
            <EventCard event={e} />
          </li>
        ))}
      </ul>
      <Link
        href="/events"
        className="mt-8 inline-flex items-center gap-2 text-sm md:text-base font-semibold text-eventide hover:text-midnight"
      >
        See all events <ArrowRight size={16} aria-hidden />
      </Link>
    </Section>
  );
}
