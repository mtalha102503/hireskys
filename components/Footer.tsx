"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// 🟢 NEW: Category Data Array mapped directly to your correct slugs
const jobCategories = [
  { name: "Development", path: "development" },
  { name: "Mobile App", path: "mobile-app" },
  { name: "AI & Machine Learning", path: "ai-machine-learning" },
  { name: "Design & Creative", path: "design-creative" },
  { name: "Video & Animation", path: "video-animation" },
  { name: "Audio & Voice", path: "audio-voice" },
  { name: "Writing & Translation", path: "writing-translation" },
  { name: "Marketing & Sales", path: "marketing-sales" },
  { name: "Admin & Support", path: "admin-support" },
  { name: "Customer Service", path: "customer-service" },
  { name: "Finance & Accounting", path: "finance-accounting" },
  { name: "Legal & HR", path: "legal-hr" },
  { name: "Education & Coaching", path: "education-coaching" },
  { name: "Data Science & Analytics", path: "data-science-analytics" },
  { name: "Engineering & Architecture", path: "engineering-architecture" }
];
// Upar data array bana lo
const trendingSearches = [
  { name: "Remote Finance Jobs", path: "/remote-jobs/all/finance" },
  { name: "Global AI Remote Jobs", path: "/remote-jobs/all/global-work-ai" },
  { name: "Remote Data Entry Jobs", path: "/remote-jobs/all/data-entry" },
  { name: "Remote HR Jobs", path: "/remote-jobs/all/hr" },
  { name: "Remote Customer Support Jobs", path: "/remote-jobs/all/customer-support" },
  { name: "Remote Software Engineer Jobs", path: "/remote-jobs/all/software-engineer" },
  { name: "Remote Translation Jobs", path: "/remote-jobs/all/translation" }
];
// Location Data Array for cleaner code
const remoteLocations = [
  { name: "United States", path: "/united-states/all" },
  { name: "United Kingdom", path: "/united-kingdom/all" },
  { name: "Canada", path: "/canada/all" },
  { name: "Singapore", path: "/singapore/all" },
  { name: "Germany", path: "/germany/all" },
  { name: "Spain", path: "/spain/all" },
  { name: "Portugal", path: "/portugal/all" },
  { name: "Poland", path: "/poland/all" },
  { name: "India", path: "/india/all" },
  { name: "Pakistan", path: "/pakistan/all" },
  { name: "Philippines", path: "/philippines/all" },
  { name: "Brazil", path: "/brazil/all" },
  { name: "Ukraine", path: "/ukraine/all" },
  { name: "South Africa", path: "/south-africa/all" },
  { name: "Argentina", path: "/argentina/all" },
  { name: "Mexico", path: "/mexico/all" }
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const pathname = usePathname();

  // Hide footer logic
  if (
    pathname?.startsWith('/embed') ||
    pathname?.startsWith('/p/') ||
    pathname?.startsWith('/community')||
    pathname?.startsWith('/employer')||
    pathname?.startsWith('/redirect')||
    pathname?.startsWith('/auth')||
    pathname?.startsWith('/complete-profile')||
    pathname?.startsWith('/login')
  ) {
    return null;
  }

  return (
    <footer className="w-full" style={{ borderTop: '1px solid #dddddd', background: '#ffffff', fontSize: '14px' }}>
      <div className="hs-wrap py-8">

        {/* MAIN COLUMNS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* BRANDING */}
          <div>
            <Link href="/" style={{ textDecoration: 'none' }}>
              <span style={{ fontSize: '20px', fontWeight: 700 }}>
                <span style={{ color: '#0000cc' }}>Hire</span><span style={{ color: '#008000' }}>Skys</span>
              </span>
            </Link>
            <p className="mt-2">
              Your gateway to elite remote work. We connect top talent with verified work-from-anywhere opportunities and freelance contracts.
            </p>
            <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
              <a href="https://x.com/hireskys" aria-label="HireSkys on X" target="_blank" rel="noopener noreferrer" className="hs-link">X</a>
              <a href="https://www.instagram.com/hireskys/" aria-label="HireSkys on Instagram" target="_blank" rel="noopener noreferrer" className="hs-link">Instagram</a>
              <a href="https://www.threads.net/@hireskys" aria-label="HireSkys on Threads" target="_blank" rel="noopener noreferrer" className="hs-link">Threads</a>
              <a href="https://discord.gg/BmfgGfX5" aria-label="HireSkys Discord" target="_blank" rel="noopener noreferrer" className="hs-link">Discord</a>
              <a href="https://t.me/hireskys_jobs" aria-label="HireSkys Telegram" target="_blank" rel="noopener noreferrer" className="hs-link">Telegram</a>
              <a href="mailto:contact@hireskys.com" aria-label="Email HireSkys" className="hs-link">contact@hireskys.com</a>
            </p>
          </div>

          {/* FOR TALENT + FOR EMPLOYERS */}
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="font-bold mb-2">For Talent</h3>
              <ul className="space-y-1">
                <li><Link href="/" className="hs-link">Browse Jobs</Link></li>
                <li><Link href="/how-it-works" className="hs-link">How It Works</Link></li>
                <li><Link href="/share-story" className="hs-link">Share Your Success</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-2">For Employers</h3>
              <ul className="space-y-1">
                <li><Link href="/post-job" className="hs-link">Post a Job</Link></li>
                <li><Link href="/add-company" className="hs-link">Add Company</Link></li>
                <li><Link href="https://ats.hireskys.com" className="hs-link">Free ATS</Link></li>
              </ul>
            </div>
          </div>

          {/* RESOURCES */}
          <div>
            <h3 className="font-bold mb-2">Resources</h3>
            <ul className="space-y-1">
              <li><Link href="/success-stories" className="hs-link">Success Stories</Link></li>
              <li><Link href="/blog" className="hs-link">Blog</Link></li>
              <li><Link href="/career-advice" className="hs-link">Career Advice</Link></li>
              <li><Link href="/salary-guide" className="hs-link">Salary Guide</Link></li>
              <li><Link href="/skill-demand-checker" className="hs-link">Skill Demand Checker</Link></li>
              <li><Link href="/support" className="hs-link">Help &amp; Support</Link></li>
              <li><Link href="/faq" className="hs-link">Faqs</Link></li>
              <li><a href="https://visatalentusa.com" target="_blank" rel="noopener noreferrer" className="hs-link">H-1B Sponsor Database</a></li>
              <li><a href="https://fedtalentusa.com" target="_blank" rel="noopener noreferrer" className="hs-link">Federal Contractor Database</a></li>
            </ul>
          </div>

          {/* LEGAL */}
          <div>
            <h3 className="font-bold mb-2">Legal</h3>
            <ul className="space-y-1">
              <li><Link href="/privacy" className="hs-link">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hs-link">Terms of Service</Link></li>
              <li><Link href="/cookie-policy" className="hs-link">Cookie Policy</Link></li>
              <li><Link href="/about" className="hs-link">About Us</Link></li>
              <li><Link href="/contact" className="hs-link">Contact Us</Link></li>
              <li><Link href="/refund-policy" className="hs-link">Refund and Cancellation</Link></li>
              <li><Link href="/sitemap.xml" className="hs-link">Sitemap</Link></li>
            </ul>
          </div>
        </div>

        <hr className="hs-rule my-8" />

        {/* TRENDING SEARCHES */}
        <div>
          <h4 className="font-bold mb-3">Trending Remote Searches</h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-y-2 gap-x-6">
            {trendingSearches.map((search) => (
              <li key={search.path}>
                <Link href={search.path} prefetch={false} className="hs-link">
                  {search.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* SEO DIRECTORY */}
        <div className="mt-8 pt-8" style={{ borderTop: '1px solid #dddddd' }}>
          <div>
            <h4 className="font-bold mb-3">Browse Remote Jobs By Category</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-y-2 gap-x-6">
              {jobCategories.map((cat) => (
                <li key={cat.path}>
                  <Link href={`/category/${cat.path}`} prefetch={false} className="hs-link">
                    Remote {cat.name} jobs
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <hr className="hs-rule my-8" />

          <div>
            <h4 className="font-bold mb-3">Browse Remote Jobs By Country</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-y-2 gap-x-6">
              {remoteLocations.map((loc) => (
                <li key={loc.path}>
                  <Link href={`/remote-jobs/${loc.path}`} prefetch={false} className="hs-link">
                    Remote jobs in {loc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="mt-8 pt-4 flex flex-col md:flex-row justify-between gap-2" style={{ borderTop: '1px solid #dddddd' }}>
          <p className="hs-meta">&copy; {currentYear} HireSkys Inc. All rights reserved.</p>
          <p className="hs-meta">Built with ♥ for the Elite.</p>
        </div>

      </div>
    </footer>
  );
}
