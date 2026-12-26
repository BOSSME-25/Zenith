import { NextResponse } from "next/server";
import { accessOf, getSession } from "@/lib/auth";
import { type Section, canAccess } from "@/lib/admin-access";
import { safeSql, isDbConfigured } from "@/lib/db";
import { ensureMediaConsentsTable } from "@/lib/media-consent-server";

const TABLES = ["families", "community", "partners", "surveys", "contacts", "newsletter", "permissions"] as const;
type AllowedTable = (typeof TABLES)[number];

function csvCell(value: unknown): string {
  if (value == null) return "";
  let s: string;
  if (value instanceof Date) s = value.toISOString();
  else if (Array.isArray(value)) s = value.join("; ");
  else s = String(value);
  if (/[",\n\r]/.test(s)) {
    s = `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function rowsToCsv(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) return "";
  const keys = Object.keys(rows[0]);
  const header = keys.map(csvCell).join(",");
  const body = rows.map((r) => keys.map((k) => csvCell(r[k])).join(",")).join("\n");
  return `${header}\n${body}\n`;
}

async function loadRows(table: AllowedTable): Promise<Array<Record<string, unknown>>> {
  switch (table) {
    case "families": {
      const { rows } = await safeSql<Record<string, unknown>>`SELECT * FROM families ORDER BY submitted_at DESC`;
      return rows;
    }
    case "community": {
      const { rows } = await safeSql<Record<string, unknown>>`SELECT * FROM community ORDER BY submitted_at DESC`;
      return rows;
    }
    case "partners": {
      const { rows } = await safeSql<Record<string, unknown>>`SELECT * FROM partners ORDER BY submitted_at DESC`;
      return rows;
    }
    case "surveys": {
      const { rows } = await safeSql<Record<string, unknown>>`SELECT * FROM surveys ORDER BY submitted_at DESC`;
      return rows;
    }
    case "contacts": {
      const { rows } = await safeSql<Record<string, unknown>>`SELECT * FROM contacts ORDER BY submitted_at DESC`;
      return rows;
    }
    case "permissions": {
      await ensureMediaConsentsTable();
      const { rows } = await safeSql<Record<string, unknown>>`
        SELECT id, created_at, source, guardian_name, student_name, email, phone,
               consent_media, consent_paid_ads, signature, signed_date, wording_version,
               withdrawn_at, withdrawn_by, withdrawn_note, wording_text
        FROM media_consents ORDER BY created_at DESC`;
      return rows;
    }
    case "newsletter": {
      const { rows } = await safeSql<Record<string, unknown>>`SELECT * FROM newsletter_subscribers ORDER BY submitted_at DESC`;
      return rows;
    }
  }
}

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ type: string }> },
) {
  const session = await getSession();
  if (!session || (session.kind === "user" && session.mustChangePassword)) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  const { type } = await ctx.params;
  if (!(TABLES as readonly string[]).includes(type)) {
    return NextResponse.json({ ok: false, message: "Unknown export type." }, { status: 404 });
  }
  // Each list belongs to its own section; the newsletter export is the subscriber list.
  const section = (type === "newsletter" ? "subscribers" : type) as Section;
  if (!canAccess(accessOf(session), section)) {
    return NextResponse.json({ ok: false, message: "Not allowed." }, { status: 403 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Database is not configured." },
      { status: 503 },
    );
  }
  const rows = await loadRows(type as AllowedTable);
  const csv = rowsToCsv(rows);
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="zenith-${type}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
