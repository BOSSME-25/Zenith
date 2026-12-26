"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isDbConfigured, submissionsUnavailable, SUBMISSIONS_UNAVAILABLE_MESSAGE } from "@/lib/db";
import { guardSubmission } from "@/lib/bot-guard";
import { type ActionState, fieldErrorsFromZod } from "@/lib/validators";
import { readConsent } from "@/lib/media-consent";
import { saveConsent } from "@/lib/media-consent-server";

const permissionSchema = z.object({
  guardian_name: z.string().trim().min(2, "Please enter the parent or guardian's name.").max(120),
  student_name: z.string().trim().min(2, "Please enter the scholar's name.").max(120),
  email: z.string().trim().email("Please enter a valid email.").max(200).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
});

/** The standalone photo and video permission form, used at community events. */
export async function submitPermissionForm(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  // Used on one phone or tablet at busy events, so the same generous limits as
  // the interest form: no Turnstile, a high rate limit, honeypot and time trap.
  const guard = await guardSubmission(formData, {
    scope: "permission",
    limit: 100,
    minMs: 3000,
    turnstile: false,
  });
  if (!guard.ok) return { status: "error", message: guard.message };

  const parsed = permissionSchema.safeParse({
    guardian_name: String(formData.get("guardian_name") ?? ""),
    student_name: String(formData.get("student_name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
  });
  const consent = readConsent(formData, { required: true });
  if (!parsed.success || !consent.ok || !consent.value) {
    return {
      status: "error",
      message: "Please correct the highlighted fields and try again.",
      fieldErrors: {
        ...(parsed.success ? {} : fieldErrorsFromZod(parsed.error)),
        ...(consent.ok ? {} : consent.fieldErrors),
      },
    };
  }
  if (submissionsUnavailable() || !isDbConfigured()) {
    return { status: "error", message: SUBMISSIONS_UNAVAILABLE_MESSAGE };
  }

  try {
    await saveConsent({
      source: "permission_form",
      guardianName: parsed.data.guardian_name,
      studentName: parsed.data.student_name,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      choice: consent.value,
    });
    revalidatePath("/admin/permissions");
    return {
      status: "success",
      message: `Thank you. Photo and video permission for ${parsed.data.student_name} is saved.`,
    };
  } catch (err) {
    console.error("[zenith] Could not save photo permission:", err);
    return { status: "error", message: "We couldn't save this permission. Please try again." };
  }
}
