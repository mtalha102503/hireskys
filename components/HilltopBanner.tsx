"use client";

// HILLTOPADS: Banner 300x250, zone #7695197 (APPROVED, Mainstream).
// Loader copied exactly from the HilltopAds publisher panel (5 Dec 2026).
// The loader inserts the ad where this script sits — call sites provide
// their own "Advertisement" label / container.
export default function HilltopBanner() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(function(clfnr){var d=document,s=d.createElement('script'),l=d.currentScript||d.scripts[d.scripts.length-1];s.settings=clfnr||{};s.src="//quarrelsomebitter.com/bsX.Vhsbd/G_1D0/YcW_cr/KeUmc9/uBZXUBlikPPIT/cb2yOaT/UwxRODTycEtONzzuYB5oNjTeIKwIMPQg";s.async=true;s.referrerPolicy='no-referrer-when-downgrade';l.parentNode.insertBefore(s,l);})({})`,
      }}
    />
  );
}
