"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import {
  COGNITO_EMBED_SRC,
  COGNITO_FORM_ID,
  COGNITO_FORM_KEY,
  COGNITO_SCRIPT_SRC,
  COGNITO_SEAMLESS_SRC,
} from "@/lib/enrollment";

/** How long to wait for the seamless form before showing the framed one. */
const FALLBACK_AFTER_MS = 10000;

/**
 * The Cognito application, using Cognito's seamless embed code:
 *
 *   <script src="https://www.cognitoforms.com/f/seamless.js"
 *     data-key="cPPrzcXztUe5Mni8nyJFTQ" data-form="58"></script>
 *
 * That script draws the form where the script tag sits. A script tag written
 * into the page by React does not run after a client-side navigation, so the
 * tag is created here, inside the container, once the page is on screen.
 *
 * If no form appears in the container within ten seconds (Cognito is slow or
 * blocked, or the script behaves differently than expected), the framed embed
 * is shown instead, so a family always gets a working form.
 */
export function CognitoForm({ title }: { title: string }) {
  // React never renders children into this element; Cognito owns its contents.
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || fallback) return;
    const hasForm = () => Array.from(el.children).some((c) => c.tagName !== "SCRIPT");

    const observer = new MutationObserver(() => {
      if (hasForm()) setDrawn(true);
    });
    observer.observe(el, { childList: true });

    const script = document.createElement("script");
    script.src = COGNITO_SEAMLESS_SRC;
    script.dataset.key = COGNITO_FORM_KEY;
    script.dataset.form = COGNITO_FORM_ID;
    el.appendChild(script);

    const timer = window.setTimeout(() => {
      if (!hasForm()) setFallback(true);
    }, FALLBACK_AFTER_MS);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      el.replaceChildren();
    };
  }, [fallback]);

  if (fallback) {
    return (
      <>
        <iframe
          src={COGNITO_EMBED_SRC}
          title={title}
          allow="payment"
          style={{ border: 0, width: "100%" }}
          height={2236}
        />
        {/* Cognito's own script, which resizes the frame to fit the form. */}
        <Script src={COGNITO_SCRIPT_SRC} strategy="afterInteractive" />
      </>
    );
  }

  return (
    <section aria-label={title} className="p-4 md:p-6">
      {!drawn && <p className="py-16 text-center text-midnight-75">Loading the application…</p>}
      <div ref={ref} />
    </section>
  );
}
