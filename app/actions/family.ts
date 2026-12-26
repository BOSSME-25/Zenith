"use server";

import { revalidatePath } from "next/cache";
import {
  safeSql,
  isDbConfigured,
  ensureFamilyColumns,
  submissionsUnavailable,
  SUBMISSIONS_UNAVAILABLE_MESSAGE,
} from "@/lib/db";
import { guardSubmission } from "@/lib/bot-guard";
import { sendFamilyEmails } from "@/lib/email";
import {
  type ActionState,
  familySchema,
  fieldErrorsFromZod,
} from "@/lib/validators";
import { readConsent } from "@/lib/media-consent";
import { saveConsent } from "@/lib/media-consent-server";

export async function submitFamilyForm(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  // The interest list is the one form Zenith cannot afford to lose a submission
  // from, so it deliberately gives up two protections that can turn a real
  // family away: Turnstile (which blocks anyone whose browser cannot load it,
  // and everyone during a Cloudflare outage) and a tight rate limit (a busy
  // tabling event can put dozens of signups behind one hotspot). The honeypot
  // and time trap still run. A little extra spam in this list costs far less
  // than a lost family.
  const guard = await guardSubmission(formData, {
    scope: "family",
    limit: 100,
    minMs: 3000,
    turnstile: false,
  });
  if (!guard.ok) return { status: "error", message: guard.message };

  const raw = {
    parent_name: String(formData.get("parent_name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    student_name: String(formData.get("student_name") ?? ""),
    current_grade: String(formData.get("current_grade") ?? ""),
    expected_grade: String(formData.get("expected_grade") ?? ""),
    zip_code: String(formData.get("zip_code") ?? ""),
    preferred_contact: String(formData.get("preferred_contact") ?? ""),
    preferred_language: String(formData.get("preferred_language") ?? ""),
    looking_forward: String(formData.get("looking_forward") ?? ""),
    how_heard: String(formData.get("how_heard") ?? ""),
  };

  const parsed = familySchema.safeParse(raw);
  // Photo and video permission is optional here; checked together with the
  // other fields so every problem shows at once.
  const consent = readConsent(formData, { required: false });
  if (!parsed.success || !consent.ok) {
    return {
      status: "error",
      message: "Please correct the highlighted fields and try again.",
      fieldErrors: {
        ...(parsed.success ? {} : fieldErrorsFromZod(parsed.error)),
        ...(consent.ok ? {} : consent.fieldErrors),
      },
    };
  }
  const data = parsed.data;

  if (submissionsUnavailable()) {
    return { status: "error", message: SUBMISSIONS_UNAVAILABLE_MESSAGE };
  }

  try {
    if (isDbConfigured()) {
      const insert = () => safeSql<{ id: number }>`
        INSERT INTO families (parent_name, email, phone, student_name, current_grade, expected_grade, zip_code, preferred_contact, preferred_language, looking_forward, how_heard)
        VALUES (${data.parent_name}, ${data.email}, ${data.phone || null}, ${data.student_name}, ${data.current_grade}, ${data.expected_grade}, ${data.zip_code}, ${data.preferred_contact}, ${data.preferred_language}, ${data.looking_forward}, ${data.how_heard || null})
        RETURNING id
      `;
      let familyId: number | null = null;
      try {
        familyId = (await insert()).rows[0]?.id ?? null;
      } catch (err) {
        // 42703 = undefined column: the new columns have not been added yet.
        if ((err as { code?: string }).code !== "42703") throw err;
        await ensureFamilyColumns();
        familyId = (await insert()).rows[0]?.id ?? null;
      }
      if (consent.value) {
        // The family is already saved, so a problem here must not lose the
        // signup. It is logged loudly instead.
        try {
          await saveConsent({
            source: "interest_form",
            familyId,
            guardianName: data.parent_name,
            studentName: data.student_name,
            email: data.email,
            phone: data.phone || null,
            choice: consent.value,
          });
          revalidatePath("/admin/permissions");
        } catch (err) {
          console.error("[zenith] Could not save photo permission for family", familyId, err);
        }
      }
      revalidatePath("/admin/families");
      revalidatePath("/admin");
    }
    await sendFamilyEmails({
      parent_name: data.parent_name,
      email: data.email,
      phone: data.phone || null,
      student_name: data.student_name,
      current_grade: data.current_grade,
      expected_grade: data.expected_grade,
      zip_code: data.zip_code,
      preferred_contact: data.preferred_contact,
      preferred_language: data.preferred_language,
      looking_forward: data.looking_forward,
      how_heard: data.how_heard || null,
    });
    return {
      status: "success",
      message:
        "Thanks for joining the Zenith Interest List. We'll be in touch as our charter application progresses.",
    };
  } catch (err) {
    return {
      status: "error",
      message:
        err instanceof Error
          ? `We couldn't save your submission: ${err.message}`
          : "We couldn't save your submission. Please try again.",
    };
  }
}
