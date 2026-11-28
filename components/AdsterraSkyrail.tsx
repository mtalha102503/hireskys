"use client";

import { useEffect, useRef } from "react";
import { loadAdsterraAd } from "./adsterra-loader";

/**
 * Adsterra 160x600 skyscraper, fixed to the right side on widescreen
 * (min-width 1024px). Replaces the old Moneytizer Double Skyrail slot.
 * The slot itself only loads on desktop viewports, so mobile pages never
 * fetch this ad.
 */
export default function AdsterraSkyrail() {
  const adRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = adRef.current;
    if (!el) return;
    const tryLoad = () => {
      if (window.innerWidth >= 1024) {
        loadAdsterraAd(el, "dabc649e722abaea1a097b00e3945a97", 160, 600);
        window.removeEventListener("resize", tryLoad);
      }
    };
    tryLoad();
    window.addEventListener("resize", tryLoad);
    return () => window.removeEventListener("resize", tryLoad);
  }, []);

  return (
    <div
      ref={adRef}
      className="hidden lg:block fixed right-0 top-[90px] z-[9999]"
    />
  );
}
