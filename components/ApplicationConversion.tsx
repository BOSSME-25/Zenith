"use client";

import { useEffect } from "react";
import { trackPixelEvent } from "@/lib/pixel";

/**
 * Counts a completed application for the ads, but only when the visitor really
 * arrived from the application. Cognito sends applicants here after they
 * submit, so the browser reports the page they came from as our application
 * page (the form is drawn on it) or Cognito itself (if the framed backup form
 * was showing). A visit typed in or opened from a bookmark or another site has
 * neither, and a reload or Back/Forward visit is not counted again.
 */
export function ApplicationConversion() {
  useEffect(() => {
    if (!cameFromApplication()) return;
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav && (nav.type === "reload" || nav.type === "back_forward")) return;
    trackPixelEvent("SubmitApplication");
  }, []);
  return null;
}

function cameFromApplication(): boolean {
  const ref = document.referrer;
  if (!ref) return false;
  try {
    const from = new URL(ref);
    if (from.origin === window.location.origin) {
      return from.pathname === "/apply" || from.pathname === "/apply/";
    }
    return from.hostname === "cognitoforms.com" || from.hostname.endsWith(".cognitoforms.com");
  } catch {
    return false;
  }
}
