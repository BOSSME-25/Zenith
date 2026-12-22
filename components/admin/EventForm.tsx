"use client";

import Link from "next/link";
import { idleState, type ActionState } from "@/lib/validators";
import { FieldError, FormStatus, inputClass, labelClass } from "@/components/forms/FormStatus";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { useKeptFormAction } from "@/lib/use-kept-form";
import type { EventFormValues } from "@/lib/events";

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  defaults: EventFormValues;
  submitLabel: string;
  hiddenFields?: Record<string, string>;
};

const hint = "mt-1 text-xs text-midnight-75";

export function EventForm({ action, defaults, submitLabel, hiddenFields }: Props) {
  const { state, pending, onSubmit } = useKeptFormAction(action, idleState);
  const fe = state.status === "error" ? state.fieldErrors || {} : {};

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {hiddenFields &&
        Object.entries(hiddenFields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}

      <div>
        <label className={labelClass} htmlFor="title">Event name</label>
        <input id="title" name="title" type="text" required defaultValue={defaults.title} className={inputClass}
          placeholder="Family Info Session" />
        <FieldError message={fe.title} />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className={labelClass} htmlFor="date">Date</label>
          <input id="date" name="date" type="date" required defaultValue={defaults.date} className={inputClass} />
          <FieldError message={fe.date} />
        </div>
        <div>
          <label className={labelClass} htmlFor="start_time">Starts</label>
          <input id="start_time" name="start_time" type="time" required defaultValue={defaults.start_time}
            className={inputClass} />
          <FieldError message={fe.start_time} />
        </div>
        <div>
          <label className={labelClass} htmlFor="end_time">Ends (optional)</label>
          <input id="end_time" name="end_time" type="time" defaultValue={defaults.end_time} className={inputClass} />
          <FieldError message={fe.end_time} />
        </div>
      </div>
      <p className={hint}>Times are Arizona time.</p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="location">Place</label>
          <input id="location" name="location" type="text" defaultValue={defaults.location} className={inputClass}
            placeholder="Maryvale Community Center, or Online" />
          <FieldError message={fe.location} />
        </div>
        <div>
          <label className={labelClass} htmlFor="address">Street address (optional)</label>
          <input id="address" name="address" type="text" defaultValue={defaults.address} className={inputClass}
            placeholder="Street, city, ZIP" />
          <p className={hint}>Shown with a link to directions.</p>
          <FieldError message={fe.address} />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={7} defaultValue={defaults.description}
          className={`${inputClass} leading-relaxed`}
          placeholder="What families can expect, who it is for, whether food or childcare is provided, and languages spoken." />
        <p className={hint}>Leave a blank line between paragraphs.</p>
        <FieldError message={fe.description} />
      </div>

      <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
        <div>
          <label className={labelClass} htmlFor="link_url">RSVP or more-info link (optional)</label>
          <input id="link_url" name="link_url" type="text" inputMode="url" defaultValue={defaults.link_url}
            className={inputClass} placeholder="https://" />
          <FieldError message={fe.link_url} />
        </div>
        <div>
          <label className={labelClass} htmlFor="link_label">Button text</label>
          <input id="link_label" name="link_label" type="text" defaultValue={defaults.link_label}
            className={inputClass} placeholder="RSVP" />
          <FieldError message={fe.link_label} />
        </div>
      </div>

      <details className="rounded-lg border border-ion bg-white px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-midnight">Web address (optional)</summary>
        <div className="mt-3">
          <label className={labelClass} htmlFor="slug">Address after /events/</label>
          <input id="slug" name="slug" type="text" defaultValue={defaults.slug} className={`${inputClass} font-mono`}
            placeholder="family-info-session-2027-01-15" />
          <p className={hint}>Leave blank and one is made from the name and date.</p>
          <FieldError message={fe.slug} />
        </div>
      </details>

      <label className="flex items-center gap-2 rounded-lg border border-ion bg-white px-4 py-3 cursor-pointer hover:border-eventide">
        <input type="checkbox" name="published" defaultChecked={defaults.published} className="accent-midnight" />
        <span className="text-sm font-medium text-midnight">Show on the website</span>
        <span className="text-xs text-midnight-75">Untick to save as a draft.</span>
      </label>

      <div className="flex items-center gap-4">
        <SubmitButton pending={pending} label={submitLabel} />
        <Link href="/admin/events" className="text-sm font-semibold text-eventide hover:underline">Cancel</Link>
      </div>
      <FormStatus state={state} />
    </form>
  );
}
