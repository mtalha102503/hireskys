'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { usePathname } from 'next/navigation';

// RevBid ad units — hireskys.com, website ID 20838 (dashboard: revbid.net/website/20838).
// The Site Script in app/layout.tsx fills these <div> placeholders; the divs do
// nothing without it. IDs and data-placement-id must match the dashboard exactly.
// Units created 2026-11-30 (Leaderboard/MPU/Skyscraper/Mobile banner); the 300x600
// half-page unit (revbid-big-skyscraper-5146) already existed in the account.
// Replaces the Adsterra components removed the same day (2026-11-30).
//
// Empty-slot collapse (same pattern as FedTalentUSA): RevBid sizes each placement
// to its largest servable size and paints it grey while the auction runs. Every
// slot hides itself if no creative renders within COLLAPSE_AFTER_MS: a real
// creative is an iframe/image/video with size; the loader box has none of those.
// A filled slot is never hidden.
//
// NOTE: RevBidMpu is used by two slots that never mount on the same page —
// RevBidInFeed (homepage) and RevBidSidebar (job pages) share placement
// revbid-square-16896. No page renders the same placement twice.

const COLLAPSE_AFTER_MS = 10000;

function RevBidSlot({
  placementId,
  className,
  style,
  children,
}: {
  placementId: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const slot = wrapRef.current?.querySelector(`#${CSS.escape(placementId)}`);
    if (!slot) return;

    const isFilled = () => {
      const creative = slot.querySelector('iframe, img, video');
      if (!creative) return false;
      const rect = (creative as HTMLElement).getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    if (isFilled()) return;
    const timer = setTimeout(() => {
      if (!isFilled()) setCollapsed(true);
    }, COLLAPSE_AFTER_MS);
    const observer = new MutationObserver(() => {
      if (isFilled()) {
        clearTimeout(timer);
        observer.disconnect();
      }
    });
    observer.observe(slot, { childList: true, subtree: true, attributes: true });
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [placementId]);

  if (collapsed) return null;
  return (
    <div ref={wrapRef} className={className} style={style}>
      {children}
    </div>
  );
}

function AdShell({
  placementId,
  className = 'flex w-full justify-center overflow-hidden',
  style,
  children,
}: {
  placementId: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <RevBidSlot placementId={placementId} className={className} style={style}>
      {children}
    </RevBidSlot>
  );
}

export function RevBidLeaderboard() {
  return (
    <AdShell placementId="revbid-leaderboard-12986">
      <div className="w-full flex flex-col items-center justify-center my-6 py-2 bg-slate-50/50 dark:bg-[#111625] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 transition-all">
        <span className="text-[9px] uppercase font-black text-slate-300 dark:text-slate-600 mb-1 tracking-[0.2em]">
          Sponsored
        </span>
        <div
          data-placement-id="revbid-leaderboard"
          id="revbid-leaderboard-12986"
          style={{ minWidth: 468, minHeight: 60, textAlign: 'center' }}
          className="min-h-[50px] md:min-h-[90px] w-full flex items-center justify-center overflow-hidden"
        />
      </div>
    </AdShell>
  );
}

export function RevBidInFeed() {
  return (
    <AdShell placementId="revbid-square-16896">
      <div className="w-full flex flex-col items-center justify-center my-6 md:my-8 py-5 bg-slate-50/50 dark:bg-[#151b2b] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 transition-all hover:bg-white dark:hover:bg-[#111625] hover:shadow-xl hover:shadow-indigo-500/5">
        <span className="text-[10px] uppercase font-black text-slate-400 dark:text-slate-500 mb-3 tracking-[0.2em]">
          Sponsored
        </span>
        <div
          data-placement-id="revbid-square"
          id="revbid-square-16896"
          style={{ minWidth: 300, minHeight: 250, textAlign: 'center' }}
          className="w-full flex items-center justify-center overflow-hidden min-h-[250px] bg-slate-100 dark:bg-slate-900/50 rounded-lg"
        />
      </div>
    </AdShell>
  );
}

export function RevBidSidebar() {
  return (
    <AdShell placementId="revbid-square-16896">
      <div className="w-full flex flex-col items-center justify-center mt-6 p-4 bg-slate-50 dark:bg-[#111625] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 transition-all sticky top-24">
        <span className="text-[10px] uppercase font-black text-slate-300 dark:text-slate-600 mb-2 tracking-[0.2em]">
          Sponsored
        </span>
        <div
          data-placement-id="revbid-square"
          id="revbid-square-16896"
          style={{ minWidth: 300, minHeight: 250, textAlign: 'center' }}
          className="w-[300px] min-h-[250px] flex items-center justify-center bg-slate-100/50 dark:bg-slate-800/20 rounded-xl overflow-hidden"
        />
      </div>
    </AdShell>
  );
}

export function RevBidHalfPage() {
  return (
    <AdShell placementId="revbid-big-skyscraper-5146">
      <div className="w-full flex flex-col items-center justify-center mt-6 p-4 bg-slate-50 dark:bg-[#111625] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 transition-all sticky top-24">
        <span className="text-[10px] uppercase font-black text-slate-300 dark:text-slate-600 mb-2 tracking-[0.2em]">
          Sponsored
        </span>
        <div
          data-placement-id="revbid-big-skyscraper"
          id="revbid-big-skyscraper-5146"
          style={{ minWidth: 120, minHeight: 600, textAlign: 'center' }}
          className="w-[300px] min-h-[600px] flex items-center justify-center bg-slate-100/50 dark:bg-slate-800/20 rounded-xl overflow-hidden"
        />
      </div>
    </AdShell>
  );
}

export function RevBidStickyFooter() {
  const [isVisible, setIsVisible] = useState(true);
  const pathname = usePathname();
  const isJobPage = pathname?.includes('/jobs/');

  if (!isVisible) return null;

  // Job page par mobile ka bottom offset JobClient.tsx se live measure hokar
  // --job-bar-h CSS variable se aata hai (sticky mobile apply footer ki height).
  // Desktop ya non-job pages par bottom-0 hi rahega.
  const style = isJobPage
    ? ({ bottom: 'var(--job-bar-h, 0px)' } as React.CSSProperties)
    : undefined;

  return (
    <AdShell
      placementId="revbid-mobile-3915"
      className={`fixed left-0 w-full z-[200] flex justify-center bg-transparent pointer-events-none transition-all duration-300 ${
        isJobPage ? 'md:bottom-0' : 'bottom-0'
      }`}
      style={style}
    >
      <div className="pointer-events-auto relative min-h-[100px] w-full max-w-[728px] bg-white dark:bg-[#0B0F19] border-t border-slate-200 dark:border-slate-800 shadow-[0_-10px_30px_rgba(0,0,0,0.15)] flex justify-center items-center">
        <button
          onClick={() => setIsVisible(false)}
          className="absolute -top-10 right-2 md:-top-5 md:-right-5 bg-slate-900 text-white dark:bg-slate-200 dark:text-slate-900 p-1.5 rounded-full shadow-lg hover:scale-110 transition-transform active:scale-95 flex items-center justify-center border-2 border-white dark:border-[#0B0F19]"
          aria-label="Close Ad"
        >
          <X size={16} strokeWidth={3} />
        </button>
        <div
          data-placement-id="revbid-mobile"
          id="revbid-mobile-3915"
          style={{ minWidth: 300, minHeight: 100, textAlign: 'center' }}
          className="w-full h-full flex items-center justify-center"
        />
      </div>
    </AdShell>
  );
}

export function RevBidSkyrail() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const check = () => setEnabled(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (!enabled) return null;

  return (
    <AdShell
      placementId="revbid-skyscraper-3364"
      className="hidden lg:block fixed right-0 top-[90px] z-[9999]"
    >
      <div
        data-placement-id="revbid-skyscraper"
        id="revbid-skyscraper-3364"
        style={{ minWidth: 120, minHeight: 600, textAlign: 'center' }}
      />
    </AdShell>
  );
}
