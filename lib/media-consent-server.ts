import "server-only";
import { MEDIA_CONSENTS_TABLE_SQL, isDbConfigured, safeQuery, safeSql } from "@/lib/db";
import { MEDIA_CONSENT, consentWordingText, todayInArizona, type ConsentChoice } from "@/lib/media-consent";

let ensured = false;

/** Creates the table the first time it is needed, so no setup step is missed. */
export async function ensureMediaConsentsTable(): Promise<void> {
  if (ensured || !isDbConfigured()) return;
  await safeQuery(MEDIA_CONSENTS_TABLE_SQL);
  ensured = true;
}

export type ConsentSource = "interest_form" | "permission_form";

export async function saveConsent(args: {
  source: ConsentSource;
  familyId?: number | null;
  guardianName: string;
  studentName: string;
  email?: string | null;
  phone?: string | null;
  choice: ConsentChoice;
}): Promise<void> {
  await ensureMediaConsentsTable();
  await safeSql`
    INSERT INTO media_consents (
      source, family_id, guardian_name, student_name, email, phone,
      consent_media, consent_paid_ads, signature, signed_date,
      wording_version, wording_text
    ) VALUES (
      ${args.source}, ${args.familyId ?? null}, ${args.guardianName}, ${args.studentName},
      ${args.email || null}, ${args.phone || null},
      ${args.choice.consentMedia}, ${args.choice.consentPaidAds}, ${args.choice.signature},
      ${todayInArizona()}, ${MEDIA_CONSENT.version}, ${consentWordingText()}
    )
  `;
}

export type ConsentRow = {
  id: number;
  created_at: string | Date;
  source: ConsentSource;
  guardian_name: string;
  student_name: string;
  email: string | null;
  phone: string | null;
  consent_media: boolean;
  consent_paid_ads: boolean;
  signature: string;
  signed_date: string | Date;
  wording_version: string;
  withdrawn_at: string | Date | null;
  withdrawn_by: string | null;
  withdrawn_note: string | null;
};

export async function listConsents(): Promise<ConsentRow[]> {
  if (!isDbConfigured()) return [];
  await ensureMediaConsentsTable();
  const { rows } = await safeSql<ConsentRow>`
    SELECT id, created_at, source, guardian_name, student_name, email, phone,
           consent_media, consent_paid_ads, signature, signed_date, wording_version,
           withdrawn_at, withdrawn_by, withdrawn_note
    FROM media_consents ORDER BY created_at DESC LIMIT 2000
  `;
  return rows;
}
