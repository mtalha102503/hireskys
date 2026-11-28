"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { loadAdsterraAd } from "./adsterra-loader";

// Adsterra 320x50 mobile banner as the sticky footer. Replaces the old
// Moneytizer Sticky Footer slot (same position, close button and job-page
// bottom offset behavior).
export default function AdsterraStickyFooter() {
  const adRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  // PATHNAME HOOK: Pata lagane ke liye ke user kis page par hai
  const pathname = usePathname();
  const isJobPage = pathname?.includes("/jobs/");

  // INSTANT LOAD: purana idle/1.5s delay gate khatam — ad page khulte hi
  // load hoga, koi intezaar nahi.
  useEffect(() => {
    if (!isVisible) return;
    loadAdsterraAd(adRef.current, "37caee50f54205ee68b8e26933f3ede7", 320, 50);
  }, [isVisible]);

  if (!isVisible) return null;

  // DYNAMIC POSITIONING LOGIC
  // Job page par mobile ka bottom offset ab JobClient.tsx se live measure hokar
  // --job-bar-h CSS variable se aayega (hardcoded 80px nahi raha).
  // Desktop ya non-job pages par bottom-0 hi rahega.
  const style =
    isJobPage
      ? ({ bottom: "var(--job-bar-h, 0px)" } as React.CSSProperties)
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
        <div ref={adRef} className="w-full h-full flex items-center justify-center"></div>
      </div>
    </div>
  );
}
