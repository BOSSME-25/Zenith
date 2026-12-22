import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/Section";
import { EventCard } from "@/components/EventCard";
import { listUpcomingEvents } from "@/lib/events";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Events",
  description:
    "Upcoming info sessions, open houses, and community events from Zenith College and Career Prep, a tuition-free public charter high school in Maryvale, Phoenix.",
  alternates: { canonical: "/events" },
};

export default async function EventsPage() {
  const events = await listUpcomingEvents();

  return (
    <>
      <Section
        titleAs="h1"
        eyebrow="Events"
        title="Come meet Zenith."
        description="Info sessions, open houses, and community events across Maryvale. Bring your questions, bring your student, and see what we are building together."
        bg="white"
      />
      <Section bg="ion-soft">
        {events.length === 0 ? (
          <div className="rounded-2xl bg-white border border-ion p-10 text-center max-w-2xl mx-auto">
            <p className="eyebrow text-eventide">Coming Soon</p>
            <p className="mt-3 text-xl font-semibold text-midnight">New events are being planned.</p>
            <p className="mt-3 text-midnight-75">
              Join the interest list and we will let you know when the next info session is scheduled.
            </p>
            <Link
              href="/get-involved#family"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-midnight px-6 py-3 text-sm font-semibold text-white hover:bg-midnight-75 transition-colors"
            >
              Join the Interest List <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2">
            {events.map((e) => (
              <li key={e.id}>
                <EventCard event={e} />
              </li>
            ))}
          </ul>
        )}
        <p className="mt-10 text-sm text-midnight-75">
          Looking for board meetings? They are posted under{" "}
          <Link href="/public-meetings" className="font-semibold text-eventide hover:underline">
            Public Meetings
          </Link>
          .
        </p>
      </Section>
    </>
  );
}
