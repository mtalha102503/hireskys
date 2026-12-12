// app/jobs/page.tsx (Server Component)
// Real /jobs listing route — pehle yeh 404 tha, listing sirf homepage /#jobs anchor par thi.
// Homepage wala hi feed render hota hai: same Typesense query (fetchJobFeed, app/page.tsx se)
// aur same HomePageClient, taake search, filters, pagination aur ad slots bilkul same rahein.
// Homepage ka /#jobs anchor untouched hai.
import { Metadata } from 'next';
import HomePageClient from '../HomePageClient';
import { Suspense } from 'react';
import { fetchJobFeed, HomePageSkeleton } from '../page';

export const revalidate = 86400;

// Next.js 15 Strict Types
type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const resolvedParams = await searchParams || {};

  const categoryRaw = typeof resolvedParams?.category === 'string' && resolvedParams.category !== 'All' ? resolvedParams.category : '';
  const locationRaw = typeof resolvedParams?.location === 'string' ? resolvedParams.location : '';
  const tagRaw = typeof resolvedParams?.tag === 'string' ? resolvedParams.tag : '';
  const qRaw = typeof resolvedParams?.q === 'string' ? resolvedParams.q : '';
  const pageRaw = typeof resolvedParams?.page === 'string' ? parseInt(resolvedParams.page, 10) : 0;

  const canonicalUrl = 'https://www.hireskys.com/jobs';

  let dynamicTitle = 'Remote Jobs | HireSkys';
  if (pageRaw > 0) {
    dynamicTitle = `Remote Jobs - Page ${pageRaw + 1} | HireSkys`;
  }
  const dynamicDesc = 'Find verified high-paying remote jobs in Development, Design, AI, and Marketing. 100% Remote, No office politics.';

  // Homepage jaisi robots logic: sirf clean pehla page index ho, filtered/paginated views noindex
  const typeRaw = typeof resolvedParams?.type === 'string' ? resolvedParams.type : (typeof resolvedParams?.job_type === 'string' ? resolvedParams.job_type : '');
  const isCleanListing = !categoryRaw && !locationRaw && !tagRaw && !qRaw && !typeRaw;
  const shouldIndex = isCleanListing && pageRaw === 0;

  return {
    title: dynamicTitle,
    description: dynamicDesc,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: shouldIndex,
      follow: true,
    },
    openGraph: {
      title: dynamicTitle,
      description: dynamicDesc,
      url: canonicalUrl,
    },
    twitter: {
      title: dynamicTitle,
      description: dynamicDesc,
    }
  };
}

// 🚀 ASYNC JOBS LISTING PAGE (SERVER-SIDE FETCHING — homepage wali query)
export default async function JobsPage({ searchParams }: Props) {
  const resolvedParams = await searchParams || {};

  // 1. URL se page nikal lo (Default 0 rakho)
  const pageParam = typeof resolvedParams?.page === 'string' ? parseInt(resolvedParams.page, 10) : 0;

  // 2. 🚀 SERVER SIDE QUERY: homepage (app/page.tsx) wala shared fetchJobFeed
  const categoryRaw = typeof resolvedParams?.category === 'string' && resolvedParams.category !== 'All' ? resolvedParams.category : '';
  const jobTypeRaw = typeof resolvedParams?.type === 'string' ? resolvedParams.type : (typeof resolvedParams?.job_type === 'string' ? resolvedParams.job_type : '');
  const { initialJobs, count } = await fetchJobFeed(pageParam, categoryRaw, jobTypeRaw);

  return (
    <Suspense fallback={<HomePageSkeleton />}>
      {/* 3. 🚀 SAME CLIENT FEED AS HOMEPAGE — search, filters, 20/page, pagination, ads */}
      <HomePageClient
        serverJobs={initialJobs || []}
        serverCount={count || 0}
        serverPage={pageParam}
      />
    </Suspense>
  );
}
