"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import PixFutureAd from "./PixFutureAd";

// Sticky footer ad (replaces the Moneytizer Sticky Footer 1:1):
// same shell, same close button, same job-page bottom offset — only the
// ad inside changes to PixFuture (728x90 desktop / 320x50 mobile).
// Slot ADSLOT2: the leaderboard on the same page already uses ADSLOT1.
export default function PixFutureStickyFooter() {
  const [isVisible, setIsVisible] = useState(true);
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  // 🚀 PATHNAME HOOK: Pata lagane ke liye ke user kis page par hai
  const pathname = usePathname();
  const isJobPage = pathname?.includes("/jobs/");

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (!isVisible) return null;

  // 🔥 DYNAMIC POSITIONING LOGIC
  // Job page par mobile ka bottom offset ab JobClient.tsx se live measure hokar
  // --job-bar-h CSS variable se aayega (hardcoded 80px nahi raha).
  // Desktop ya non-job pages par bottom-0 hi rahega.
  const style = isJobPage
    ? ({ bottom: "var(--job-bar-h, 0px)" } as CSSProperties)
    : undefined;

  return (
    <div
      style={style}
      className={`fixed left-0 w-full z-[200] flex justify-center bg-transparent pointer-events-none transition-all duration-300 ${
        isJobPage ? "md:bottom-0" : "bottom-0"
      }`}
    >
      <div className="pointer-events-auto relative min-h-[50px] md:min-h-[90px] w-full max-w-[728px] bg-white dark:bg-[#0B0F19] border-t border-slate-200 dark:border-slate-800 shadow-[0_-10px_30px_rgba(0,0,0,0.15)] flex justify-center items-center">

        {/* CUSTOM CLOSE BUTTON */}
        <button
          onClick={() => setIsVisible(false)}
          className="absolute -top-10 right-2 md:-top-5 md:-right-5 bg-slate-900 text-white dark:bg-slate-200 dark:text-slate-900 p-1.5 rounded-full shadow-lg hover:scale-110 transition-transform active:scale-95 flex items-center justify-center border-2 border-white dark:border-[#0B0F19]"
          aria-label="Close Ad"
        >
          <X size={16} strokeWidth={3} />
        </button>

        {/* AD CONTAINER */}
        {isDesktop === null ? (
          <div className="w-full min-h-[50px] md:min-h-[90px]" />
        ) : isDesktop ? (
          <PixFutureAd size="728x90" slot="ADSLOT2" />
        ) : (
          <PixFutureAd size="320x50" slot="ADSLOT2" />
        )}
      </div>
    </div>
  );
}
