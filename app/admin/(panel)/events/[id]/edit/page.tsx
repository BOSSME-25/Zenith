import { notFound } from "next/navigation";
import { requireSection } from "@/lib/auth";
import { getAdminEvent } from "@/lib/events";
import { formValuesOf } from "@/lib/event-form-values";
import { EventForm } from "@/components/admin/EventForm";
import { editEvent } from "@/app/actions/event";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit Event" };

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSection("events");
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const event = await getAdminEvent(Number(id));
  if (!event) notFound();

  return (
    <div>
      <header className="mb-6">
        <p className="eyebrow text-eventide">Events</p>
        <h1 className="mt-2 text-3xl font-semibold text-midnight">Edit event</h1>
      </header>
      <div className="max-w-3xl rounded-2xl bg-white border border-ion p-6 md:p-8">
        <EventForm
          action={editEvent}
          submitLabel="Save changes"
          hiddenFields={{ id }}
          defaults={formValuesOf(event)}
        />
      </div>
    </div>
  );
}
