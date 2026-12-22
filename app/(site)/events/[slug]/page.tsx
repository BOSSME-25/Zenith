import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, MapPin } from "lucide-react";
import { Section } from "@/components/Section";
import { JsonLd } from "@/components/JsonLd";
import { eventEnd, getPublicEvent, isPast } from "@/lib/events";
import { formatMeetingDate, formatMeetingTime } from "@/lib/meetings-shared";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

const summary = (text: string, max = 160) => {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getPublicEvent(slug);
  if (!event) return { title: "Event" };
  const description =
    summary(event.description) ||
    `${formatMeetingDate(event.starts_at)}, ${formatMeetingTime(event.starts_at, event.ends_at)}.`;
  return {
    title: event.title,
    description,
    alternates: { canonical: `/events/${slug}` },
    openGraph: { title: event.title, description, url: `/events/${slug}` },
  };
}

/** Google Calendar's "add event" link, so families can save it in one tap. */
function googleCalendarUrl(e: { title: string; starts_at: Date; ends_at: Date | null; location: string | null; address: string | null; description: string }, url: string) {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${stamp(e.starts_at)}/${stamp(eventEnd(e))}`,
    details: `${summary(e.description, 400)}\n\n${url}`.trim(),
    location: [e.location, e.address].filter(Boolean).join(", "),
    ctz: "America/Phoenix",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getPublicEvent(slug);
  if (!event) notFound();

  const url = `${SITE_URL}/events/${event.slug}`;
  const past = isPast(event);
  const paragraphs = event.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const isOnline = !event.address && /online|virtual|zoom/i.test(event.location ?? "");
  const mapsUrl = event.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([event.location, event.address].filter(Boolean).join(", "))}`
    : null;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.starts_at.toISOString(),
    endDate: eventEnd(event).toISOString(),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: isOnline
      ? "https://schema.org/OnlineEventAttendanceMode"
      : "https://schema.org/OfflineEventAttendanceMode",
    url,
    description: summary(event.description, 300) || undefined,
    organizer: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    isAccessibleForFree: true,
  };
  if (isOnline) {
    schema.location = { "@type": "VirtualLocation", url: event.link_url || url };
  } else if (event.location || event.address) {
    schema.location = {
      "@type": "Place",
      name: event.location || event.address,
      ...(event.address ? { address: event.address } : {}),
    };
  }

  return (
    <>
      {!past && <JsonLd data={schema} />}
      <Section bg="white">
        <div className="max-w-3xl mx-auto">
          <Link href="/events" className="inline-flex items-center gap-2 text-sm font-semibold text-eventide hover:text-midnight">
            <ArrowLeft size={16} aria-hidden /> All events
          </Link>
          <p className="mt-8 eyebrow text-eventide">{past ? "This event has ended" : "Event"}</p>
          <h1 className="mt-4 text-3xl md:text-4xl font-bold leading-tight text-midnight">{event.title}</h1>

          <dl className="mt-8 grid gap-4 rounded-2xl bg-ion-soft border border-ion p-6 text-midnight">
            <div className="flex items-start gap-3">
              <CalendarDays size={20} className="mt-0.5 shrink-0 text-eventide" aria-hidden />
              <div>
                <dt className="sr-only">Date</dt>
                <dd className="font-semibold">{formatMeetingDate(event.starts_at)}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock size={20} className="mt-0.5 shrink-0 text-eventide" aria-hidden />
              <div>
                <dt className="sr-only">Time</dt>
                <dd>{formatMeetingTime(event.starts_at, event.ends_at)}</dd>
              </div>
            </div>
            {(event.location || event.address) && (
              <div className="flex items-start gap-3">
                <MapPin size={20} className="mt-0.5 shrink-0 text-eventide" aria-hidden />
                <div>
                  <dt className="sr-only">Place</dt>
                  {event.location && <dd className="font-semibold">{event.location}</dd>}
                  {event.address && <dd>{event.address}</dd>}
                  {mapsUrl && (
                    <dd className="mt-1">
                      <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-eventide hover:underline">
                        Get directions
                      </a>
                    </dd>
                  )}
                </div>
              </div>
            )}
          </dl>

          {!past && (
            <div className="mt-6 flex flex-wrap gap-3">
              {event.link_url && (
                <a
                  href={event.link_url}
                  target={event.link_url.startsWith("/") ? undefined : "_blank"}
                  rel={event.link_url.startsWith("/") ? undefined : "noopener noreferrer"}
                  className="inline-flex items-center gap-2 rounded-full bg-midnight px-6 py-3 text-sm font-semibold text-white hover:bg-midnight-75 transition-colors"
                >
                  {event.link_label || "RSVP"} <ArrowRight size={16} aria-hidden />
                </a>
              )}
              <a
                href={googleCalendarUrl(event, url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-midnight/20 px-6 py-3 text-sm font-semibold text-midnight hover:bg-ion-soft transition-colors"
              >
                Add to Google Calendar
              </a>
            </div>
          )}

          {paragraphs.length > 0 && (
            <div className="mt-10 space-y-5 text-lg leading-relaxed text-midnight">
              {paragraphs.map((p, i) => (
                <p key={i} className="whitespace-pre-line">{p}</p>
              ))}
            </div>
          )}

          <p className="mt-12 text-sm text-midnight-75">
            Questions about this event?{" "}
            <Link href="/contact" className="font-semibold text-eventide hover:underline">Contact us</Link>.
          </p>
        </div>
      </Section>
    </>
  );
}
