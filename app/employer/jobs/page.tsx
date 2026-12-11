"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { getActiveWorkspaceId } from '@/lib/workspace';
import { 
  Briefcase, 
  Plus, 
  Users, 
  ExternalLink, 
  Edit, 
  Trash2,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { createSlug } from '@/lib/utils'; // Agar slug function tumhare paas lib/utils mein hai

export default function EmployerJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
// 🟢 VIP JADOO: Job Status Updater
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (jobId: string, newStatus: string) => {
    setUpdatingId(jobId);
    try {
      // 1. Database Update
      const { error } = await supabase
        .from('jobs')
        .update({ job_status: newStatus }) // ⚠️ Note: Ensure 'job_status' column exists in your jobs table
        .eq('id', jobId);

      if (error) throw error;

      // 2. Optimistic UI Update (Fauran screen pe change ho jaye)
      setJobs(jobs.map(job => 
        job.id === jobId ? { ...job, job_status: newStatus } : job
      ));

    } catch (error: any) {
      alert("Failed to update status: " + error.message);
    } finally {
      setUpdatingId(null);
    }
  };
  // 🟢 Component load hote hi data fetch karega
  useEffect(() => {
    fetchMyJobs();
  }, []);

  async function fetchMyJobs() {
    try {
      // 1. Current Login HR (User) ka pata lagao
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;

      if (!user) {
        setLoading(false);
        return;
      }

      // 🟢 NAYA VIP LOGIC: Workspace ID nikalo
      const { workspaceId } = await getActiveWorkspaceId(user.id);

     // 2. 🟢 SECURE QUERY: Workspace ki jobs nikal lao
      const { data, error } = await supabase
        .from('jobs')
        .select(`
          id, 
          link,
          slug,
          title, 
          category, 
          location, 
          created_at,
          date_posted,
          approved, 
          ats_approved,
          job_status, 
          applications ( count )
        `)
        .eq('employer_id', workspaceId) // 👈 Ab yahan workspaceId aayega!
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setJobs(data || []);
    } catch (error: any) {
      console.error("Error fetching jobs:", error.message || error);
    } finally {
      setLoading(false);
    }
  }

  // ⏳ Loading State
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-[#0000cc] animate-spin" />
        <p className="text-[#555555] font-medium animate-pulse">Loading your postings...</p>
      </div>
    );
  }
const handleDeleteJob = async (jobId: string) => {
    if (!confirm("Are you sure you want to delete this job permanently? All related candidates will lose their job reference.")) return;
    
    try {
      const { error } = await supabase.from('jobs').delete().eq('id', jobId);
      if (error) throw error;
      setJobs(jobs.filter(job => job.id !== jobId)); // UI se hatao
    } catch (error: any) {
      alert("Failed to delete job: " + error.message);
    }
  };
  return (
    <div className="space-y-8 animate-in fade-in">
      
      {/* 📌 Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="hs-h1">
            <Briefcase className="text-[#0000cc]" size={28} />
            My Postings
          </h1>
          <p className="text-[#555555] mt-1 font-medium">
            Manage your job listings and view applicant stats.
          </p>
        </div>
        
        <Link 
          href="/employer/jobs/create" 
          className="hs-btn-green flex items-center gap-2"
        >
          <Plus size={18} /> Post New Job
        </Link>
      </div>

      {/* 📌 Jobs Table Area */}
      <div className="bg-white rounded border border-[#dddddd] overflow-hidden">
        
        {/* Table Header */}
        <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-[#dddddd] bg-slate-50/50 text-xs font-bold text-[#555555] uppercase tracking-wider">
          <div className="col-span-5">Job Details</div>
          <div className="col-span-2 text-center">Status</div>
          <div className="col-span-2 text-center">Applicants</div>
          <div className="col-span-2 text-center">Date Posted</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>

        {/* 🟢 Real Database Jobs List */}
        <div className="divide-y divide-[#dddddd]">
          {jobs.length === 0 ? (
            <div className="p-10 text-center flex flex-col items-center">
               <Briefcase size={40} className="text-[#777777] mb-3" />
               <h3 className="font-bold text-black">No jobs posted yet</h3>
               <p className="text-[#555555] text-sm mt-1 mb-4">You haven't posted any remote jobs using this account.</p>
               <Link href="/employer/jobs/create" className="text-[#0000cc] font-bold hover:underline">Post your first job</Link>
            </div>
          ) : (
            jobs.map((job) => {
              // Supabase relational count logic
              const applicantCount = job.applications?.[0]?.count || 0;
              
              return (
                <div key={job.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 md:p-6 items-center hover:bg-[#eef4fb] group">
                  
                  {/* Job Title & Info */}
                  <div className="col-span-1 md:col-span-5 flex flex-col">
                    <span className="text-lg font-bold text-black hover:text-[#0000cc] cursor-pointer">
                      {job.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-[#555555] font-medium">
                      <span className="bg-white px-2 py-0.5 rounded-md text-xs">{job.job_type || 'Full-time'}</span>
                      <span>•</span>
                      <span>{job.location || 'Remote'}</span>
                    </div>
                  </div>

                  {/* 🟢 VIP JADOO: Interactive Status Dropdown */}
                  <div className="col-span-1 md:col-span-2 flex justify-start md:justify-center mt-2 md:mt-0">
                    {!job.ats_approved ? (
                      // Agar ATS ki taraf se pending hai toh disable rakho
                      <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border bg-[#eef4fb] text-[#333333] border-orange-200">
                        Pending Approval
                      </span>
                    ) : (
                      // Agar approved hai toh interactive dropdown dikhao
                      <div className="relative">
                        <select 
                          disabled={updatingId === job.id}
                          value={job.job_status || 'Active'} 
                          onChange={(e) => handleStatusChange(job.id, e.target.value)}
                          className={`appearance-none outline-none pl-3 pr-8 py-1.5 rounded-full text-xs font-bold border cursor-pointer${
                            updatingId === job.id ? 'opacity-50 cursor-wait' : ''
                          } ${
                            (job.job_status || 'Active') === 'Active' ? 'bg-[#eef4fb] text-[#008000] border-emerald-200' : 
                            job.job_status === 'Paused' ? 'bg-[#eef4fb] text-[#333333] border-amber-200' : 
                            'bg-white text-[#555555] border-[#dddddd]'
                          }`}
                        >
                          <option value="Active">🟢 Active</option>
                          <option value="Paused">⏸️ Paused</option>
                          <option value="Closed">⛔ Closed</option>
                        </select>
                        {/* Custom Dropdown Arrow */}
                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                          {updatingId === job.id ? <Loader2 size={12} className="animate-spin text-[#777777]" /> : <span className="text-[10px] text-[#777777]">▼</span>}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Real Applicant Count */}
                  <div className="col-span-1 md:col-span-2 flex justify-start md:justify-center mt-2 md:mt-0">
                    <Link href={`/employer/candidates?job=${job.id}`} className="flex items-center gap-2 text-[#555555] hover:text-[#0000cc] font-bold bg-white px-3 py-1.5 rounded-lg border border-[#dddddd]">
                      <Users size={16} className={applicantCount > 0 ? "text-[#0000cc]" : ""} />
                      {applicantCount}
                    </Link>
                  </div>

                  {/* Date Posted */}
                  <div className="col-span-1 md:col-span-2 text-sm font-medium text-[#555555] text-left md:text-center mt-2 md:mt-0">
                    {new Date(job.date_posted).toLocaleDateString()}
                  </div>

{/* Actions */}
<div className="col-span-1 md:col-span-1 flex justify-end gap-2 mt-4 md:mt-0">
                    {/* 🟢 VIP JADOO: Direct database wala link use kiya hai */}
                    <Link 
                      href={job.link || `/jobs/${job.slug}/apply`} 
                      target="_blank" 
                      className="p-2 text-[#777777] hover:text-[#0000cc] bg-white hover:bg-[#eef4fb] rounded-lg" 
                      title="View Public Job"
                    >
                      <ExternalLink size={18} />
                    </Link>
                    <Link 
  href={`/employer/jobs/${job.slug}/edit`} 
  className="p-2 text-[#777777] hover:text-[#0000cc] bg-white hover:bg-[#eef4fb] rounded-lg" 
  title="Edit Job"
>
  <Edit size={18} />
</Link>
                  </div>

                </div>
              );
            })
          )}
        </div>
        
        {/* Table Footer */}
        <div className="p-4 border-t border-[#dddddd] bg-slate-50/50 text-sm font-medium text-[#555555] flex justify-between items-center">
          <span>Showing {jobs.length} job(s)</span>
        </div>

      </div>
    </div>
  );
}