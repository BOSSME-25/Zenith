/**
 * Community events: info sessions, open houses, tabling, school tours.
 *
 * Board meetings are not events. They have their own legal notice rules and
 * live under Public Meetings.
 *
 * The events table is created on first use as well as by /api/init, so the
 * public pages never break on a database that has not been set up for events
 * yet. Every read here returns an empty list rather than throwing.
 */
import { EVENTS_INDEX_SQL, EVENTS_TABLE_SQL, isDbConfigured, safeQuery, safeSql } from "@/lib/db";

export type EventRow = {
  id: number;
  title: string;
  slug: string;
  starts_at: Date;
  ends_at: Date | null;
  location: string | null;
  address: string | null;
  description: string;
  link_url: string | null;
  link_label: string | null;
  published: boolean;
  created_by: string | null;
  updated_at: Date;
};

/** The admin form's fields, all as strings the inputs can hold. */
export type EventFormValues = {
  title: string;
  slug: string;
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  address: string;
  description: string;
  link_url: string;
  link_label: string;
  published: boolean;
};

export const EMPTY_EVENT: EventFormValues = {
  title: "",
  slug: "",
  date: "",
  start_time: "",
  end_time: "",
  location: "",
  address: "",
  description: "",
  link_url: "",
  link_label: "",
  published: true,
};

/** An event with no end time is treated as over this long after it starts. */
const DEFAULT_EVENT_LENGTH_MS = 2 * 60 * 60 * 1000;

export function eventEnd(e: Pick<EventRow, "starts_at" | "ends_at">): Date {
  return e.ends_at ?? new Date(e.starts_at.getTime() + DEFAULT_EVENT_LENGTH_MS);
}

export function isPast(e: Pick<EventRow, "starts_at" | "ends_at">, now = new Date()): boolean {
  return eventEnd(e).getTime() <= now.getTime();
}

let ensured = false;

/** Creates the events table if it is missing. Cheap after the first call. */
export async function ensureEventsTable(): Promise<void> {
  if (ensured || !isDbConfigured()) return;
  await safeQuery(EVENTS_TABLE_SQL);
  await safeQuery(EVENTS_INDEX_SQL);
  ensured = true;
}

async function readSafely(run: () => Promise<EventRow[]>): Promise<EventRow[]> {
  if (!isDbConfigured()) return [];
  try {
    await ensureEventsTable();
    return await run();
  } catch (err) {
    console.error("[zenith] Could not read events:", err);
    return [];
  }
}

/** Published events that have not finished yet, soonest first. */
export function listUpcomingEvents(limit = 50): Promise<EventRow[]> {
  return readSafely(async () => {
    const { rows } = await safeSql<EventRow>`
      SELECT * FROM events
      WHERE published = TRUE
        AND COALESCE(ends_at, starts_at + INTERVAL '2 hours') > NOW()
      ORDER BY starts_at ASC
      LIMIT ${limit}
    `;
    return rows;
  });
}

export async function getPublicEvent(slug: string): Promise<EventRow | null> {
  const rows = await readSafely(async () => {
    const { rows } = await safeSql<EventRow>`
      SELECT * FROM events WHERE slug = ${slug} AND published = TRUE LIMIT 1
    `;
    return rows;
  });
  return rows[0] ?? null;
}

/** Every event for the admin: upcoming soonest first, then past most recent first. */
export function listAdminEvents(): Promise<EventRow[]> {
  return readSafely(async () => {
    const { rows } = await safeSql<EventRow>`
      SELECT * FROM events
      ORDER BY
        (COALESCE(ends_at, starts_at + INTERVAL '2 hours') <= NOW()) ASC,
        CASE WHEN COALESCE(ends_at, starts_at + INTERVAL '2 hours') > NOW() THEN starts_at END ASC,
        starts_at DESC
      LIMIT 500
    `;
    return rows;
  });
}

export async function getAdminEvent(id: number): Promise<EventRow | null> {
  const rows = await readSafely(async () => {
    const { rows } = await safeSql<EventRow>`SELECT * FROM events WHERE id = ${id} LIMIT 1`;
    return rows;
  });
  return rows[0] ?? null;
}

/** Published slugs for the sitemap. */
export function listEventSlugs(): Promise<EventRow[]> {
  return readSafely(async () => {
    const { rows } = await safeSql<EventRow>`
      SELECT * FROM events
      WHERE published = TRUE
        AND COALESCE(ends_at, starts_at + INTERVAL '2 hours') > NOW()
    `;
    return rows;
  });
}
