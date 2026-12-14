/**
 * The Meta Pixel. It is off unless NEXT_PUBLIC_META_PIXEL_ID is set to the
 * pixel's numeric ID (a public value; changing it needs a redeploy).
 *
 * Safeguards, at the school's request: no names, emails, phone numbers or form
 * answers are ever passed to Meta. Events carry no customer information, and
 * the pixel's automatic configuration (which reads buttons and page details) is
 * switched off in code. Automatic advanced matching must also stay off in
 * Meta Events Manager, because the application form sits on our own page.
 *
 * Events:
 *   PageView          every page of the public site (not the admin)
 *   ViewContent       the application page, while applications are open
 *   Lead              an interest list form that was saved
 *   SubmitApplication the page Cognito sends applicants to after they submit
 */
const raw = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();

export const META_PIXEL_ID: string | null = raw && /^\d{6,20}$/.test(raw) ? raw : null;

export type PixelEvent = "ViewContent" | "Lead" | "SubmitApplication";

type Fbq = (...args: unknown[]) => void;
type PixelWindow = { fbq?: Fbq; __zenithPixelQueue?: unknown[][] | null };

/**
 * Send a standard event with no customer information. Does nothing when off.
 * On a page's first load the pixel's base code runs after the page's own code,
 * so an event sent before then waits in a queue that the base code sends on.
 */
export function trackPixelEvent(event: PixelEvent, params?: { content_name: string }) {
  if (!META_PIXEL_ID || typeof window === "undefined") return;
  const args: unknown[] = params ? ["track", event, params] : ["track", event];
  const w = window as unknown as PixelWindow;
  if (typeof w.fbq === "function") {
    w.fbq(...args);
  } else if (w.__zenithPixelQueue !== null) {
    (w.__zenithPixelQueue ??= []).push(args);
  }
}
