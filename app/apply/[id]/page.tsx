"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useParams, useRouter } from 'next/navigation';
import { 
  Briefcase, 
  MapPin, 
  AlertTriangle, 
  Send, 
  Link as LinkIcon, 
  Clock, 
  CheckCircle2,
  Loader2
} from 'lucide-react';
import Link from 'next/link';

export default function ApplyPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id; // URL se Job ID mil jayegi

  const [job, setJob] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // 🔴 Tumhara Master Idea: Country Mismatch State
  const [countryMismatch, setCountryMismatch] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    resumeUrl: '',
    portfolioLink: '',
    coverLetter: '',
    timezone: ''
  });

  useEffect(() => {
    fetchJobAndUser();
  }, [jobId]);

  async function fetchJobAndUser() {
    try {
      // 1. Job details fetch karo
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .single();

      if (jobError) throw jobError;
      setJob(jobData);

      // 2. Current User (Candidate) check karo
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setCurrentUser(session.user);
        
        // 3. User ki profile fetch karo taake uski country pata chale
        const { data: profileData } = await supabase
          .from('profiles')
          .select('country')
          .eq('id', session.user.id)
          .single();

        // 🧠 The Magic Logic: Country Mismatch Check
        if (jobData.location && profileData?.country) {
          // Agar job USA ki hai aur user Pakistan ka hai, toh warning on kardo
          const jobLoc = jobData.location.toLowerCase();
          const userLoc = profileData.country.toLowerCase();
          
          if (!jobLoc.includes('worldwide') && !jobLoc.includes('anywhere') && !jobLoc.includes(userLoc)) {
            setCountryMismatch(true);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert("Please login to apply!");
      localStorage.setItem('auth_next', window.location.pathname);
      router.push('/login');
      return;
    }

    setSubmitting(true);

    try {
      // 🟢 Job ki pehli stage ka naam (Phase 1 custom pipelines);
      //    stage na mile to default 'New' — application kabhi ruke gi nahi
      let firstStageName = 'New';
      try {
        const { data: stageRow } = await supabase
          .from('job_stages')
          .select('name')
          .eq('job_id', job.id)
          .order('position', { ascending: true })
          .limit(1)
          .single();
        if (stageRow?.name) firstStageName = stageRow.name;
      } catch {
        // default pipeline ka pehla stage 'New' hi hai
      }

      // 🟢 ATS (applications table) mein candidate ka data insert karna
      const { error } = await supabase
        .from('applications')
        .insert({
          job_id: job.id,
          candidate_id: currentUser.id,
          employer_id: job.employer_id, // HR ka ID taake uske dashboard mein show ho
          resume_url: formData.resumeUrl,
          portfolio_link: formData.portfolioLink,
          cover_letter: formData.coverLetter,
          candidate_timezone: formData.timezone,
          status: firstStageName,
          ai_match_score: Math.floor(Math.random() * (99 - 60 + 1)) + 60 // Abhi fake score 60-99 de rahe hain
        });

      if (error) throw error;
      
      setSuccess(true);
    } catch (error: any) {
      console.error("Error submitting application:", error);
      alert("Failed to submit: " + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Loader2 className="animate-spin text-[#0000cc] w-10 h-10" />
      </div>
    );
  }

  if (!job) return <div className="text-center mt-20 text-xl font-bold">Job not found.</div>;

  if (success) {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center space-y-4 animate-in fade-in zoom-in">
        <div className="flex justify-center"><CheckCircle2 size={80} className="text-[#008000]" /></div>
        <h1 className="hs-h1">Application Sent!</h1>
        <p className="text-[#555555]">Your application has been delivered to the employer's HireSkys ATS.</p>
        <Link href="/history" className="hs-btn-green mt-4">
          View Application History
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 font-sans animate-in fade-in">
      
      {/* 📌 Header: Job Info */}
      <div className="mb-8">
        <Link href={`/jobs/${job.id}`} className="text-sm font-bold text-[#0000cc] hover:underline mb-2 inline-block">&larr; Back to Job</Link>
        <h1 className="hs-h1">
          Apply for {job.title}
        </h1>
        <div className="flex items-center gap-4 mt-3 text-sm font-medium text-[#555555]">
          <span className="flex items-center gap-1"><Briefcase size={16} /> {job.company_name || 'Company'}</span>
          <span className="flex items-center gap-1"><MapPin size={16} /> {job.location}</span>
        </div>
      </div>

      {/* ⚠️ TUMHARA MASTER IDEA: Country Mismatch Warning */}
      {countryMismatch && (
        <div className="mb-8 p-4 bg-[#eef4fb] border-l-4 border-orange-500 rounded-r-xl flex items-start gap-3">
          <AlertTriangle className="text-[#333333] shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-bold text-black">Location Mismatch Detected</h3>
            <p className="text-sm text-[#333333] mt-1">
              This job requires candidates from <strong>{job.location}</strong>, but your profile indicates you are located elsewhere. You can still apply, but the employer may prioritize local candidates.
            </p>
          </div>
        </div>
      )}

      {/* 📌 Application Form */}
      <div className="bg-white border border-[#dddddd] rounded p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Resume URL (Google Drive / Dropbox link for now, UI simple rakhne k liye) */}
            <div>
              <label className="block text-sm font-bold text-[#333333] mb-2 flex items-center gap-2">
                <LinkIcon size={16} className="text-[#0000cc]" /> Resume / CV Link
              </label>
              <input 
                type="url" 
                required
                placeholder="Google Drive, Dropbox, or Notion link..." 
                className="hs-input w-full"
                value={formData.resumeUrl}
                onChange={(e) => setFormData({...formData, resumeUrl: e.target.value})}
              />
            </div>

            {/* Timezone */}
            <div>
              <label className="block text-sm font-bold text-[#333333] mb-2 flex items-center gap-2">
                <Clock size={16} className="text-[#0000cc]" /> Your Timezone
              </label>
              <input 
                type="text" 
                required
                placeholder="e.g. GMT+5 (Pakistan)" 
                className="hs-input w-full"
                value={formData.timezone}
                onChange={(e) => setFormData({...formData, timezone: e.target.value})}
              />
            </div>
          </div>

          {/* Portfolio/GitHub Link */}
          <div>
            <label className="block text-sm font-bold text-[#333333] mb-2">Portfolio / GitHub Link (Optional)</label>
            <input 
              type="url" 
              placeholder="https://github.com/yourusername" 
              className="hs-input w-full"
              value={formData.portfolioLink}
              onChange={(e) => setFormData({...formData, portfolioLink: e.target.value})}
            />
          </div>

          {/* Cover Letter */}
          <div>
            <label className="block text-sm font-bold text-[#333333] mb-2">Cover Letter / Note to Employer</label>
            <textarea 
              rows={5} 
              required
              placeholder="Tell the employer why you are a great fit for this remote role..." 
              className="border border-[#999999] rounded px-3 py-2 w-full bg-white text-black resize-none"
              value={formData.coverLetter}
              onChange={(e) => setFormData({...formData, coverLetter: e.target.value})}
            ></textarea>
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="hs-btn-green w-full flex justify-center items-center gap-2 disabled:bg-[#cccccc]"
          >
            {submitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
          
        </form>
      </div>

    </div>
  );
}