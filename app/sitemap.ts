import type { MetadataRoute } from "next";
import { safeSql } from "@/lib/db";
import { SHOW_COMETS, SITE_URL } from "@/lib/site";
import { APPLICATION_URL } from "@/lib/enrollment";
import { listEventSlugs } from "@/lib/events";

export const dynamic = "force-dynamic";

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/our-story", changeFrequency: "monthly", priority: 0.8 },
  { path: "/school-model", changeFrequency: "monthly", priority: 0.9 },
  { path: "/our-leadership", changeFrequency: "monthly", priority: 0.6 },
  { path: "/get-involved", changeFrequency: "monthly", priority: 0.9 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/updates", changeFrequency: "weekly", priority: 0.8 },
  { path: "/events", changeFrequency: "weekly", priority: 0.8 },
  { path: "/newsletter", changeFrequency: "monthly", priority: 0.7 },
  ...(SHOW_COMETS
    ? [
        { path: "/alumni", changeFrequency: "weekly" as const, priority: 0.7 },
        { path: "/alumni/nominate", changeFrequency: "yearly" as const, priority: 0.5 },
      ]
    : []),
  { path: "/public-meetings", changeFrequency: "weekly", priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The application page is listed only while applications are open.
  const routes = APPLICATION_URL
    ? [...STATIC_ROUTES, { path: "/apply", changeFrequency: "weekly" as const, priority: 0.9 }]
    : STATIC_ROUTES;
  const entries: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  try {
    const { rows: updates } = await safeSql<{ slug: string; updated_at: Date }>`
      SELECT slug, updated_at FROM updates WHERE published = TRUE ORDER BY publish_date DESC
    `;
    for (const update of updates) {
      entries.push({
        url: `${SITE_URL}/updates/${update.slug}`,
        lastModified: update.updated_at,
        changeFrequency: "yearly",
        priority: 0.6,
      });
    }

    const { rows: issues } = await safeSql<{ id: number; updated_at: Date }>`
      SELECT id, updated_at FROM newsletter_issues WHERE published = TRUE ORDER BY issue_number DESC
    `;
    for (const issue of issues) {
      entries.push({
        url: `${SITE_URL}/newsletter/${issue.id}`,
        lastModified: issue.updated_at,
        changeFrequency: "yearly",
        priority: 0.5,
      });
    }
    const { rows: meetings } = await safeSql<{ slug: string; updated_at: Date }>`
      SELECT slug, updated_at FROM meetings WHERE status <> 'draft' ORDER BY starts_at DESC
    `;
    for (const meeting of meetings) {
      entries.push({
        url: `${SITE_URL}/public-meetings/${meeting.slug}`,
        lastModified: meeting.updated_at,
        changeFrequency: "monthly",
        priority: 0.4,
      });
    }
  } catch {
    // If the database is unreachable, still serve the static routes.
  }

  // Upcoming events only. Past events drop out of the sitemap on their own.
  for (const event of await listEventSlugs()) {
    entries.push({
      url: `${SITE_URL}/events/${event.slug}`,
      lastModified: event.updated_at,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  return entries;
}
