import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createSlug } from '@/lib/utils';
import Navbar from '@/components/Navbar';
import { getCompanyBySlug } from '@/lib/typesenseCompanies'; 
import { typesenseSearchClient } from '@/lib/typesenseClient';
import Image from 'next/image'; // ✅ SEO: Performance ke liye zaroori
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
// ✅ ISKO BAQI IMPORTS KE SATH UPAR LAGA DO
import PixFutureLeaderboard from '@/components/PixFutureLeaderboard';
// Salary parsing/formatting — annual-only rules live in lib/salary.ts
import { toAnnualRange, formatAnnualSalary } from '@/lib/salary';
// 👇 FIX: Faster Page Load (Server Response Time improve karega)
export const revalidate = 3600; 

type Props = {
  params: Promise<{ company_name: string }>;
  searchParams: Promise<{ tab?: string }>;
}

// --- 1. SEO METADATA (🔥 UPGRADED 8x) ---
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams; // ✅ searchParams ko await karo
  const urlSlug = decodeURIComponent(resolvedParams.company_name);
  
  // ✅ Check karo ke kya URL mein koi parameter hai?
  const hasQueryParams = !!resolvedSearchParams?.tab;

  const manualCompany = await getCompanyBySlug(urlSlug);

  if (!manualCompany) {
    return { 
      title: 'Company Not Found | HireSkys',
      robots: { index: false, follow: false }
    };
  }

  const title = `${manualCompany.name} Remote Jobs & Careers | HireSkys`;
  const desc = manualCompany.description?.slice(0, 160) || `Apply for remote jobs at ${manualCompany.name}. Verified career opportunities and hiring details.`;
  const cleanUrl = `https://www.hireskys.com/companies/${urlSlug}`;

  return {
    title: title,
    description: desc,
    keywords: [`${manualCompany.name} jobs`, `${manualCompany.name} remote careers`, "remote work", "tech jobs", "HireSkys"],
    authors: [{ name: "HireSkys Team" }],
    robots: { 
      index: !hasQueryParams, 
      follow: true, // follow hamesha true rakho taake Google jobs ke links tak ja sake
      googleBot: {
        index: !hasQueryParams,
        follow: true,
      }
    },
    alternates: {
      // 🔥 CANONICAL HAMESHA CLEAN URL RAHEGA, chahe koi bhi tab ho
      canonical: cleanUrl,
    },
    openGraph: {
      title: title,
      description: desc,
      url: cleanUrl,
      siteName: 'HireSkys',
      images: [{
        url: manualCompany.logo_url || '/og-main.png',
        width: 1200,
        height: 630,
        alt: `${manualCompany.name} hiring banner`,
      }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: title,
      description: desc,
      images: [manualCompany.logo_url || '/og-main.png'],
    },
  };
}

// --- 2. MAIN PAGE ---
export default async function CompanyPage({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  
  const slug = decodeURIComponent(resolvedParams.company_name); 
  // Benefits tab removed (generic boilerplate) — unknown/removed tab values
  // fall back to overview so ?tab=benefits never renders a blank page.
  const requestedTab = resolvedSearchParams?.tab;
  const currentTab = requestedTab === 'jobs' || requestedTab === 'salaries' ? requestedTab : 'overview';

  // 🛑 STEP 1: Fetch Company Data (LOGIC UNTOUCHED)
  const manualData = await getCompanyBySlug(slug);

  if (!manualData) return notFound();

// ✅ STEP 2: Fetch Related Jobs (🔥 SUPER SMART MATCHING)
  // Asli company name dhoondo aur har special character (dot, space, dash, &) ko '%' bana do
  const jobsResult: any = await typesenseSearchClient
    .collections('jobs')
    .documents()
    .search({
      q: manualData.name,
      query_by: 'source',
      num_typos: 0,
      filter_by: 'approved:=true && active:=true',
      sort_by: 'date_posted_ts:desc',
      per_page: 250,
    });

  const jobList = (jobsResult.hits || []).map((h: any) => h.document);
// Data Clean-up
  const companyName = manualData.name;
  const companyLogo = manualData.logo_url || '/default-company-icon.png';
  const description = manualData.description || `We connect top-tier professionals with flexible opportunities.`;
  const website = manualData.website || "#";
  const location = manualData.location || "Remote";
  
  const industry = manualData.industry || "Technology";
  let itemListSchema = null;
  
  // Agar company ki jobs available hain, tabhi list schema banega
  if (jobList.length > 0) {
    itemListSchema = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `Active Remote Jobs at ${companyName}`,
      "description": `List of current open remote positions at ${companyName}.`,
      // .map() use karke automatically jobs ki list generate kar rahe hain
      "itemListElement": jobList.map((job: any, index: number) => ({
        "@type": "ListItem",
        "position": index + 1, // Position hamesha 1 se shuru hoti hai
        "name": job.title,
        "url": `https://www.hireskys.com/jobs/${createSlug(job.title, job.id)}`
      }))
    };
  }
// 💰 THE SMART SALARY ENGINE (annual-only — lib/salary.ts rules)
// Annualize ONLY when the unit is already annual. Hourly/daily/weekly/
// monthly/mixed/unknown-unit rates return null from toAnnualRange() and
// are EXCLUDED from the highest-salary and chart computations entirely —
// never multiplied into a fake annual figure (old bug: Alan's
// "25-30 €/hour + 500-750 €/day" became "$750k/yr").
  const rawJobsWithSalary = jobList.filter((job: any) => 
    job.salary_range && 
    !job.salary_range.toLowerCase().includes('not disclosed') && 
    !job.salary_range.toLowerCase().includes('not mentioned')
  );

  // 1. Sirf annual salaries rakho — baqi rates (hourly/daily/...) chart aur
  // highest-salary se bahar. parsedMin/parsedMax hamesha annual figures hain.
  const jobsWithSalary = rawJobsWithSalary.map((job: any) => {
    const annual = toAnnualRange(job.salary_range);
    if (!annual) return null;
    return { ...job, parsedMin: annual.min, parsedMax: annual.max, annualCurrency: annual.currency };
  }).filter((job: any) => job !== null);

  // 2. Graph ki scale banane ke liye Global Min/Max dhoondo (annual-only)
  let highestSalaryJob: any = null;
  let globalMax = 0;

  jobsWithSalary.forEach((j: any) => {
    if (!highestSalaryJob || j.parsedMax > highestSalaryJob.parsedMax) highestSalaryJob = j;
    if (j.parsedMax > globalMax) globalMax = j.parsedMax;
  });

  // Agar scale choti hai toh thori padding add kardo taake graph end tak na chipkay
  const chartMaxScale = globalMax * 1.1;

  const highestSalaryFormatted = highestSalaryJob
    ? formatAnnualSalary(highestSalaryJob.salary_range)
    : 'Competitive';

  // Axis symbol follows the currency of the highest annual job (no conversion
  // ever — a € figure stays €). Mixed-currency companies still plot raw
  // annual figures side by side; the axis can only carry one symbol.
  const AXIS_SYMBOLS: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', PHP: 'PHP ', unknown: '$' };
  const axisSymbol = highestSalaryJob ? (AXIS_SYMBOLS[highestSalaryJob.annualCurrency] ?? '$') : '$';
  // 🌟 NEW: COMPREHENSIVE SCHEMA (Google Knowledge Graph + Structure)
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": companyName,
    "url": website !== "#" ? website : `https://www.hireskys.com/companies/${slug}`,
    "logo": companyLogo,
    "description": description,
    "sameAs": [website !== "#" ? website : null].filter(Boolean),
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [{
      "@type": "Question",
      "name": `Is ${companyName} hiring remotely?`,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": `Yes, ${companyName} has ${jobList.length} active remote job openings on HireSkys.`
      }
    }]
  };

  // 🔥 ADDED: Breadcrumb Schema (Google ko rasta dikhane ke liye)
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [{
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://www.hireskys.com"
    },{
      "@type": "ListItem",
      "position": 2,
      "name": "Companies",
      "item": "https://www.hireskys.com/companies"
    },{
      "@type": "ListItem",
      "position": 3,
      "name": companyName,
      "item": `https://www.hireskys.com/companies/${slug}`
    }]
  };

  return (
    <div className="pb-20">

      {/* 🚀 THE CRITICAL SEO FIX: INJECTING SCHEMAS FOR GOOGLE */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {itemListSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      )}
      <Navbar />

      <div className="hs-wrap py-6">
        {/* Company Info Header */}
        <div className="flex items-start gap-4">
          <div className="relative w-20 h-20 flex-shrink-0">
            <Image src={companyLogo} alt={`${companyName} Logo`} fill className="object-contain" sizes="80px" />
          </div>
          <div className="flex-1">
            <h1 className="hs-h1">
              {companyName}
            </h1>
            <p className="text-sm mt-1">
              <span className="hs-company">{industry}</span>
              {' – '}
              <span className="hs-location">{location}</span>
            </p>
            {website !== "#" && (
              <p className="mt-3 hidden sm:block">
                <a href={website} target="_blank" rel="noopener noreferrer" className="hs-btn-green">
                  Visit Website
                </a>
              </p>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="?tab=overview" className={currentTab === 'overview' ? 'font-bold' : 'hs-link'}>
            Overview
          </Link>
          <Link href="?tab=jobs" className={currentTab === 'jobs' ? 'font-bold' : 'hs-link'}>
            Jobs ({jobList.length})
          </Link>
          <Link href="?tab=salaries" className={currentTab === 'salaries' ? 'font-bold' : 'hs-link'}>
            Salaries
          </Link>
        </p>
        <hr className="hs-rule mt-3" />

        <div className="mt-6">
          <PixFutureLeaderboard />
        </div>

        {/* TAB 1: OVERVIEW */}
        <div className={currentTab === 'overview' ? 'block' : 'hidden'}>
          <h2 className="text-lg font-bold mt-2 mb-3">About {companyName}</h2>
          <div
            className="job-content"
            dangerouslySetInnerHTML={{ __html: description }}
          />
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <span className="hs-meta block text-sm">Founded In</span>
              <span className="font-bold">
                {manualData.founded_year || "Not Disclosed"}
              </span>
            </div>
            <div>
              <span className="hs-meta block text-sm">Company Size</span>
              <span className="font-bold">
                {manualData.company_size ? `${manualData.company_size}` : "Growing Fast"}
              </span>
            </div>
            <div>
              <span className="hs-meta block text-sm">Industry</span>
              <span className="font-bold">{industry}</span>
            </div>
          </div>
        </div>

        {/* TAB 2: JOBS */}
        <div className={currentTab === 'jobs' ? 'block' : 'hidden'}>
          <h2 className="text-lg font-bold mt-2 mb-4">
            Open Positions <span className="hs-meta text-sm font-normal">({jobList.length} Roles)</span>
          </h2>

          {jobList.length > 0 ? jobList.map((job: any) => (
            <div key={job.id} className="mb-7">
              <h3>
                <Link href={`/jobs/${createSlug(job.title, job.id)}`} className="hs-job-title">
                  {job.title}
                </Link>
              </h3>
              <div className="text-sm mt-0.5">
                <span className="hs-company">{companyName}</span>
                {' – '}
                <span className="hs-location">{job.location || 'Remote'}</span>
              </div>
              <p className="text-sm mt-1">
                {job.salary_range && !job.salary_range.toLowerCase().includes('not disclosed') ? (
                  <span className="hs-salary">{job.salary_range}</span>
                ) : (
                  <span className="hs-meta">Salary Not Disclosed</span>
                )}
                {' • '}
                <Link href={`/jobs/${createSlug(job.title, job.id)}`} className="hs-link">
                  View Role
                </Link>
              </p>
            </div>
          )) : (
            <h3 className="font-bold">No active roles right now</h3>
          )}
        </div>

        {/* TAB 4: SALARIES */}
        <div className={currentTab === 'salaries' ? 'block' : 'hidden'}>
          <h2 className="text-lg font-bold mt-2 mb-2">
            Salary ranges at {companyName}
          </h2>
          <p className="mb-6">
            Estimated compensation ranges based on {jobsWithSalary.length} of {jobList.length} postings with disclosed annual salaries.
          </p>

          {jobsWithSalary.length > 0 ? (
            <>
              <p className="mb-2">
                <span className="hs-meta">Highest Compensation:</span>{' '}
                <strong className="text-2xl">{highestSalaryFormatted}</strong>
              </p>
              <p className="mb-8">
                <span className="hs-meta">Data Availability:</span>{' '}
                <strong className="text-2xl">{Math.round((rawJobsWithSalary.length / jobList.length) * 100)}%</strong>{' '}
                of open roles have disclosed salaries.
              </p>

              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h3 className="font-bold">
                  Salary ranges by position
                </h3>
                <span className="hs-meta text-sm">
                  <span className="inline-block w-2.5 h-2.5 bg-[#bcd3f2]"></span> Min{'  '}
                  <span className="inline-block w-2.5 h-2.5 bg-[#0000cc]"></span> Max
                </span>
              </div>
              <div>
                {jobsWithSalary.map((job: any) => {
                  const leftPercent = (job.parsedMin / chartMaxScale) * 100;
                  const widthPercent = Math.max(2, ((job.parsedMax - job.parsedMin) / chartMaxScale) * 100);

                  return (
                    <div key={job.id} className="mb-6">
                      <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                        <div className="w-full md:w-1/3 flex-shrink-0">
                          <Link href={`/jobs/${createSlug(job.title, job.id)}`} className="hs-link font-bold">
                            {job.title}
                          </Link>
                        </div>

                        <div className="flex-1 h-5 bg-[#eef4fb] border border-[#dddddd] relative w-full hidden md:block">
                          <div
                            className="absolute h-full bg-[#0000cc]"
                            style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                          ></div>
                        </div>

                        <div className="w-full md:w-1/4 flex-shrink-0 md:text-right">
                          <span className="hs-salary">
                            {job.salary_range}
                          </span>
                        </div>
                      </div>

                      <div className="w-full h-4 bg-[#eef4fb] border border-[#dddddd] relative block md:hidden mt-2">
                        <div
                          className="absolute h-full bg-[#0000cc]"
                          style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hs-meta mt-4 flex justify-between text-sm">
                <span>{axisSymbol}0</span>
                <span>{axisSymbol}{(globalMax / 1000).toFixed(0)}k+</span>
              </div>
            </>
          ) : (
            <div>
              <h3 className="font-bold mb-2">No salary data available</h3>
              <p>
                {rawJobsWithSalary.length > 0
                  ? `${companyName} lists salaries for its current open roles as hourly, daily or other non-annual rates, so no annual salary ranges can be shown here.`
                  : `${companyName} hasn't disclosed salaries for their current open roles. We'll update this section automatically as soon as data becomes available.`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Mobile CTA (Company Page) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 w-full bg-white border-t border-[#dddddd] p-3 z-[9999]">
        {website !== "#" ? (
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            className="hs-btn-green block w-full"
          >
            Visit Website
          </a>
        ) : (
          <Link href="?tab=jobs" className="hs-btn-green block w-full">
            View {jobList.length} Jobs
          </Link>
        )}
      </div>
    </div>
  );
}
