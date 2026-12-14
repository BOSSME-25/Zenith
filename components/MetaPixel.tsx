"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { META_PIXEL_ID, trackPixelEvent, type PixelEvent } from "@/lib/pixel";

/**
 * Loads the Meta Pixel on the public site and counts a PageView on every page,
 * including moves between pages that do not reload the browser. Renders
 * nothing when NEXT_PUBLIC_META_PIXEL_ID is not set.
 */
export function MetaPixel() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (!META_PIXEL_ID) return;
    // The first PageView is sent by the base code below.
    if (first.current) {
      first.current = false;
      return;
    }
    const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
    if (typeof fbq === "function") fbq("track", "PageView");
  }, [pathname]);

  if (!META_PIXEL_ID) return null;

  // Meta's standard base code, with automatic configuration turned off so the
  // pixel does not read buttons, page details or form fields on its own.
  const base = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('set','autoConfig',false,'${META_PIXEL_ID}');
fbq('init','${META_PIXEL_ID}');
fbq('track','PageView');
(window.__zenithPixelQueue||[]).forEach(function(a){fbq.apply(null,a)});
window.__zenithPixelQueue=null;`;

  return <Script id="meta-pixel" strategy="afterInteractive">{base}</Script>;
}

/** Sends one pixel event when the page it sits on is shown. */
export function PixelEventOnView({
  event,
  contentName,
}: {
  event: PixelEvent;
  contentName?: string;
}) {
  useEffect(() => {
    // The base code may still be loading; fbq queues calls made before then.
    trackPixelEvent(event, contentName ? { content_name: contentName } : undefined);
  }, [event, contentName]);
  return null;
}
