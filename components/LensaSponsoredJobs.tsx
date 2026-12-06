import { ArrowRight, Sparkles } from 'lucide-react';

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
      <div className="flex items-center justify-between mb-4 px-1">
        <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <Sparkles size={14} className="text-indigo-500" /> Sponsored Jobs
        </h3>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sponsored</span>
      </div>
      <div className="space-y-4">
        {jobs.map((lensaJob) => (
          <a
            key={lensaJob.id}
            href={lensaJob.url}
            target="_blank"
            rel="sponsored noopener"
            className="group relative flex flex-col bg-white dark:bg-[#111625] border border-slate-200 dark:border-slate-800 rounded-2xl md:rounded-3xl p-4 md:p-6 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10"
          >
            <div className="flex justify-between items-center mb-3 relative z-10">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                <span className="text-base leading-none">🌍</span>
                <span className="tracking-wide">Remote{lensaJob.city && lensaJob.city !== 'Remote' ? ` · ${lensaJob.city}` : ''}</span>
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 tracking-wider">Sponsored</span>
            </div>
            <h3 className="text-base md:text-xl font-black text-slate-900 dark:text-white leading-tight mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {lensaJob.title}
            </h3>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">{lensaJob.company}</p>
            {lensaJob.description && (
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 mb-4">
                {lensaJob.description}
              </p>
            )}
            <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <span className="px-6 py-2.5 text-sm font-bold rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 group-hover:bg-indigo-600 dark:group-hover:bg-slate-200 transition-all flex items-center gap-2">
                Apply Now <ArrowRight size={16} />
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
