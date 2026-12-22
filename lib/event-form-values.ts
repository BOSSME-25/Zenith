import { type EventFormValues, type EventRow } from "@/lib/events";
import { toPhoenixInput } from "@/lib/meetings-shared";

/** Turns a saved event into the strings the admin form's inputs hold. */
export function formValuesOf(e: EventRow, { asCopy = false } = {}): EventFormValues {
  const [date, start_time] = toPhoenixInput(e.starts_at).split("T");
  return {
    title: e.title,
    // A copy gets a new date, so it also needs its own address.
    slug: asCopy ? "" : e.slug,
    date: asCopy ? "" : date,
    start_time,
    end_time: e.ends_at ? toPhoenixInput(e.ends_at).split("T")[1] : "",
    location: e.location ?? "",
    address: e.address ?? "",
    description: e.description,
    link_url: e.link_url ?? "",
    link_label: e.link_label ?? "",
    published: asCopy ? true : e.published,
  };
}
