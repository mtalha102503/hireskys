import Link from 'next/link';

// 🎯 ATS subdomain (ats.hireskys.com) ki apni halki navbar —
// koi job-board wala crowded menu nahi, sirf product ki cheezain.
export default function AtsNavbar() {
  return (
    <header className="w-full" style={{ borderBottom: '1px solid #dddddd', background: '#ffffff' }}>
      <div className="hs-wrap flex items-center justify-between gap-4 py-2">
        {/* Brand — text wordmark */}
        <Link href="/" className="shrink-0" style={{ textDecoration: 'none' }}>
          <span style={{ fontSize: '22px', fontWeight: 700, lineHeight: 1.2 }}>
            <span style={{ color: '#0000cc' }}>Hire</span><span style={{ color: '#008000' }}>Skys</span>
          </span>{' '}
          <span style={{ fontSize: '15px', fontWeight: 700, color: '#000000' }}>ATS</span>
        </Link>

        {/* Product links */}
        <nav className="hidden items-center gap-4 md:flex" style={{ fontSize: '15px' }}>
          <Link href="/#pricing" className="hs-link">Pricing</Link>
          <Link href="/post-job" className="hs-link">Post a Job</Link>
          <a href="https://www.hireskys.com" className="hs-link">Job Board ↗</a>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4" style={{ fontSize: '15px' }}>
          <Link href="/ats-login" className="hs-link">Log in</Link>
          <Link href="/post-job" className="hs-btn-orange" style={{ padding: '5px 14px', fontSize: '15px' }}>
            Start Hiring — Free
          </Link>
        </div>
      </div>
    </header>
  );
}
