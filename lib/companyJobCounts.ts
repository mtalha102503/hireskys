// lib/companyJobCounts.ts — SINGLE SOURCE OF TRUTH for "Open Roles" counts.
//
// The denormalized companies.active_jobs_count field is stale (verified live:
// Penumbra 0 stored vs 1 live, Alan 9 stored vs 12 live), so the companies
// index badge — and the detail page Jobs tab — must use the exact live query
// the detail page runs: jobs collection, q=<company name>, query_by=source,
// approved + active. Shared by app/companies/page.tsx (server render) and
// app/companies/CompaniesClient.tsx (client sort/filter/load-more), so it
// lives here instead of being duplicated in both files.
// A failed lookup returns -1 for that name; callers keep the stored value.
import { typesenseSearchClient } from '@/lib/typesenseClient';

export async function getLiveActiveJobCounts(names: string[]): Promise<Record<string, number>> {
  const entries = await Promise.all(
    names.map(async (name) => {
      try {
        const res: any = await typesenseSearchClient
          .collections('jobs')
          .documents()
          .search({
            q: name,
            query_by: 'source',
            num_typos: 0,
            filter_by: 'approved:=true && active:=true',
            per_page: 1,
          });
        return [name, res.found || 0] as const;
      } catch {
        return [name, -1] as const; // lookup failed — caller keeps the stored value
      }
    })
  );
  const counts: Record<string, number> = {};
  for (const [name, count] of entries) counts[name] = count;
  return counts;
}
