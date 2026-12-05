"use client";

// HILLTOPADS: Video Slider (MultiTag Video Slider, APPROVED, Mainstream).
// Loader copied exactly from the HilltopAds publisher panel (5 Dec 2026).
// The zone renders its own floating video player — the script tag alone
// is the install; no container or label is needed.
export default function HilltopVideoSlider() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(function(clfnr){var d=document,s=d.createElement('script'),l=d.currentScript||d.scripts[d.scripts.length-1];s.settings=clfnr||{};s.src="//quarrelsomebitter.com/b/X/VFs.d/G_lN0cYiWmcx/leOmA9FuDZFUilMkDPATEc_2HOOTQU/zZMNjkksttNAz/Yh5wNlTBMfzxMQwZ";s.async=true;s.referrerPolicy='no-referrer-when-downgrade';l.parentNode.insertBefore(s,l);})({})`,
      }}
    />
  );
}
