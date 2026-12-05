import type { Metadata, Viewport } from "next";
import "./globals.css";
import Script from 'next/script';
import ConditionalChat from '@/components/ConditionalChat';
import { ThemeProvider } from "@/components/theme-provider";
import Footer from "@/components/Footer";
import AtsFooter from "@/components/AtsFooter";
import NextTopLoader from 'nextjs-toploader';
import GoogleOneTap from "@/components/GoogleOneTap";
import { GoogleAnalytics } from '@next/third-parties/google';
import PlatformFeedback from '@/components/PlatformFeedback';
import HilltopVideoSlider from '@/components/HilltopVideoSlider';

// 🎨 VIEWPORT SETTINGS — single light themeColor: the site no longer follows
// the OS color scheme (see ThemeProvider below), so one value is enough.
export const viewport: Viewport = {
  themeColor: "#f8fafc",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

// 🚀 GLOBAL SEO SETTINGS
export const metadata: Metadata = {
  metadataBase: new URL('https://www.hireskys.com'),

  alternates: {
    canonical: './', 
    languages: {
      'en-US': '/en-US',
    },
  },
  
  title: {
    default: "HireSkys | #1 Remote Jobs Marketplace",
    template: "%s | HireSkys", 
  },

  description: "Find verified high-paying remote jobs in Development, Design, AI, and Marketing. 100% Remote, No office politics.",
  
  category: "Employment",
  manifest: "/manifest.json",
  
  keywords: [
    "Remote Jobs", "Freelance Work", "Work from Home", 
    "Developer Jobs", "HireSkys", "Contract Jobs", 
    "Digital Nomad", "Worldwide Remote"
  ],

  authors: [{ name: "HireSkys Team", url: "https://www.hireskys.com" }],
  creator: "HireSkys Inc.",
  publisher: "HireSkys Inc.",

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.hireskys.com",
    siteName: "HireSkys - Elite Remote Jobs",
    title: "HireSkys | The #1 Remote Jobs Marketplace",
    description: "Stop scrolling, start working. Find verified 100% remote jobs.",
    images: [
      {
        url: "/og-main.png",
        width: 1200,
        height: 630,
        alt: "HireSkys Platform Preview",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "HireSkys - Remote Jobs Only",
    description: "The elite job radar for remote talent.",
    images: ["/og-main.png"],
    creator: "@HireSkys",
    site: "@HireSkys",
  },

  robots: {
    index: true,
    follow: true,
    nocache: true,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png", 
  },
  
  appleWebApp: {
    capable: true,
    title: "HireSkys",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "HireSkys",
    "url": "https://www.hireskys.com",
    "logo": "https://www.hireskys.com/logo1.png",
    "sameAs": [
      "https://twitter.com/hireskys",
      "https://www.linkedin.com/in/muhammad-talha-9a35a53a8",
      "https://instagram.com/hireskys"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "email": "contact@hireskys.com",
      "contactType": "customer support",
      "areaServed": "Worldwide"
    }
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* 🎯 ATS SUBDOMAIN: paint se pehle hi pehchan laga do taake
            ats.hireskys.com par foran ATS wali chrome (navbar/footer) dikhe,
            asal site par is ka koi asar nahi */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(window.location.hostname==='ats.hireskys.com'){document.documentElement.classList.add('ats-host')}`,
          }}
        />
        {/* ⚡ AD SPEED: HilltopAds server se pehle hi connection tayyar rakho,
            taake ad scripts bina DNS/connection delay ke foran load hon */}
        {/* Jost font via Google Fonts <link> (next/font hata diya — bundle slim) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
        <link rel="preconnect" href="https://quarrelsomebitter.com" />
        <link rel="dns-prefetch" href="https://quarrelsomebitter.com" />
        {/* EZOIC: privacy (CMP) scripts + header tag - Ezoic docs order:
            privacy scripts in <head>, header code before </head>. Moneytizer
            removed 5 Dec 2026 — HilltopAds is the live ad setup. */}
        <script data-cfasync="false" src="https://cmp.gatekeeperconsent.com/min.js" />
        <script data-cfasync="false" src="https://the.gatekeeperconsent.com/cmp.min.js" />
        <script async src="//www.ezojs.com/ezoic/sa.min.js" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.ezstandalone = window.ezstandalone || {}; ezstandalone.cmd = ezstandalone.cmd || [];`,
          }}
        />
        <script src="//ezoicanalytics.com/analytics.js" />
        {/* HILLTOPADS: site-ownership verification meta tag (publisher dashboard) */}
        <meta name="865bb3c9488bfb3be71f8e6024e971c35397cec4" content="865bb3c9488bfb3be71f8e6024e971c35397cec4" />
        {/* HILLTOPADS: referrer policy for ad statistics (publisher dashboard suggestion) */}
        <meta name="referrer" content="no-referrer-when-downgrade" />
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "ywlhzodxza");
          `}
        </Script>
      </head>
      <body className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <NextTopLoader 
          color="#6366f1"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          showSpinner={false}
          shadow="0 0 10px #6366f1,0 0 5px #6366f1"
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          disableTransitionOnChange
        >
          <div className="flex flex-col min-h-screen pb-[100px] relative">
            <main className="flex-grow">
              {children}
            </main>
            <div className="chrome-main">
              <Footer />
            </div>
            <div className="chrome-ats">
              <AtsFooter />
            </div>
          </div>
          {/* 🍪 MINIMAL COOKIE NOTICE — one line, no component, no extra JS
              bundle. Replaces ConsentBanner (same 'site_consent' localStorage
              key, so past decisions are honoured). Sits above the page bottom
              (the Moneytizer sticky-footer ad was removed 5 Dec 2026;
              HilltopAds in-page push is used instead).
              NOTE: this is a disclosure, not enforcement — GA/Clarity/HilltopAds
              still load unconditionally in this layout; wiring real consent
              gating (GA consent mode) is a separate follow-up. */}
          <div id="cookie-notice" className="fixed inset-x-0 bottom-[100px] z-50 hidden px-3 pb-2">
            <p className="mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-slate-200 bg-white/95 px-4 py-2 text-center text-xs text-slate-600 shadow-lg backdrop-blur">
              We use cookies for analytics &amp; ads.
              <a href="/cookie-policy" className="font-semibold text-indigo-600 hover:underline">Cookie Policy</a>
              <button type="button" data-consent="accepted" className="rounded-full bg-indigo-600 px-3 py-1 font-bold text-white">Accept</button>
              <button type="button" data-consent="rejected" className="rounded-full bg-slate-100 px-3 py-1 font-bold text-slate-600">Reject</button>
            </p>
          </div>
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{var n=document.getElementById('cookie-notice');if(!n)return;if(localStorage.getItem('site_consent')){n.remove();return;}n.classList.remove('hidden');n.addEventListener('click',function(e){var b=e.target.closest('[data-consent]');if(!b)return;try{localStorage.setItem('site_consent',b.getAttribute('data-consent'));}catch(_){}n.remove();});}catch(_){}})();`,
            }}
          />
          <ConditionalChat />
          {/* HILLTOPADS: In-Page Push zone #7695229 (site-wide, APPROVED). Ezoic untouched; Moneytizer removed. */}
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(clfnr){var d=document,s=d.createElement('script'),l=d.currentScript||d.scripts[d.scripts.length-1];s.settings=clfnr||{};s.src="//quarrelsomebitter.com/bUXmV.sddaGvlf0yYkW/ce/NeXmB9SuWZxUZlSkSP/TAcf2eOzTzULyoMJjqk/tUNVz_YJ5oN/T/I/zyMEwx";s.async=true;s.referrerPolicy='no-referrer-when-downgrade';l.parentNode.insertBefore(s,l);})({})`,
            }}
          />
          {/* HILLTOPADS: Video Slider (MultiTag Video Slider, site-wide). Renders its own floating player. */}
          <HilltopVideoSlider />
          <div className="chrome-main">
            <PlatformFeedback />
          </div>
        </ThemeProvider>
        <GoogleOneTap />
        <GoogleAnalytics gaId="G-PZ6099S6LJ" />
      </body>
    </html>
  );
}
