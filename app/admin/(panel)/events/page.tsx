import Link from "next/link";
import { Plus, Pencil, Copy } from "lucide-react";
import { requireSection } from "@/lib/auth";
import { isDbConfigured } from "@/lib/db";
import { isPast, listAdminEvents } from "@/lib/events";
import { formatMeetingTime, formatShortDate } from "@/lib/meetings-shared";
import { DeleteEventButton } from "@/components/admin/DeleteEventButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Events" };

const badge = "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold";

export default async function AdminEventsPage() {
  await requireSection("events");
  const events = await listAdminEvents();
  const now = new Date();

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="eyebrow text-eventide">Events</p>
          <h1 className="mt-2 text-3xl font-semibold text-midnight">Events calendar</h1>
          <p className="mt-2 text-midnight-75 max-w-2xl">
            Info sessions, open houses, tours, and community tabling. Upcoming events show on the
            public Events page and the homepage, and drop off on their own once they are over.
            Board meetings go under Meetings instead.
          </p>
        </div>
        <Link
          href="/admin/events/new"
          className="inline-flex items-center gap-2 rounded-full bg-midnight px-5 py-2.5 text-sm font-semibold text-white hover:bg-midnight-75"
        >
          <Plus size={16} aria-hidden /> New event
        </Link>
      </header>

      {!isDbConfigured() && (
        <div className="rounded-xl bg-white border border-ion p-5 text-sm text-midnight mb-6">
          The database is not connected, so events cannot be listed or saved yet.
        </div>
      )}

      <div className="rounded-2xl bg-white border border-ion overflow-x-auto">
        {events.length === 0 ? (
          <p className="px-6 py-12 text-center text-midnight-75">No events yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-ion-soft text-eventide">
              <tr>
                <th className="px-5 py-3 text-left font-semibold">When</th>
                <th className="px-5 py-3 text-left font-semibold">Event</th>
                <th className="px-5 py-3 text-left font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => {
                const past = isPast(e, now);
                return (
                  <tr key={e.id} className={past ? "border-t border-ion/60 text-midnight-75" : "border-t border-ion/60"}>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className="font-medium text-midnight">{formatShortDate(e.starts_at)}</span>
                      <br />
                      <span className="text-xs text-midnight-75">{formatMeetingTime(e.starts_at, e.ends_at)}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-medium text-midnight">{e.title}</span>
                      {e.location && <span className="block text-xs text-midnight-75">{e.location}</span>}
                    </td>
                    <td className="px-5 py-3">
                      {past ? (
                        <span className={`${badge} bg-ion-soft text-midnight-75`}>Over</span>
                      ) : e.published ? (
                        <span className={`${badge} bg-aurora-25 text-eventide`}>On the website</span>
                      ) : (
                        <span className={`${badge} bg-ion-soft text-midnight-75`}>Draft</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/events/${e.id}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-md border border-ion px-3 py-1.5 text-xs font-semibold text-midnight hover:bg-ion-soft"
                        >
                          <Pencil size={14} aria-hidden /> Edit
                        </Link>
                        <Link
                          href={`/admin/events/new?copy=${e.id}`}
                          className="inline-flex items-center gap-1.5 rounded-md border border-ion px-3 py-1.5 text-xs font-semibold text-midnight hover:bg-ion-soft"
                          title="Start a new event with these details"
                        >
                          <Copy size={14} aria-hidden /> Copy
                        </Link>
                        <DeleteEventButton id={e.id} title={e.title} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
