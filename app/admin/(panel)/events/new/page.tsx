import { requireSection } from "@/lib/auth";
import { EMPTY_EVENT, getAdminEvent } from "@/lib/events";
import { formValuesOf } from "@/lib/event-form-values";
import { EventForm } from "@/components/admin/EventForm";
import { createEvent } from "@/app/actions/event";

export const dynamic = "force-dynamic";
export const metadata = { title: "New Event" };

export default async function NewEventPage({ searchParams }: { searchParams: Promise<{ copy?: string }> }) {
  await requireSection("events");
  const { copy } = await searchParams;
  const source = copy && /^\d+$/.test(copy) ? await getAdminEvent(Number(copy)) : null;

  return (
    <div>
      <header className="mb-6">
        <p className="eyebrow text-eventide">Events</p>
        <h1 className="mt-2 text-3xl font-semibold text-midnight">New event</h1>
        {source && (
          <p className="mt-2 text-midnight-75">
            Copied from &ldquo;{source.title}&rdquo;. Pick the new date, check the details, and save.
          </p>
        )}
      </header>
      <div className="max-w-3xl rounded-2xl bg-white border border-ion p-6 md:p-8">
        <EventForm
          action={createEvent}
          submitLabel="Save event"
          defaults={source ? formValuesOf(source, { asCopy: true }) : EMPTY_EVENT}
        />
      </div>
    </div>
  );
}
