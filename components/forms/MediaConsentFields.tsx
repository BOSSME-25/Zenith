"use client";

import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import { MEDIA_CONSENT, formatArizonaDate } from "@/lib/media-consent";
import { FieldError, inputClass, labelClass } from "./FormStatus";

/**
 * The photo and video permission section. Both boxes start unchecked. On the
 * interest form it is optional; on the standalone permission form the first
 * box is required, since giving permission is the point of that form.
 */
export function MediaConsentFields({
  fieldErrors,
  required = false,
}: {
  fieldErrors: Record<string, string>;
  required?: boolean;
}) {
  const [media, setMedia] = useState(false);
  const [ads, setAds] = useState(false);
  // Set after load so the date is the visitor's "today" in Arizona, not the
  // day the page was built.
  const [today, setToday] = useState("");
  useEffect(() => setToday(formatArizonaDate()), []);
  const signing = required || media || ads;

  return (
    <fieldset className="rounded-2xl border border-ion bg-ion-soft p-5 md:p-6">
      <legend className="sr-only">{MEDIA_CONSENT.title}</legend>
      <p className="flex items-center gap-2 text-base font-semibold text-midnight" aria-hidden>
        <Camera size={18} className="text-eventide" />
        {required ? MEDIA_CONSENT.title.replace(" (Optional)", "") : MEDIA_CONSENT.title}
      </p>

      <div className="mt-4 space-y-3">
        <label className="flex items-start gap-3 rounded-lg border border-ion bg-white px-4 py-3 cursor-pointer hover:border-eventide">
          <input
            type="checkbox"
            name="consent_media"
            value="yes"
            checked={media}
            onChange={(e) => setMedia(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-midnight"
            aria-describedby="consent-voluntary"
          />
          <span className="text-sm leading-relaxed text-midnight">{MEDIA_CONSENT.general}</span>
        </label>
        <FieldError message={fieldErrors.consent_media} />

        <label className="flex items-start gap-3 rounded-lg border border-ion bg-white px-4 py-3 cursor-pointer hover:border-eventide">
          <input
            type="checkbox"
            name="consent_paid_ads"
            value="yes"
            checked={ads}
            onChange={(e) => setAds(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-midnight"
          />
          <span className="text-sm leading-relaxed text-midnight">{MEDIA_CONSENT.paidAds}</span>
        </label>
        <FieldError message={fieldErrors.consent_paid_ads} />
      </div>

      <p id="consent-voluntary" className="mt-4 text-sm leading-relaxed text-midnight-75">
        {MEDIA_CONSENT.voluntary}
      </p>

      {signing && (
        <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label className={labelClass} htmlFor="consent_signature">
              Parent/Guardian Electronic Signature <span aria-hidden className="text-red-600">*</span>
            </label>
            <input
              id="consent_signature"
              name="consent_signature"
              type="text"
              autoComplete="name"
              placeholder="Type your full name"
              className={inputClass}
            />
            <FieldError message={fieldErrors.consent_signature} />
          </div>
          <div className="text-sm text-midnight">
            <span className="block font-semibold mb-1.5">Date</span>
            <span className="inline-flex min-h-[46px] items-center">{today}</span>
          </div>
        </div>
      )}
    </fieldset>
  );
}
