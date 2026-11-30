import CompaniesClient from './CompaniesClient';
import { getCompaniesPageData } from '@/lib/getCompaniesPageData';
import { getLiveActiveJobCounts } from '@/lib/companyJobCounts';

export const revalidate = 300;

export default async function Page() {
  const { companies, totalCompanies, hasMore } = await getCompaniesPageData();

  // Override the stale stored activeJobsCount with the live active-jobs query
  // so the SSR badge agrees with the detail page Jobs tab.
  const liveCounts = await getLiveActiveJobCounts(companies.map((c: any) => c.name));
  const companiesWithLiveCounts = companies.map((c: any) => ({
    ...c,
    activeJobsCount: liveCounts[c.name] >= 0 ? liveCounts[c.name] : c.activeJobsCount,
  }));

  return (
    <CompaniesClient
      initialCompanies={companiesWithLiveCounts}
      initialTotalCompanies={totalCompanies}
      initialHasMore={hasMore}
    />
  );
}
