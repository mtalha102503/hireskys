"use client";
import { useEffect, useRef } from "react";
import { loadAdsterraAd } from "./adsterra-loader";

// Adsterra 300x250 in-feed rectangle. Replaces the old InFeedAd slot
// (homepage job feed).
export default function AdsterraInFeed() {
  const adRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadAdsterraAd(adRef.current, "f7d5ee4666e96ebb0a92fe35b326cced", 300, 250);
  }, []);

  return (
    <div className="w-full flex flex-col items-center justify-center my-6 md:my-8 py-5 bg-slate-50/50 dark:bg-[#151b2b] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 transition-all hover:bg-white dark:hover:bg-[#111625] hover:shadow-xl hover:shadow-indigo-500/5">
      <span className="text-[10px] uppercase font-black text-slate-400 dark:text-slate-500 mb-3 tracking-[0.2em]">
        Sponsored
      </span>

      {/* CLS FIX: Fixed height and width so the page does not jump */}
      <div
        ref={adRef}
        className="w-full flex items-center justify-center overflow-hidden min-h-[250px] bg-slate-100 dark:bg-slate-900/50 rounded-lg"
      ></div>
    </div>
  );
}
