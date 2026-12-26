"use client";

import { useState } from "react";
import { submitPermissionForm } from "@/app/actions/media-consent";
import { idleState } from "@/lib/validators";
import { useKeptFormAction } from "@/lib/use-kept-form";
import { FieldError, FormStatus, inputClass, labelClass } from "./FormStatus";
import { SubmitButton } from "./SubmitButton";
import { BotFields } from "./BotFields";
import { MediaConsentFields } from "./MediaConsentFields";

/**
 * Standalone photo and video permission form for community events. After a
 * family submits, "Start a new form" clears it for the next family, so one
 * phone or tablet can be passed around a table.
 */
export function MediaConsentForm() {
  const [round, setRound] = useState(0);
  return <PermissionForm key={round} onNext={() => setRound((r) => r + 1)} />;
}

function PermissionForm({ onNext }: { onNext: () => void }) {
  const { state, pending, onSubmit } = useKeptFormAction(submitPermissionForm, idleState);
  const fe = state.status === "error" ? state.fieldErrors || {} : {};

  if (state.status === "success") {
    return (
      <div className="rounded-2xl bg-white border border-aurora p-8 text-center">
        <p className="eyebrow text-eventide">Thank you</p>
        <p className="mt-3 text-xl font-semibold text-midnight">{state.message}</p>
        <button
          type="button"
          onClick={onNext}
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-midnight px-6 py-3 text-sm font-semibold text-white hover:bg-midnight-75"
        >
          Start a new form
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="guardian_name">
            Parent or guardian name <span aria-hidden className="text-red-600">*</span>
          </label>
          <input id="guardian_name" name="guardian_name" type="text" required autoComplete="name" className={inputClass} />
          <FieldError message={fe.guardian_name} />
        </div>
        <div>
          <label className={labelClass} htmlFor="student_name">
            Scholar&apos;s name <span aria-hidden className="text-red-600">*</span>
          </label>
          <input id="student_name" name="student_name" type="text" required autoComplete="off" className={inputClass} />
          <FieldError message={fe.student_name} />
        </div>
        <div>
          <label className={labelClass} htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" className={inputClass} />
          <FieldError message={fe.email} />
        </div>
        <div>
          <label className={labelClass} htmlFor="phone">Phone</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className={inputClass} />
          <FieldError message={fe.phone} />
        </div>
      </div>
      <MediaConsentFields fieldErrors={fe} required />
      <BotFields formId="permission" turnstile={false} />
      <SubmitButton pending={pending} label="Save permission" />
      <FormStatus state={state} />
    </form>
  );
}
