"use client";

import { useEffect, useRef } from "react";

// PixFuture AuctionX — HireSkys Site ID 10950, Display unit 65574.
// The headerbid.js script renders into the div whose id matches slot_id,
// so the div id and the script's slot_id must be identical.
// Portal rule: for each additional tag of the same size on a page, use a
// unique slot (ADSLOT1, ADSLOT2, ...).
const ZONE_ID = 65574;
const SITE_ID = 10950;

export type PixFutureSize = "728x90" | "300x250" | "160x600" | "320x50";

// CLS-safe minimum heights, one per size, so the slot reserves its space
// before the ad fills it.
const MIN_HEIGHT: Record<PixFutureSize, string> = {
  "728x90": "min-h-[90px]",
  "300x250": "min-h-[250px]",
  "160x600": "min-h-[600px]",
  "320x50": "min-h-[50px]",
};

export default function PixFutureAd({
  size,
  slot = "ADSLOT1",
}: {
  size: PixFutureSize;
  slot?: string;
}) {
  const adRef = useRef<HTMLDivElement>(null);
  const slotId = `${ZONE_ID}x${size}x${SITE_ID}x_${slot}`;

  useEffect(() => {
    const el = adRef.current;
    if (!el) return;
    // Exact-case attribute from the issued tag; set via DOM, not JSX,
    // so React doesn't lowercase it.
    el.setAttribute("clickTrack", "%%CLICK_URL_ESC%%");
    // Guard: never double-inject into the same container (also protects
    // against React StrictMode double-effect invocation in dev).
    if (el.querySelector("script")) return;
    const s = document.createElement("script");
    s.async = true;
    s.type = "text/javascript";
    s.src = "https://served-by.pixfuture.com/www/delivery/headerbid.js";
    s.setAttribute("slot_id", slotId);
    el.appendChild(s);
  }, [slotId]);

  return (
    <div
      id={slotId}
      ref={adRef}
      className={`w-full flex items-center justify-center overflow-hidden ${MIN_HEIGHT[size]}`}
    />
  );
}
