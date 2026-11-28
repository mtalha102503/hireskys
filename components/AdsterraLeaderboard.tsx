"use client";
import { useEffect, useRef } from "react";
import { loadAdsterraAd } from "./adsterra-loader";

// Adsterra 728x90 leaderboard. Replaces the old Moneytizer Megabanner slot
// (homepage, job pages, company pages).
export default function AdsterraLeaderboard() {
  const adRef = useRef<HTMLDivElement>(null);

  // INSTANT LOAD: no lazy gate — load on mount so the ad request starts
  // immediately with the page.
  useEffect(() => {
    loadAdsterraAd(adRef.current, "8c981f99e2fdcb758347a9099c888033", 728, 90);
  }, []);

  return (
    <div className="w-full flex flex-col items-center justify-center my-6 py-2 bg-slate-50/50 dark:bg-[#111625] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 transition-all">
      <span className="text-[9px] uppercase font-black text-slate-300 dark:text-slate-600 mb-1 tracking-[0.2em]">
        Sponsored
      </span>
      {/* CLS FIX: Responsive minimum heights for the leaderboard */}
      <div
        ref={adRef}
        className="min-h-[50px] md:min-h-[90px] w-full flex items-center justify-center overflow-hidden"
      ></div>
    </div>
  );
}
