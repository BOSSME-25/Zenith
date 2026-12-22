"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { isDbConfigured, safeSql } from "@/lib/db";
import { requireSection } from "@/lib/auth";
import { ensureEventsTable } from "@/lib/events";
import { fromPhoenixInput, phoenixDateKey } from "@/lib/meetings-shared";
import { type ActionState, fieldErrorsFromZod, slugify } from "@/lib/validators";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

const eventSchema = z
  .object({
    title: z.string().trim().min(2, "Give the event a name.").max(140, "Keep the name under 140 characters."),
    slug: z
      .string()
      .trim()
      .max(100)
      .regex(/^[a-z0-9-]*$/, "Use lowercase letters, numbers, and dashes only."),
    date: z.string().trim().regex(DATE_RE, "Pick the date."),
    start_time: z.string().trim().regex(TIME_RE, "Choose a start time."),
    end_time: z
      .string()
      .trim()
      .refine((v) => v === "" || TIME_RE.test(v), "Enter a valid end time."),
    location: z.string().trim().max(200, "Keep the place name under 200 characters."),
    address: z.string().trim().max(300, "Keep the address under 300 characters."),
    description: z.string().trim().max(5000, "Keep the description under 5,000 characters."),
    link_url: z
      .string()
      .trim()
      .max(500)
      .refine(
        (v) => v === "" || /^https?:\/\/\S+$/i.test(v) || /^\/\S*$/.test(v),
        "Enter a full web address starting with https://",
      ),
    link_label: z.string().trim().max(40, "Keep the button text under 40 characters."),
    published: z.boolean(),
  })
  .superRefine((v, ctx) => {
    const start = fromPhoenixInput(`${v.date}T${v.start_time}`);
    if (!start) ctx.addIssue({ code: "custom", path: ["date"], message: "Pick a valid date and time." });
    if (start && v.end_time) {
      const end = fromPhoenixInput(`${v.date}T${v.end_time}`);
      if (!end || end.getTime() <= start.getTime()) {
        ctx.addIssue({ code: "custom", path: ["end_time"], message: "The end time must be after the start time." });
      }
    }
  });

function read(formData: FormData) {
  const s = (k: string) => String(formData.get(k) ?? "");
  return {
    title: s("title"),
    slug: s("slug"),
    date: s("date"),
    start_time: s("start_time"),
    end_time: s("end_time"),
    location: s("location"),
    address: s("address"),
    description: s("description"),
    link_url: s("link_url"),
    link_label: s("link_label"),
    published: formData.get("published") === "on",
  };
}

const orNull = (v: string) => (v === "" ? null : v);

function revalidateEvents(slug?: string) {
  revalidatePath("/events");
  if (slug) revalidatePath(`/events/${slug}`);
  revalidatePath("/");
  revalidatePath("/admin/events");
}

async function save(formData: FormData, id: number | null): Promise<ActionState> {
  const session = await requireSection("events");
  const parsed = eventSchema.safeParse(read(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the highlighted fields and try again.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }
  if (!isDbConfigured()) {
    return { status: "error", message: "The database is not connected, so events cannot be saved yet." };
  }
  const v = parsed.data;
  const startsAt = fromPhoenixInput(`${v.date}T${v.start_time}`)!;
  const endsAt = v.end_time ? fromPhoenixInput(`${v.date}T${v.end_time}`) : null;
  // Titles repeat ("Family Info Session"), so the address includes the date.
  const slug = v.slug || `${slugify(v.title)}-${phoenixDateKey(startsAt)}`.replace(/^-+/, "");

  try {
    await ensureEventsTable();
    if (id === null) {
      await safeSql`
        INSERT INTO events (title, slug, starts_at, ends_at, location, address, description,
                            link_url, link_label, published, created_by)
        VALUES (${v.title}, ${slug}, ${startsAt}, ${endsAt}, ${orNull(v.location)}, ${orNull(v.address)},
                ${v.description}, ${orNull(v.link_url)}, ${orNull(v.link_label)}, ${v.published},
                ${session.actor})
      `;
    } else {
      await safeSql`
        UPDATE events
        SET title = ${v.title}, slug = ${slug}, starts_at = ${startsAt}, ends_at = ${endsAt},
            location = ${orNull(v.location)}, address = ${orNull(v.address)},
            description = ${v.description}, link_url = ${orNull(v.link_url)},
            link_label = ${orNull(v.link_label)}, published = ${v.published}, updated_at = NOW()
        WHERE id = ${id}
      `;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (/duplicate key|unique/i.test(message)) {
      return {
        status: "error",
        message: "Another event already uses this web address. Change the address and save again.",
        fieldErrors: { slug: "Already used by another event." },
      };
    }
    return { status: "error", message: message || "Could not save the event." };
  }
  revalidateEvents(slug);
  redirect("/admin/events");
}

export async function createEvent(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return save(formData, null);
}

export async function editEvent(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return { status: "error", message: "Missing event id." };
  return save(formData, id);
}

export async function deleteEvent(id: number): Promise<void> {
  await requireSection("events");
  if (isDbConfigured()) {
    await ensureEventsTable();
    await safeSql`DELETE FROM events WHERE id = ${id}`;
  }
  revalidateEvents();
}
