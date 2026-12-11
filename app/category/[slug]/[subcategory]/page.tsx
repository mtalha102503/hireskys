import Link from 'next/link';
import { createSlug } from '@/lib/utils';
import { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import { CATEGORIES, findCategoryKeyBySlug } from '@/lib/categories';
import { typesenseSearchClient } from '@/lib/typesenseClient';

// 📝 Lamba single-paragraph intro text ko 2-3 chhote paragraphs mein todta hai, readability ke liye
const splitIntoParagraphs = (text: string): string[] => {
  if (!text) return [];
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunkSize = Math.ceil(sentences.length / 3); // roughly 3 paragraphs
  const paragraphs: string[] = [];
  for (let i = 0; i < sentences.length; i += chunkSize) {
    paragraphs.push(sentences.slice(i, i + chunkSize).join(' ').trim());
  }
  return paragraphs;
};
type Props = {
  params: Promise<{ slug: string; subcategory: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// 🌟 HELPER
const findRealTag = (categorySlug: string, subSlug: string) => {
  const mainKey = findCategoryKeyBySlug(categorySlug);
  if (!mainKey) return null;
  return CATEGORIES[mainKey].sub.find(sub => 
    sub.toLowerCase().replace(/[^a-z0-9]+/g, '-') === subSlug
  );
};

const findMainCategoryName = (categorySlug: string) => findCategoryKeyBySlug(categorySlug);


export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const currentPage = Number(resolvedSearchParams?.page) || 1;

  const realTag = findRealTag(resolvedParams.slug, resolvedParams.subcategory);
  const displayTitle = realTag || decodeURIComponent(resolvedParams.subcategory).replace(/-/g, ' ');

  return {
    title: currentPage > 1 ? `Page ${currentPage} - Remote ${displayTitle} Jobs | HireSkys` : `Remote ${displayTitle} Jobs | HireSkys`,
    description: `Apply to verified ${displayTitle} jobs.`,
    alternates: {
      canonical: `https://www.hireskys.com/category/${resolvedParams.slug}/${resolvedParams.subcategory}`,
    },
    robots: {
      index: currentPage === 1,
      follow: true,
    },
  };
}
// 🌍 LOCATION & FLAG HELPER
const formatLocation = (locationText: string) => {
  if (!locationText) return { name: "Worldwide", flag: "🌍" };

  let countryName = "Worldwide";
  let flag = "🌍";

  // Regex to extract text inside brackets: e.g., "Remote (United States)" -> "United States"
  const match = locationText.match(/\(([^)]+)\)/);
  
  if (match && match[1]) {
    // Agar multiple countries hain (e.g. "Ethiopia, United States"), to pehli utha lo
    countryName = match[1].split(',')[0].trim();
  } else if (locationText.toLowerCase() !== "remote" && locationText.toLowerCase() !== "remote (global)") {
    countryName = locationText.replace(/remote/i, "").trim();
  }

  // Map to shorter names and flags
  const countryMap: Record<string, { name: string; flag: string }> = {
    "United States": { name: "USA", flag: "🇺🇸" },
    "United Kingdom": { name: "UK", flag: "🇬🇧" },
    "Germany": { name: "Germany", flag: "🇩🇪" },
    "Canada": { name: "Canada", flag: "🇨🇦" },
    "Australia": { name: "Australia", flag: "🇦🇺" },
    "India": { name: "India", flag: "🇮🇳" },
    "Global": { name: "Worldwide", flag: "🌍" },
    "Europe": { name: "Europe", flag: "🇪🇺" },
    "Latin America": { name: "LATAM", flag: "🌎" },
  };

  return countryMap[countryName] || { name: countryName || "Worldwide", flag: "📍" };
};
export default async function SubCategoryJobsPage({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  
  // 3️⃣ Pagination Variables
  const currentPage = Number(resolvedSearchParams?.page) || 1;
  const JOBS_PER_PAGE = 24; // Ek page par kitni jobs dikhani hain
  
  const exactTag = findRealTag(resolvedParams.slug, resolvedParams.subcategory);
  const searchTag = exactTag || decodeURIComponent(resolvedParams.subcategory).replace(/-/g, ' ');
  const displaySubCategory = exactTag || searchTag.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  // 🚀 Query Logic — Typesense
  let jobs: any[] = [];
  let totalJobs = 0;
  let totalPages = 1;

  try {
    const filters: string[] = ['active:=true'];
    if (exactTag) {
      filters.push(`tags:=${exactTag}`);
    }

    const results: any = await typesenseSearchClient.collections('jobs').documents().search({
      q: exactTag ? '*' : searchTag,
      query_by: exactTag ? 'title' : 'tags',
      filter_by: filters.join(' && '),
      sort_by: 'date_posted_ts:desc',
      per_page: JOBS_PER_PAGE,  // Puraani 250 ki limit hata di
      page: currentPage,        // Current page Typesense ko pass kiya
    });

    totalJobs = results.found || 0;
    totalPages = Math.ceil(totalJobs / JOBS_PER_PAGE);

    jobs = (results.hits?.map((h: any) => h.document) || []).map((doc: any) => ({
      ...doc,
      id: Number(doc.id),
    }));
  } catch (err) {
    console.error("Typesense subcategory jobs fetch error:", err);
  }

  // 🧠 SEO Content — ab Typesense se direct fetch (seed script + sync route se pehle hi populate ho chuka hai)
  const mainCategoryName = findMainCategoryName(resolvedParams.slug);
  const contentSlug = `${resolvedParams.slug}/${resolvedParams.subcategory}`;

  let introText = '';
  let faqs: { q: string; a: string }[] = [];

  if (mainCategoryName && totalJobs > 0 && currentPage === 1) {
    try {
      const contentResults: any = await typesenseSearchClient
        .collections('category_content')
        .documents()
        .search({
          q: '*',
          query_by: 'slug',
          filter_by: `slug:=${contentSlug}`,
          per_page: 1,
        });

      const contentDoc = contentResults.hits?.[0]?.document;
      if (contentDoc) {
        introText = contentDoc.intro_text || '';
        faqs = contentDoc.faqs ? JSON.parse(contentDoc.faqs) : [];
      }
    } catch (err) {
      console.error("Category content fetch error (Typesense):", err);
    }
  }

  const faqSchema = faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  // NO JOBS STATE
  if (!jobs || jobs.length === 0) {
    return (
      <div className="bg-white">
        <Navbar />
        <main className="hs-wrap py-10">
          <h1 className="hs-h1">No {displaySubCategory} Jobs Found</h1>
          <p className="mt-2 mb-6">
            We couldn&apos;t find any active listings for this specific skill on page {currentPage}.
          </p>
          <Link href={`/category/${resolvedParams.slug}`} className="hs-btn-green">
            Browse {resolvedParams.slug.replace(/-/g, ' ')}
          </Link>
        </main>
      </div>
    );
  }

  // MAIN CONTENT
  return (
    <div className="bg-white">
      <Navbar />

      {/* FAQ Schema for Google */}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <main className="hs-wrap py-6">
        <p className="mb-4 text-sm">
          <Link href={`/category/${resolvedParams.slug}`} className="hs-link">
            Back to {resolvedParams.slug.replace(/-/g, ' ')}
          </Link>
        </p>

        <h1 className="hs-h1">Remote {displaySubCategory} Jobs</h1>

        <div className="hs-toolbar mt-4 mb-6">
          Found {totalJobs} verified opportunities
        </div>

        {introText && (
          <div className="mb-8 space-y-4">
            {splitIntoParagraphs(introText).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        )}

        <div>
          {jobs.map((job) => {
            const locData = formatLocation(job.location);
            return (
              <div key={job.id} className="mb-7">
                <h3>
                  <Link href={`/jobs/${createSlug(job.title, job.id)}`} className="hs-job-title">
                    {job.title}
                  </Link>
                </h3>
                <div className="text-sm">
                  <span className="hs-company">{job.company || "Confidential Client"}</span>
                  {' \u2013 '}
                  <span className="hs-location">Remote ({locData.name})</span>
                </div>
                <div className="hs-salary text-sm">
                  {job.salary_range && job.salary_range !== "Not Disclosed" ? job.salary_range.replace('Yearly', '') : "Competitive"}
                </div>
                <p>
                  {job.tags && job.tags.length > 0 && (
                    <>{job.tags.slice(0, 3).join(', ')}{job.tags.length > 3 ? ` +${job.tags.length - 3}` : ''} </>
                  )}
                  <span className="hs-meta">
                    - {new Date(job.date_posted).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </p>
              </div>
            );
          })}
        </div>

        {totalPages > 1 && (
          <div className="mt-10 text-center">
            {currentPage > 1 ? (
              <Link
                href={`/category/${resolvedParams.slug}/${resolvedParams.subcategory}?page=${currentPage - 1}`}
                className="hs-link"
              >
                Previous
              </Link>
            ) : (
              <span className="hs-meta">Previous</span>
            )}
            <span className="mx-4">
              Page <strong>{currentPage}</strong> of {totalPages}
            </span>
            {currentPage < totalPages ? (
              <Link
                href={`/category/${resolvedParams.slug}/${resolvedParams.subcategory}?page=${currentPage + 1}`}
                className="hs-link"
              >
                Next
              </Link>
            ) : (
              <span className="hs-meta">Next</span>
            )}
          </div>
        )}

        {faqs.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((f, i) => (
                <details key={i}>
                  <summary className="font-bold cursor-pointer">{f.q}</summary>
                  <p className="mt-2">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        )}

        <hr className="hs-rule mt-10 mb-6" />
        <div className="mb-10">
          <h3 className="text-lg font-bold mb-2">Keep exploring</h3>
          <p className="mb-4">
            Check out other specialized roles in {resolvedParams.slug.replace(/-/g, ' ')}.
          </p>
          <Link href={`/category/${resolvedParams.slug}`} className="hs-link">
            View all categories
          </Link>
        </div>
      </main>
    </div>
  );
}
