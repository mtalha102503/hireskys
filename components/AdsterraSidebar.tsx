"use client";
import { useEffect, useRef } from "react";
import { loadAdsterraAd } from "./adsterra-loader";

// Adsterra 300x250 rectangle in the job-page sidebar. Replaces the old
// Moneytizer Half Page slot (same sidebar position, sticky top-24).
export default function AdsterraSidebar() {
  const adRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadAdsterraAd(adRef.current, "f7d5ee4666e96ebb0a92fe35b326cced", 300, 250);
  }, []);

  return (
    <div className="w-full flex flex-col items-center justify-center mt-6 p-4 bg-slate-50 dark:bg-[#111625] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 transition-all sticky top-24">
      <span className="text-[10px] uppercase font-black text-slate-300 dark:text-slate-600 mb-2 tracking-[0.2em]">
        Sponsored
      </span>
      <div
        ref={adRef}
        className="w-[300px] min-h-[250px] flex items-center justify-center bg-slate-100/50 dark:bg-slate-800/20 rounded-xl overflow-hidden"
      ></div>
    </div>
  );
}
