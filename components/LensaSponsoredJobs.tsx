// Shared Lensa Connect "Sponsored Jobs" section — native look, clearly
// labelled. Used by the homepage job list AND job detail pages so the
// look and labels cannot drift. Returns null when there are no jobs,
// so callers never need their own empty check.
export type LensaJob = {
  id: string;
  title: string;
  company: string;
  city?: string;
  description?: string;
  url: string;
};

export default function LensaSponsoredJobs({ jobs }: { jobs: LensaJob[] }) {
  if (!jobs || jobs.length === 0) return null;

  return (
    <div className="pt-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold" style={{ fontSize: '16px' }}>Sponsored Jobs</h3>
        <span className="hs-meta" style={{ fontSize: '12px' }}>Sponsored</span>
      </div>
      <div>
        {jobs.map((lensaJob) => (
          <a
            key={lensaJob.id}
            href={lensaJob.url}
            target="_blank"
            rel="sponsored noopener"
            className="block"
            style={{ textDecoration: 'none', color: '#000000', marginBottom: '28px' }}
          >
            <h3 className="hs-job-title" style={{ margin: 0 }}>{lensaJob.title}</h3>
            <div style={{ fontSize: '14px' }}>
              <span className="hs-company">{lensaJob.company}</span>
              {' – '}
              <span className="hs-location">
                Remote{lensaJob.city && lensaJob.city !== 'Remote' ? ` · ${lensaJob.city}` : ''}
              </span>
              <span className="hs-meta" style={{ fontSize: '12px' }}> · Sponsored</span>
            </div>
            {lensaJob.description && (
              <p className="line-clamp-2" style={{ margin: '2px 0 0' }}>
                {lensaJob.description}
              </p>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
