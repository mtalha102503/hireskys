"use client";

import { useEffect, useState } from "react";
import PixFutureAd from "./PixFutureAd";

// Responsive leaderboard (replaces the Moneytizer Megabanner 1:1):
// 728x90 on desktop, 320x50 on mobile. Only the matching size mounts, so
// only one tag loads per page view — PixFuture caps a page at 4 tags,
// max 2 of one size. Same "Sponsored" shell as before, same position.
export default function PixFutureLeaderboard({ slot = "ADSLOT1" }: { slot?: string }) {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <div className="w-full flex flex-col items-center justify-center my-6 py-2 bg-slate-50/50 dark:bg-[#111625] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 transition-all">
      <span className="text-[9px] uppercase font-black text-slate-300 dark:text-slate-600 mb-1 tracking-[0.2em]">
        Sponsored
      </span>
      {isDesktop === null ? (
        <div className="w-full min-h-[50px] md:min-h-[90px]" />
      ) : isDesktop ? (
        <PixFutureAd size="728x90" slot={slot} />
      ) : (
        <PixFutureAd size="320x50" slot={slot} />
      )}
    </div>
  );
}
