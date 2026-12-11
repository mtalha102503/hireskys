"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic'; 
import { CATEGORIES } from '@/lib/categories';
import { 
  Briefcase, FileText, Layers, Loader2, MapPin, Sparkles,
  Clock, DollarSign, ArrowLeft, CheckCircle, AlertCircle, Award,
  Zap, AlertOctagon, HelpCircle, Plus, Globe,Trash2, Lock // 👈 Lock add kiya
} from 'lucide-react';
import Link from 'next/link';
import 'react-quill-new/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });
const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship"];
const EXP_LEVELS = ["Entry Level", "Junior", "Mid-Level", "Senior", "Lead", "Executive"];

const modules = {
  toolbar: [
    [{ 'header': [1, 2, 3, 4, false] }], // Better heading options
    ['bold', 'italic', 'underline', 'strike'], // Basic formatting
    [{ 'color': [] }, { 'background': [] }], // Text & Highlight colors
    [{ 'list': 'ordered'}, { 'list': 'bullet' }], // Lists
    [{ 'indent': '-1'}, { 'indent': '+1' }], // Indentation
    [{ 'align': [] }], // Text alignment (Center, Right, etc)
    ['link', 'code-block', 'blockquote'], // Links & Quotes
    ['clean'] // Remove formatting button
  ],
};

export default function CreateInternalJob() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [postedJobId, setPostedJobId] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [company, setCompany] = useState<any>(null);
  // 🟢 VIP JADOO: Urgent Job State
  const [isUrgentCheckbox, setIsUrgentCheckbox] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [showReviewPopup, setShowReviewPopup] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    salary: '',
    jobType: 'Full-time',
    description: '',
    category: '',
    experience: 'Mid-Level',
    tags: [] as string[],
    screeningQuestions: [] as string[],
    // 🟢 VIP JADOO: Nayi Form Configuration State Add Ki
    formConfig: {
      coverLetter: 'optional', // options: 'required', 'optional', 'off'
      portfolio: 'optional',
      linkedin: 'required'
    }
  });
  const [newQuestion, setNewQuestion] = useState('');
  const hasPremiumFeatures = ['Scale', 'Urgent', 'Bulk 5 Pack', 'Bulk 10 Pack'].includes(company?.plan_tier);
  // 1. Page load hotay hi User aur Company details fetch karo
  const [showPopup, setShowPopup] = useState(false);
  const [hasAccepted, setHasAccepted] = useState(false); // Checkbox state

  // 🟢 VIP JADOO: First-time user check logic
  useEffect(() => {
    const isPolicyAccepted = localStorage.getItem('hireskys_remote_policy_accepted');
    if (!isPolicyAccepted) {
      setShowPopup(true); // Agar pehle accept nahi kiya, toh popup dikhao
    }
  }, []);

  
  useEffect(() => {
    async function initAuth() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        router.push('/login');
        return;
      }
      setUser(session.user);

      // Company check karo (Credits bhi isme aa jayenge auto)
      const { data: compData } = await supabase
        .from('companies')
        .select('*')
        .eq('employer_id', session.user.id)
        .single();
      
      setCompany(compData);
      setPageLoading(false);
    }
    initAuth();
  }, [router]);

  const toggleTag = (tag: string) => {
    if (formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
    } else {
      if (formData.tags.length < 3) {
        setFormData({ ...formData, tags: [...formData.tags, tag] });
      }
    }
  };
  // 🟢 VIP JADOO: Add/Remove Screening Questions
  const addQuestion = () => {
    if (newQuestion.trim()) {
      setFormData({ ...formData, screeningQuestions: [...formData.screeningQuestions, newQuestion.trim()] });
      setNewQuestion(''); // clear input
    }
  };
const handleAcceptPolicy = () => {
    localStorage.setItem('hireskys_remote_policy_accepted', 'true');
    setShowPopup(false); // Popup band kar do
  };
  const removeQuestion = (index: number) => {
    const updated = [...formData.screeningQuestions];
    updated.splice(index, 1);
    setFormData({ ...formData, screeningQuestions: updated });
  };
  // 🟢 NAYA JADOO: URL Slug Generator (Title ko URL-friendly banayega)
  const generateSlug = (title: string) => {
    const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const randomId = Math.floor(Math.random() * 10000); // Unique number add kar rahe hain (e.g. graphic-designer-897)
    return `${baseSlug}-${randomId}`;
  };
 // 🟢 VIP JADOO: Live AI Generator powered by Groq
  const generateAIJD = async () => {
    if (!formData.title) {
        alert("Pehle Job Title likhein taake AI description likh sakay!");
        return;
    }
    
    setIsGeneratingAI(true);
    
    try {
        const res = await fetch('/api/generate-jd', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: formData.title })
        });

        const data = await res.json();

        if (data.description) {
            // Groq ne jo HTML diya hai, usay direct Quill Editor mein set kardo!
            setFormData({...formData, description: data.description});
        } else {
            alert("AI Error: " + (data.error || "Generation failed"));
        }
    } catch (error) {
        console.error(error);
        alert("Server se connect nahi ho saka. Internet check karein!");
    } finally {
        setIsGeneratingAI(false);
    }
  };
  // 🟢 NAYA FUNCTION: Sirf check karega aur popup kholega
const handleReviewClick = (e: React.FormEvent) => {
  e.preventDefault();
  
  const isDescriptionEmpty = formData.description.replace(/<(.|\n)*?>/g, '').trim().length === 0;

  if (!formData.title || !formData.category || isDescriptionEmpty) {
    alert("Please fill in all required fields.");
    return;
  }

  if (!company || ((company.free_credits || 0) + (company.paid_credits || 0) + (company.urgent_credits || 0)) <= 0) {
    alert("You are out of credits! Please buy a plan.");
    return;
  }

  // Agar form theek hai, toh Popup show karo
  setShowReviewPopup(true);
};
const formatLocation = (loc: string) => {
  if (!loc || loc.trim() === '') return 'Remote';
  let cleanLoc = loc.replace(/remote/ig, '').replace(/[()\-]/g, '').trim();
  if (cleanLoc === '') return 'Remote';
  return `Remote (${cleanLoc})`;
};
// 🟢 VIP JADOO: Secure API Calling Function
  const confirmAndSubmit = async () => {
    setShowReviewPopup(false); 
    setLoading(true); 

    const isDescriptionEmpty = formData.description.replace(/<(.|\n)*?>/g, '').trim().length === 0;

    if (!formData.title || !formData.category || isDescriptionEmpty) {
      alert("Please fill in all required fields.");
      setLoading(false);
      return;
    }

    try {
      const sanitizedDescription = formData.description
        .replace(/background-color\s*:[^;]+;/gi, '')
        .replace(/background\s*:[^;]+;/gi, '')
        .replace(/color\s*:[^;]+;/gi, '');

      // Temporary Slug
      const tempSlug = generateSlug(formData.title);

      // 🔐 API ab session token mangti hai — baghair is ke 401 milega
      const { data: { session } } = await supabase.auth.getSession();

      // 🚀 YAHAN API CALL JAYEGI
      const response = await fetch('/api/jobs/post-job', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { 'Authorization': `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          employerId: user.id, 
          companyName: company?.name || 'Confidential',
          contactEmail: user.email,
          isUrgent: isUrgentCheckbox, 
          jobData: {
            ...formData,
            description: sanitizedDescription,
            slug: tempSlug,
            location: formatLocation(formData.location)
          }
        })
      });
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const textError = await response.text();
        console.error("Server returned HTML instead of JSON:", textError);
        throw new Error("Server error: The API route returned an HTML page. Check your network tab or server logs.");
      }
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || "Failed to post job.");
      }

      // 🟢 OPTIMISTIC UI UPDATE: Sahi balti (bucket) se minus karo
      let updatedCompany = { ...company };
      if (isUrgentCheckbox && updatedCompany.urgent_credits > 0) {
          updatedCompany.urgent_credits -= 1;
      } else if (!isUrgentCheckbox && updatedCompany.free_credits > 0) {
          updatedCompany.free_credits -= 1;
      } else if (!isUrgentCheckbox && updatedCompany.paid_credits > 0) {
          updatedCompany.paid_credits -= 1;
      }
      setCompany(updatedCompany);
      
      setSuccess(true);
      window.scrollTo(0, 0);

    } catch (error: any) {
      alert('Error posting job: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-3">
        <Loader2 className="w-8 h-8 text-[#0000cc] animate-spin" />
        <p className="text-[#555555] font-medium animate-pulse">Setting up your workspace...</p>
      </div>
    );
  }

  // Agar company set nahi hai, toh pehle Settings page par bhejo
  if (!company) {
    return (
      <div className="bg-[#eef4fb] border border-amber-200 p-8 rounded text-center max-w-lg mx-auto mt-10">
        <AlertCircle className="w-12 h-12 text-[#333333] mx-auto mb-4" />
        <h2 className="text-xl font-bold text-black mb-2">Company Profile Missing</h2>
        <p className="text-[#333333] text-sm mb-6">You need to set up your company details before posting a job.</p>
        <Link href="/employer/settings" className="hs-btn-orange">
          Go to Settings
        </Link>
      </div>
    );
  }

  // 🟢 VIP JADOO: Naye columns ko plus karke Total Credits nikalo
  const totalCredits = (company.free_credits || 0) + (company.paid_credits || 0) + (company.urgent_credits || 0);

  // 🟢 NEW BLOCK: Agar Credits 0 hain
  if (totalCredits <= 0) {
    return (
      <div className="max-w-2xl mx-auto mt-20 p-8 bg-[#eef4fb] border border-red-200 rounded text-center animate-in fade-in zoom-in">
        <div className="w-20 h-20 bg-[#eef4fb] text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertOctagon size={40} />
        </div>
        <h2 className="text-xl font-bold text-black mb-3">Out of Job Credits!</h2>
        <p className="text-[#555555] mb-8">
          You need at least 1 job credit to post a new opening. Get a plan to continue hiring.
        </p>
        <Link href="/employer/billing" className="hs-btn-green inline-flex items-center gap-2">
          <Zap size={20} /> Buy Credits Now
        </Link>
      </div>
    );
  }

  return (
    <div className="hs-wrap pb-10 relative">

      {/* 🔒 VIP POPUP MODAL: Strictly Remote Policy */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in">
          <div className="bg-white max-w-lg w-full p-6 md:p-10 rounded border border-[#dddddd] text-center relative overflow-hidden animate-in zoom-in-95">
            
            {/* Background Glow */}

            {/* Globe Icon */}
            <div className="w-16 h-16 bg-[#eef4fb] text-[#0000cc] rounded flex items-center justify-center mx-auto mb-6">
              <Globe size={32} />
            </div>

            <h2 className="text-xl font-bold text-black mb-3">
              100% Remote Policy
            </h2>
            
            <p className="text-sm text-[#555555] mb-6 leading-relaxed font-medium">
              HireSkys is strictly a remote-only platform. We do not allow any hybrid or on-site job postings that require physical commuting.
            </p>

            {/* 🔗 LEARN MORE LINK */}
            <div className="mb-8">
              <Link 
                href="/blog/how-hireskys-ats-works#strictly-remote" 
                target="_blank"
                className="text-xs font-bold uppercase tracking-widest text-[#0000cc] hover:underline bg-[#eef4fb] px-4 py-2 rounded-full"
              >
                Read Policy Guidelines &rarr;
              </Link>
            </div>

            {/* CHECKBOX BOX */}
            <div className="bg-white p-4 rounded border border-[#dddddd] text-left mb-6 group">
              <label className="flex items-start gap-3 cursor-pointer">
                <div className="relative flex items-center justify-center mt-0.5">
                  <input 
                    type="checkbox" 
                    checked={hasAccepted} 
                    onChange={(e) => setHasAccepted(e.target.checked)}
                    className="peer appearance-none w-5 h-5 border-2 border-[#dddddd] rounded-md checked:bg-blue-600 checked:border-blue-600 cursor-pointer" 
                  />
                  <CheckCircle size={14} className="text-black absolute opacity-0 peer-checked:opacity-100 pointer-events-none" strokeWidth={3} />
                </div>
                <span className="text-xs font-bold text-[#333333] leading-normal select-none">
                  I acknowledge that this job is 100% remote. I understand that hybrid or on-site listings will be automatically rejected.
                </span>
              </label>
            </div>

            {/* CONTINUE BUTTON */}
            <button
              type="button"
              disabled={!hasAccepted}
              onClick={handleAcceptPolicy}
              className="hs-btn-green w-full disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              I Agree & Continue
            </button>

          </div>
        </div>
      )}
     
      {/* ------------ APKA PURANA FORM KA CODE YAHAN SE SHURU HOGA ------------ */}
    <div className="hs-wrap pb-10 animate-in fade-in">
      
      {/* 📌 Header - Updated to include Credit Badge */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link href="/employer/jobs" className="p-2.5 bg-white border border-[#dddddd] rounded text-[#555555] hover:text-[#0000cc]">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="hs-h1">Post a New Job</h1>
            <p className="text-[#555555] mt-1 font-medium text-sm">
              Posting as <strong className="text-[#0000cc]">{company.name}</strong>
            </p>
          </div>
        </div>

        {/* 🟢 NEW: Credit Availability Badge */}
        <div className="inline-flex items-center gap-2 bg-[#eef4fb] border border-[#999999] px-4 py-2 rounded">
          <Zap className="text-[#0000cc]" size={18} />
          <span className="text-sm font-bold text-indigo-900">
            {totalCredits} Credit{totalCredits !== 1 ? 's' : ''} Available
          </span>
        </div>
      </div>

      {success ? (
  <div className="bg-white p-10 rounded border border-emerald-200 text-center animate-in zoom-in">
    <div className="h-20 w-20 bg-[#eef4fb] text-[#008000] rounded-full flex items-center justify-center mx-auto mb-6">
      <CheckCircle size={40} />
    </div>
    
    <h2 className="text-xl font-bold text-black mb-3">Job Submitted! 🎉</h2>
    
    <div className="bg-white p-6 rounded border border-[#dddddd] mb-8 max-w-md mx-auto">
      <p className="text-[#555555] mb-4 font-medium">
        Your job is currently <strong>Pending Review</strong>. Our team will verify it within 2 hours to ensure quality.
      </p>
      
      {/* 🟢 LEARN MORE LINK (Jumping to Pending Section) */}
      <Link 
        href="/blog/how-hireskys-ats-works#pending-approval" 
        target="_blank"
        className="inline-flex items-center justify-center gap-2 text-[#0000cc] font-bold hover:underline text-sm"
      >
        <HelpCircle size={16} /> Learn about our approval process
      </Link>
    </div>

    <div className="flex justify-center gap-4">
      <button onClick={() => { setSuccess(false); setFormData({...formData, title: '', description: ''}); }} className="px-6 py-3 bg-white text-[#333333] rounded font-bold hover:bg-slate-200">
        Post Another
      </button>
      <Link href="/employer/jobs" className="hs-btn-green">
        View My Postings
      </Link>
    </div>
  </div>
) : (
        <form onSubmit={handleReviewClick} className="space-y-8">
          
          {/* SECTION 1: JOB DETAILS */}
          <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
            <h2 className="text-xl font-bold text-black mb-6">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#0000cc]">
                <Briefcase size={20}/> 
              </div>
              Job Details
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase text-[#777777] mb-2">Job Title *</label>
                <input 
                  type="text" 
                  placeholder="e.g. Senior React Developer" 
                  className="hs-input w-full font-medium text-black"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>

              {/* 🟢 VIP JADOO: 2x2 Balanced Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                
                {/* 1. Location */}
                <div>
                  <label className="block text-xs font-bold uppercase text-[#777777] mb-2">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 text-[#777777]" size={18}/>
                    <input 
                      type="text" 
                      placeholder="e.g. Remote (PST)"
                      className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                    />
                  </div>
                </div>

                {/* 2. Job Type */}
                <div>
                  <label className="block text-xs font-bold uppercase text-[#777777] mb-2">Job Type</label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-4 text-[#777777]" size={18}/>
                    <select 
                      className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full appearance-none"
                      value={formData.jobType}
                      onChange={(e) => setFormData({...formData, jobType: e.target.value})}
                    >
                      {JOB_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </div>
                </div>

                {/* 3. Salary Range */}
                <div>
                  <label className="block text-xs font-bold uppercase text-[#777777] mb-2">Salary Range</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-4 text-[#777777]" size={18}/>
                    <input 
                      type="text" 
                      placeholder="e.g. $80k - $120k" 
                      className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full"
                      value={formData.salary}
                      onChange={(e) => setFormData({...formData, salary: e.target.value})}
                    />
                  </div>
                </div>

                {/* 4. Experience Level (NEW!) */}
                <div>
                  <label className="block text-xs font-bold uppercase text-[#777777] mb-2">Experience Level</label>
                  <div className="relative">
                    <Award className="absolute left-4 top-4 text-[#777777]" size={18}/>
                    <select 
                      className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full appearance-none"
                      value={formData.experience}
                      onChange={(e) => setFormData({...formData, experience: e.target.value})}
                    >
                      {EXP_LEVELS.map(level => <option key={level} value={level}>{level}</option>)}
                    </select>
                  </div>
                </div>
               </div>
               </div>
              </div>

          {/* SECTION 2: DESCRIPTION (UPGRADED PRO VERSION) */}
          <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 border-b border-[#dddddd] pb-4 relative z-10">
                <h2 className="text-xl font-bold text-black">
                  <div className="p-2 bg-[#eef4fb] rounded-lg text-pink- pink-600">
                    <FileText size={20}/> 
                  </div>
                  Job Description *
                </h2>
            </div>

            {/* Premium Editor Wrapper */}
            <div className="rounded overflow-hidden border-2 border-[#dddddd] focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 bg-white">
              <ReactQuill 
                theme="snow"
                value={formData.description}
                onChange={(value) => setFormData({...formData, description: value})}
                modules={modules}
                placeholder="Write a detailed job description. Mention responsibilities, requirements, and perks..."
                className="text-black"
              />
            </div>
            
            {/* Helper Text */}
            <p className="text-xs text-[#555555] mt-3 font-medium flex items-center gap-1 ml-1">
              💡 Tip: Use bullet points and headings to make the job appealing to candidates.
            </p>

          </div>
          {/* SECTION 2.5: SCREENING QUESTIONS (OPTIONAL) */}
          <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd] relative overflow-hidden">
            <h2 className="text-xl font-bold text-black mb-2">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#333333]">
                <HelpCircle size={20}/> 
              </div>
              Screening Questions <span className="text-[10px] font-bold bg-[#eef4fb] px-2 py-0.5 rounded text-[#555555] uppercase tracking-wider ml-1">Optional</span>
            </h2>
            <p className="text-sm text-[#555555] mb-6 border-b border-[#dddddd] pb-4">
              Ask specific questions to filter candidates (e.g. "How many years of Next.js experience do you have?").
            </p>

            {/* Input & Add Button */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <input 
                type="text" 
                placeholder="Type your question here..." 
                className="hs-input flex-1 text-black font-medium"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addQuestion(); } }}
              />
              <button 
                type="button"
                onClick={addQuestion}
                disabled={!newQuestion.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#eef4fb] text-[#0000cc] font-bold rounded hover:bg-[#eef4fb] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus size={18} /> Add
              </button>
            </div>

            {/* Questions List Display */}
            {formData.screeningQuestions.length > 0 && (
              <div className="space-y-3 animate-in fade-in">
                {formData.screeningQuestions.map((q, index) => (
                  <div key={index} className="flex items-start justify-between gap-4 p-4 rounded bg-white border border-[#dddddd] group">
                    <div className="flex gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#eef4fb] text-xs font-bold text-[#555555] shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <p className="text-sm font-medium text-[#333333]">
                        {q}
                      </p>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => removeQuestion(index)}
                      className="text-[#777777] hover:text-red-500 p-1"
                      title="Remove Question"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
         {/* SECTION 3: CATEGORIZATION (UPGRADED PRO VERSION) */}
          <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd] relative overflow-hidden">
            
            {/* Background Glow Effect */}

            <h2 className="text-xl font-bold text-black mb-6">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#333333]">
                <Layers size={20}/> 
              </div>
              Category & Skills *
            </h2>
            
            {/* 🌟 Premium Category Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 relative z-10">
              {Object.entries(CATEGORIES).map(([catName, data]) => {
                const Icon = (data as any).icon;
                const isSelected = formData.category === catName;
                
                return (
                  <button
                    key={catName} 
                    type="button"
                    onClick={() => setFormData({...formData, category: catName, tags: []})}
                    className={`relative flex flex-col items-center justify-center p-5 rounded border-2 group overflow-hidden${
                      isSelected 
                      ? 'bg-[#eef4fb] border-[#999999] transform -translate-y-1' 
                      : 'bg-white border-[#dddddd]'
                    }`}
                  >
                    {/* Selected Checkmark Indicator */}
                    {isSelected && (
                      <div className="absolute top-3 right-3 text-[#0000cc] animate-in zoom-in">
                        <CheckCircle size={16} strokeWidth={3} />
                      </div>
                    )}
                    
                    <Icon size={28} className={`mb-3${isSelected ? 'text-[#0000cc]' : 'text-[#777777] group-hover:text-indigo-500'}`}/>
                    <span className={`text-sm font-bold text-center${isSelected ? 'text-indigo-900' : 'text-[#555555]'}`}>
                      {catName}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* 🌟 Premium Skill Pills (Tags) */}
            {formData.category && (
              <div className="animate-in fade-in slide-in-from-bottom-4 bg-white p-6 rounded border border-[#dddddd]">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-sm font-bold uppercase text-[#555555] tracking-wider">
                    Select Core Skills
                  </label>
                  {/* Smart Counter */}
                  <span className={`text-xs font-bold px-3 py-1 rounded-full${formData.tags.length === 3 ? 'bg-[#eef4fb] text-[#008000]' : 'bg-[#eef4fb] text-[#555555]'}`}>
                    {formData.tags.length} / 3 Selected
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  {(CATEGORIES as any)[formData.category]?.sub?.map((tag: string) => {
                    const isSelected = formData.tags.includes(tag);
                    const isMaxReached = formData.tags.length >= 3;
                    const isDisabled = !isSelected && isMaxReached;

                    return (
                      <button
                        key={tag} 
                        type="button" 
                        onClick={() => toggleTag(tag)}
                        disabled={isDisabled}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold border-2${
                          isSelected 
                            ? 'bg-[#5cb85c] border-[#999999] text-white scale-[1.02]' 
                            : 'bg-white border-[#dddddd] text-[#555555]'
                        } ${isDisabled ? 'opacity-40 cursor-not-allowed hover:border-slate-200' : ''}`}
                      >
                        {tag} 
                        {isSelected && <CheckCircle size={16} className="animate-in zoom-in" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
          {/* SECTION 4: ⚙️ APPLICATION FORM SETTINGS (Greenhouse/Lever Style) */}
          <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 border-b border-[#dddddd] pb-4 relative z-10">
              <div>
                <h2 className="text-xl font-bold text-black">
                  <div className="p-2 bg-[#eef4fb] rounded-lg text-[#333333]">
                    <FileText size={20}/> 
                  </div>
                  Application Form Settings
                </h2>
                <p className="text-sm text-[#555555] mt-2 ml-1">
                  Customize what candidates see when they apply for this role.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Cover Letter Setting */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded border border-[#dddddd] bg-slate-50/50 hover:border-teal-200 gap-4">
                <div>
                  <h4 className="font-bold text-sm text-black">Cover Letter</h4>
                  <p className="text-[11px] text-[#555555]">Ask candidates to write a custom cover letter.</p>
                </div>
                <select 
                  className="hs-input text-xs font-bold text-[#333333] pl-3 pr-8 cursor-pointer"
                  value={formData.formConfig.coverLetter}
                  onChange={(e) => setFormData({
                    ...formData, 
                    formConfig: { ...formData.formConfig, coverLetter: e.target.value }
                  })}
                >
                  <option value="required">Required</option>
                  <option value="optional">Optional</option>
                  <option value="off">Off (Hidden)</option>
                </select>
              </div>

              {/* Portfolio Setting */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded border border-[#dddddd] bg-slate-50/50 hover:border-teal-200 gap-4">
                <div>
                  <h4 className="font-bold text-sm text-black">Portfolio / Website</h4>
                  <p className="text-[11px] text-[#555555]">Useful for design, dev, or writing roles.</p>
                </div>
                <select 
                  className="hs-input text-xs font-bold text-[#333333] pl-3 pr-8 cursor-pointer"
                  value={formData.formConfig.portfolio}
                  onChange={(e) => setFormData({
                    ...formData, 
                    formConfig: { ...formData.formConfig, portfolio: e.target.value }
                  })}
                >
                  <option value="required">Required</option>
                  <option value="optional">Optional</option>
                  <option value="off">Off (Hidden)</option>
                </select>
              </div>

              {/* LinkedIn Setting */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded border border-[#dddddd] bg-slate-50/50 hover:border-teal-200 gap-4">
                <div>
                  <h4 className="font-bold text-sm text-black">LinkedIn Profile</h4>
                  <p className="text-[11px] text-[#555555]">Link to candidate's professional profile.</p>
                </div>
                <select 
                  className="hs-input text-xs font-bold text-[#333333] pl-3 pr-8 cursor-pointer"
                  value={formData.formConfig.linkedin}
                  onChange={(e) => setFormData({
                    ...formData, 
                    formConfig: { ...formData.formConfig, linkedin: e.target.value }
                  })}
                >
                  <option value="required">Required</option>
                  <option value="optional">Optional</option>
                  <option value="off">Off (Hidden)</option>
                </select>
              </div>

            </div>
          </div>

          {/* 🟢 DYNAMIC Credit Warning Message */}
          <div className="bg-white p-4 rounded border border-[#dddddd] flex items-center gap-3 text-[#555555] text-sm font-medium mb-6">
            <Layers size={18} className="text-[#777777] shrink-0" /> 
            Posting this job will consume {isUrgentCheckbox ? <strong className="text-[#333333]">1 Urgent Credit</strong> : <strong className="text-[#0000cc]">1 Standard Credit</strong>} from your balance.
          </div>

          {/* SUBMIT BUTTON */}
          <div className="flex justify-end pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className={`px-8 py-4 text-black text-lg font-bold rounded flex items-center justify-center gap-3 disabled:opacity-70 w-full sm:w-auto${
                isUrgentCheckbox ? 'bg-[#f0ad4e] hover:bg-[#ec971f]' : 'bg-[#5cb85c] hover:bg-[#4cae4c]'
              }`}
            >
              {loading ? <Loader2 className="animate-spin" /> : (isUrgentCheckbox ? 'Post Urgent Job' : 'Post Job')}
            </button>
          </div>
          

        </form>
      )}
      {/* 🟢 VIP JADOO: REVIEW CONFIRMATION POPUP */}
      {showReviewPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in">
          <div className="bg-white rounded p-8 max-w-md w-full border border-[#dddddd] transform animate-in zoom-in-95 relative overflow-hidden">
            
            {/* Background warning glow */}

            <div className="flex flex-col items-center text-center relative z-10">
              <div className="w-16 h-16 bg-[#eef4fb] text-[#333333] rounded-full flex items-center justify-center mb-6">
                <AlertOctagon size={32} />
              </div>
              
              <h3 className="font-bold text-black mb-2">
                Review Before Posting
              </h3>
              
              <div className="bg-white border border-[#dddddd] rounded p-4 mb-6 text-sm text-[#555555] font-medium">
                <p className="mb-2">Are you sure the details are correct?</p>
                <p>
                  To maintain platform quality, the <strong className="text-black">Job Title</strong> and <strong className="text-black">Category</strong> will be <span className="text-red-500 font-bold">permanently locked</span> once posted.
                </p>
                
                {/* 🔗 Deep Link to the Blog Article */}
<Link 
  href="/blog/how-hireskys-ats-works#locked-fields" 
  target="_blank"
  className="inline-flex items-center justify-center gap-1.5 mt-4 px-4 py-2 bg-white border border-[#dddddd] rounded text-xs font-bold text-[#555555] hover:text-[#0000cc] hover:bg-[#eef4fb] group"
>
  <HelpCircle size={14} className="text-[#0000cc]" /> 
  <span>Learn why we lock these fields</span>
</Link>
              </div>
              
              <p className="text-xs text-[#777777] mb-6 font-bold uppercase tracking-wider">
                This will consume 1 Job Credit
              </p>

              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <button 
                  type="button"
                  onClick={() => setShowReviewPopup(false)}
                  className="flex-1 py-3.5 rounded font-bold text-[#555555] bg-white hover:bg-slate-200 border border-transparent"
                >
                  Edit Details
                </button>
                <button 
                  type="button"
                  onClick={confirmAndSubmit}
                  className="hs-btn-green flex-1 flex items-center justify-center gap-2"
                >
                  Confirm & Post
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
