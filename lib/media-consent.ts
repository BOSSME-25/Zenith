/**
 * Photo and video permission: the wording families see and agree to.
 *
 * Jay's draft from December 2026, "subject to final review". When the school
 * approves different wording, change the text here AND bump VERSION. Every
 * saved permission keeps the exact text that family saw, so earlier records
 * stay accurate after a change.
 */
export const MEDIA_CONSENT = {
  version: "2026-12-draft-1",
  title: "Photo and Video Permission (Optional)",
  general:
    "I confirm that I am the parent or legal guardian of the child identified in this form and give Zenith College and Career Prep permission to use photographs and videos of my child taken during Zenith activities and community events for its website, social media, newsletters and school promotional materials.",
  paidAds:
    "I also give permission for these photographs and videos to be used in paid digital advertisements.",
  voluntary:
    "Providing permission is entirely voluntary and will not affect my child's admission or enrollment. Permission may be withdrawn for future use by contacting admissions@zenithccprep.org.",
} as const;

/** The full text a family agreed to, saved with each record. */
export function consentWordingText(): string {
  return [
    MEDIA_CONSENT.title,
    `[1] ${MEDIA_CONSENT.general}`,
    `[2] ${MEDIA_CONSENT.paidAds}`,
    MEDIA_CONSENT.voluntary,
  ].join("\n\n");
}

/** Today's date in Arizona as YYYY-MM-DD. Arizona does not change clocks. */
export function todayInArizona(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Phoenix",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** "December 26, 2026" for display next to the signature. */
export function formatArizonaDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Phoenix",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(now);
}

export type ConsentChoice = {
  consentMedia: boolean;
  consentPaidAds: boolean;
  signature: string;
};

/**
 * Reads the permission fields from a submitted form and checks them.
 * `required` is true on the standalone permission form, where giving
 * permission is the point of the form; on the interest form it is optional.
 */
export function readConsent(
  formData: FormData,
  { required }: { required: boolean },
): { ok: true; value: ConsentChoice | null } | { ok: false; fieldErrors: Record<string, string> } {
  const consentMedia = formData.get("consent_media") === "yes";
  const consentPaidAds = formData.get("consent_paid_ads") === "yes";
  const signature = String(formData.get("consent_signature") ?? "").trim();
  const errors: Record<string, string> = {};

  if (required && !consentMedia) {
    errors.consent_media = "Please check this box to give permission.";
  }
  if (consentPaidAds && !consentMedia) {
    errors.consent_paid_ads =
      "Permission for paid ads goes with the first permission. Please check the first box too, or uncheck this one.";
  }
  if ((consentMedia || consentPaidAds || required) && signature.length < 2) {
    errors.consent_signature = "Please type your full name to sign.";
  }
  if (signature.length > 120) {
    errors.consent_signature = "Please keep your signature under 120 characters.";
  }
  if (Object.keys(errors).length) return { ok: false, fieldErrors: errors };
  if (!consentMedia) return { ok: true, value: null };
  return { ok: true, value: { consentMedia, consentPaidAds, signature } };
}
