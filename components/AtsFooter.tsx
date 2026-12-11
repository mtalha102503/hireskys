import Link from 'next/link';

// 🎯 ATS subdomain ki apni saaf footer — sirf product, company aur legal links.
// Job-board wala bara crowded footer yahan nahi chalega.
export default function AtsFooter() {
  return (
    <footer className="w-full" style={{ borderTop: '1px solid #dddddd', background: '#ffffff', fontSize: '14px' }}>
      <div className="hs-wrap py-8">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" style={{ textDecoration: 'none' }}>
              <span style={{ fontSize: '20px', fontWeight: 700 }}>
                <span style={{ color: '#0000cc' }}>Hire</span><span style={{ color: '#008000' }}>Skys</span>
              </span>{' '}
              <span style={{ fontWeight: 700, color: '#000000' }}>ATS</span>
            </Link>
            <p className="mt-2" style={{ maxWidth: '24rem' }}>
              Hiring software for remote-first teams. Post jobs, track every
              candidate on a visual pipeline, and hire — without the $299/mo
              subscription trap.
            </p>
            <a href="mailto:contact@hireskys.com" className="hs-link mt-3 inline-block">
              contact@hireskys.com
            </a>
          </div>

          {/* Product */}
          <div>
            <h3 className="font-bold mb-2">Product</h3>
            <ul className="space-y-1">
              <li><Link href="/#pricing" className="hs-link">Pricing</Link></li>
              <li><Link href="/post-job" className="hs-link">Post a Job</Link></li>
              <li><Link href="/ats-login" className="hs-link">Employer Login</Link></li>
              <li><a href="https://www.hireskys.com" className="hs-link">HireSkys Job Board ↗</a></li>
            </ul>
          </div>

          {/* Company / Legal */}
          <div>
            <h3 className="font-bold mb-2">Company</h3>
            <ul className="space-y-1">
              <li><a href="https://www.hireskys.com/about" className="hs-link">About HireSkys</a></li>
              <li><a href="https://www.hireskys.com/contact" className="hs-link">Contact</a></li>
              <li><a href="https://www.hireskys.com/privacy" className="hs-link">Privacy Policy</a></li>
              <li><a href="https://www.hireskys.com/terms" className="hs-link">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-4 flex flex-col justify-between gap-2 sm:flex-row" style={{ borderTop: '1px solid #dddddd' }}>
          <p className="hs-meta">© {new Date().getFullYear()} HireSkys ATS — a HireSkys product.</p>
          <a href="https://www.hireskys.com" className="hs-link">
            Looking for a job? Find remote jobs at hireskys.com →
          </a>
        </div>
      </div>
    </footer>
  );
}
