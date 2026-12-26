"use server";

import { revalidatePath } from "next/cache";
import { requireSection } from "@/lib/auth";
import { safeSql } from "@/lib/db";
import { ensureMediaConsentsTable } from "@/lib/media-consent-server";

/**
 * Records that a family withdrew photo and video permission. The record is
 * kept, not deleted: it shows what was allowed before, and when that ended.
 */
export async function withdrawPermission(formData: FormData): Promise<void> {
  const session = await requireSection("permissions");
  const id = Number(formData.get("id"));
  const note = String(formData.get("note") ?? "").trim().slice(0, 500) || null;
  if (!Number.isInteger(id) || id <= 0) return;
  await ensureMediaConsentsTable();
  await safeSql`
    UPDATE media_consents
    SET withdrawn_at = NOW(), withdrawn_by = ${session.actor}, withdrawn_note = ${note}
    WHERE id = ${id} AND withdrawn_at IS NULL
  `;
  revalidatePath("/admin/permissions");
}

/** Undoes a withdrawal recorded by mistake. */
export async function restorePermission(formData: FormData): Promise<void> {
  await requireSection("permissions");
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  await ensureMediaConsentsTable();
  await safeSql`
    UPDATE media_consents SET withdrawn_at = NULL, withdrawn_by = NULL, withdrawn_note = NULL
    WHERE id = ${id}
  `;
  revalidatePath("/admin/permissions");
}
