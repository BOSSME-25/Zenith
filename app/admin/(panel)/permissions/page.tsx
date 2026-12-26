import Link from "next/link";
import { Download, ExternalLink } from "lucide-react";
import { requireSection } from "@/lib/auth";
import { formatSubmittedAt } from "@/lib/format";
import { listConsents, type ConsentRow } from "@/lib/media-consent-server";
import { withdrawPermission, restorePermission } from "@/app/actions/permission-admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Photo permissions" };

function day(value: string | Date): string {
  const d = typeof value === "string" ? new Date(`${value.slice(0, 10)}T12:00:00Z`) : value;
  return d.toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" });
}

function Status({ r }: { r: ConsentRow }) {
  if (r.withdrawn_at) {
    return <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">Withdrawn</span>;
  }
  return (
    <span className="inline-flex rounded-full bg-ion-soft px-2.5 py-0.5 text-xs font-semibold text-eventide">
      {r.consent_paid_ads ? "Website, social, print and paid ads" : "Website, social and print. No paid ads"}
    </span>
  );
}

export default async function AdminPermissionsPage() {
  await requireSection("permissions");
  const rows = await listConsents();
  const active = rows.filter((r) => !r.withdrawn_at).length;

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="eyebrow text-eventide">Families</p>
          <h1 className="mt-2 text-3xl font-semibold text-midnight">Photo and video permissions</h1>
          <p className="mt-2 text-midnight-75 max-w-2xl">
            Permissions given on the interest form or the standalone permission form. Before
            using a photo or video of a scholar, check that their permission is here and not
            withdrawn, and that it covers how you plan to use it. {active} active of {rows.length}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/photo-permission"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-full border border-ion bg-white px-5 py-2.5 text-sm font-semibold text-midnight hover:border-eventide"
          >
            Open the event form <ExternalLink size={14} aria-hidden />
          </Link>
          {/* A file download, not a page, so a plain link is right here. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/api/admin/export/permissions"
            className="inline-flex items-center gap-2 rounded-full bg-midnight px-5 py-2.5 text-sm font-semibold text-white hover:bg-midnight-75"
          >
            <Download size={16} aria-hidden /> Export CSV
          </a>
        </div>
      </header>

      {rows.length === 0 ? (
        <div className="rounded-2xl bg-white border border-ion p-10 text-center text-midnight-75">
          No permissions yet. They appear here when a family gives permission on the interest
          form or the event form.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl bg-white border border-ion p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-midnight">{r.student_name}</p>
                  <p className="text-sm text-midnight-75">
                    Signed by {r.signature}
                    {r.signature.trim().toLowerCase() !== r.guardian_name.trim().toLowerCase() ? ` (${r.guardian_name})` : ""} on{" "}
                    {day(r.signed_date)}
                    {r.email ? ` · ${r.email}` : ""}
                    {r.phone ? ` · ${r.phone}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-midnight-50">
                    {r.source === "interest_form" ? "Interest form" : "Event form"} · wording{" "}
                    {r.wording_version} · saved {formatSubmittedAt(r.created_at)}
                  </p>
                </div>
                <Status r={r} />
              </div>
              {r.withdrawn_at ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50/60 px-4 py-3 text-sm text-midnight">
                  <span>
                    Withdrawn {formatSubmittedAt(r.withdrawn_at)}
                    {r.withdrawn_by ? ` by ${r.withdrawn_by}` : ""}
                    {r.withdrawn_note ? `: ${r.withdrawn_note}` : ""}
                  </span>
                  <form action={restorePermission}>
                    <input type="hidden" name="id" value={r.id} />
                    <button className="text-sm font-semibold text-eventide underline underline-offset-2">
                      Undo (recorded by mistake)
                    </button>
                  </form>
                </div>
              ) : (
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-eventide">
                    Record a withdrawal
                  </summary>
                  <form action={withdrawPermission} className="mt-3 flex flex-wrap items-end gap-3">
                    <input type="hidden" name="id" value={r.id} />
                    <label className="flex-1 min-w-[16rem] text-sm text-midnight">
                      <span className="block font-semibold mb-1">Note (optional)</span>
                      <input
                        name="note"
                        type="text"
                        maxLength={500}
                        placeholder="For example: emailed admissions on Jan 5"
                        className="w-full rounded-lg border border-ion px-3 py-2"
                      />
                    </label>
                    <button className="rounded-full bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800">
                      Mark withdrawn
                    </button>
                  </form>
                  <p className="mt-2 text-xs text-midnight-75">
                    Withdrawal covers future use. Stop using this scholar&apos;s photos and videos in
                    anything new, and take them down where you reasonably can.
                  </p>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
