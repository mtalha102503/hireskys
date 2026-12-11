"use client";

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useParams, useRouter } from 'next/navigation';
import { 
  Briefcase, Loader2, ArrowLeft, UploadCloud, 
  CheckCircle, FileText, Link as LinkIcon, User, Mail,Lock,
  Phone, Linkedin, MapPin, Globe, HelpCircle 
} from 'lucide-react';
import Link from 'next/link';

export default function ApplyPage() {
  const params = useParams();
  const router = useRouter();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Toggle State: false = Description, true = Form
  const [showForm, setShowForm] = useState(false); 
  
  // Scroll target ref
  const tabsRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    linkedinUrl: '',
    country: '',        
    city: '',           
    portfolioUrl: '',
    coverLetter: '',
    legalAuth: '',
    authorizedCountry: '',
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [countryOptions, setCountryOptions] = useState<string[]>([]);
  const [screeningAnswers, setScreeningAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    async function fetchJob() {
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .eq('slug', params.slug)
        .single();
        
      if (jobError || !jobData) {
        console.error("Job nahi mili:", jobError);
        setLoading(false);
        return;
      }

      if (jobData.source) {
        const { data: companyData } = await supabase
          .from('companies')
          .select('name, logo_url, slug')
          .ilike('name', jobData.source.trim())
          .limit(1)
          .maybeSingle(); 
          
        jobData.companies = companyData || { name: jobData.source, logo_url: null };
      }

      if (jobData.location) {
        const locString = jobData.location.trim();
        const match = locString.match(/Remote\s*\((.*?)\)/i);
        const extractedLoc = match ? match[1].trim() : locString.replace(/Remote/i, '').trim();

        const parsedCountries = extractedLoc
          .split(/[,&]|\band\b/i)
          .map((c: string) => c.trim())
          .filter(Boolean); 

        if (parsedCountries.length > 0) {
          setCountryOptions(parsedCountries); 
        }
      }

      if (jobData.screening_questions && jobData.screening_questions.length > 0) {
        const initialAnswers: Record<string, string> = {};
        jobData.screening_questions.forEach((q: string) => {
          initialAnswers[q] = '';
        });
        setScreeningAnswers(initialAnswers);
      }

      setJob(jobData);
      setLoading(false);
    }
    fetchJob();
  }, [params.slug]);

  let showLegalAuth = false;
  let legalAuthQuestion = "";

  if (job?.location) {
    const locString = job.location.trim();
    const match = locString.match(/Remote\s*\((.*?)\)/i);
    const extractedLoc = match ? match[1].trim() : locString.replace(/Remote/i, '').trim();
    const isGlobal = extractedLoc.toLowerCase() === 'global' || extractedLoc.toLowerCase() === 'anywhere' || extractedLoc === '';

    if (!isGlobal) {
      showLegalAuth = true;
      const isMultiple = extractedLoc.includes(',') || extractedLoc.includes('&') || extractedLoc.toLowerCase().includes(' and ');

      if (isMultiple) {
        legalAuthQuestion = `Are you located in any of these regions (${extractedLoc}) and legally authorized to work there? *`;
      } else {
        legalAuthQuestion = `Are you legally authorized to work in ${extractedLoc}? *`;
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    if (!resumeFile) {
      alert("Bro! Resume toh upload karo pehle! 📄");
      setSubmitting(false);
      return;
    }

    try {
      if (!job) throw new Error("Job not found");

      const fileExt = resumeFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `applications/${job.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('resumes')
        .upload(filePath, resumeFile);

      if (uploadError) throw new Error("Resume upload failed!");

      const { data: publicUrlData } = supabase.storage
        .from('resumes')
        .getPublicUrl(filePath);

      const realResumeUrl = publicUrlData.publicUrl;
      const candidateFullData = {
        city: formData.city,
        country: formData.country,
        linkedinUrl: formData.linkedinUrl,
        portfolioUrl: formData.portfolioUrl,
        coverLetter: formData.coverLetter,
        screeningAnswers: screeningAnswers
      };
      let aiScore = 50; // Default fallback score
      try {
        const aiRes = await fetch('/api/ai/match-score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobTitle: job.title,
            jobDescription: job.description,
            candidateData: candidateFullData
          })
        });
        const aiData = await aiRes.json();
        if (aiData.score) aiScore = aiData.score;
      } catch (e) {
        console.error("AI call failed, using default score", e);
      }

      // 🟢 AUTO-REJECT LOGIC (Strict 25% Rule)
      let finalStatus = 'New';
      if (aiScore <= 25) {
        finalStatus = 'Rejected';
      }
      // 3️⃣ Database mein Application Entry daalo
      const { error: appError } = await supabase
        .from('applications')
        .insert({
          job_id: job.id,
          // 🟢 VIP JADOO: Name aur Email add kar diye!
          full_name: formData.fullName, 
          email: formData.email,        
          cover_letter: formData.coverLetter,
          resume_url: realResumeUrl,
          portfolio_link: formData.portfolioUrl,
          phone: formData.phone, 
          linkedin_url: formData.linkedinUrl,
          country: formData.country, 
          city: formData.city, 
          legal_authorization: showLegalAuth ? formData.legalAuth : 'Not Required',
          status: finalStatus,
          authorized_country: formData.authorizedCountry,
          screening_answers: screeningAnswers,
          ai_match_score: aiScore

        });

      if (appError) throw appError;

      setSuccess(true);
      window.scrollTo(0, 0);

    } catch (error: any) {
      alert("Application failed: " + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex flex-col justify-center items-center gap-4 bg-white"><Loader2 className="animate-spin text-[#0000cc] w-10 h-10" /> <p className="text-[#555555] font-bold animate-pulse">Loading Application...</p></div>;
  }

  if (!job) {
    return <div className="min-h-screen flex justify-center items-center text-2xl font-bold text-black bg-white">Job Not Found 😢</div>;
  }
if (!job.ats_approved) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-white">
        <div className="bg-white p-10 rounded border border-orange-200 text-center max-w-lg w-full animate-in zoom-in-95">
          <div className="h-20 w-20 bg-[#eef4fb] text-[#333333] rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock size={40} />
          </div>
          <h2 className="text-xl font-bold text-black mb-3">Job Pending Review</h2>
          <p className="text-[#555555] mb-8 font-medium leading-relaxed">
            This job posting is currently under review by our Quality Assurance team. It will be open for applications as soon as it gets approved.
          </p>
          <Link href="/" className="inline-flex items-center justify-center px-6 py-3 bg-white text-[#333333] rounded font-bold hover:bg-slate-200">
            Explore Active Jobs
          </Link>
        </div>
      </div>
    );
  }
  // 🟢 VIP JADOO: Job se config nikalo (Agar na ho tou default set kardo)
  const formConfig = job.form_config || {
    linkedin: 'required',
    portfolio: 'optional',
    coverLetter: 'optional'
  };

  return (
    <div className="min-h-screen bg-white animate-in fade-in">
      
      {/* 🟢 NAVBAR (Removed Back to Description button) */}
      <header className="bg-white border-b border-[#dddddd] px-6 py-4 sticky top-0 z-50">
        <div className="hs-wrap flex items-center justify-between">
          <div className="flex flex-col">
            <Link href="/" className="flex items-center gap-2.5 hover:opacity-80">
              <img src="/logo2.png" alt="HireSkys Logo" className="h-8 object-contain" />
              <span className="text-2xl font-bold text-black tracking-tight">HireSkys</span>
            </Link>
            <div className="flex items-center gap-1.5 mt-1 text-[10px] font-bold uppercase tracking-widest text-[#0000cc] ml-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5cb85c] animate-pulse"></span>
              Secure Application
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="py-10 px-4">
        <div className="hs-wrap">
          
          {success ? (
          <div className="bg-white p-12 rounded border border-emerald-200 text-center animate-in zoom-in-95">
            <div className="h-24 w-24 bg-[#eef4fb] text-[#008000] rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={48} />
            </div>
            <h2 className="text-xl font-bold text-black mb-4">Application Submitted! 🎉</h2>
            <p className="text-[#555555] mb-8 max-w-md mx-auto text-lg">
              Great job! Your profile has been sent to the employer. We'll notify you when they review it.
            </p>
            <Link href="/" className="hs-btn-green">
              Explore More Jobs
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded border border-[#dddddd] overflow-hidden">
            
            {/* 🎨 CENTRAL ELITE HEADER (One Time Render) */}
            <div className="p-8 md:p-12 border-b border-[#dddddd] bg-white flex flex-col items-center text-center">
              <Link 
                href={`/companies/${job.companies?.slug || (job.source || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')}`}
                className="w-24 h-24 bg-white rounded flex items-center justify-center border-2 border-[#dddddd] mb-6 group overflow-hidden cursor-pointer"
              >
                {job.companies && job.companies.logo_url ? (
                  <img src={job.companies.logo_url} alt={`${job.companies.name} Logo`} className="w-16 h-16 object-contain p-2" />
                ) : (
                  <div className="w-full h-full bg-[#eef4fb] flex items-center justify-center">
                    <span className="text-2xl font-bold text-[#0000cc] uppercase">
                      {job.source ? job.source.charAt(0) : (job.companies?.name ? job.companies.name.charAt(0) : 'C')}
                    </span>
                  </div>
                )}
              </Link>

              <div className="flex flex-col items-center text-center mt-2">
                <h1 className="hs-h1 mb-4">
                  {job.title}
                </h1>
                
                <div className="flex flex-col items-center justify-center">
                  <span className="text-sm md:text-base text-[#555555] font-semibold mb-1 uppercase tracking-wider">
                    Applying for a role at
                  </span>
                  <Link 
                    href={`/companies/${job.companies?.slug || (job.source || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')}`}
                    className="text-2xl md:text-3xl text-[#0000cc] font-bold hover:text-[#0000cc] hover:underline cursor-pointer"
                  >
                    {job.companies?.name || job.source || 'Company'}
                  </Link>
                </div>
              </div>
            </div>

            {/* 🟢 ASHBY STYLE TOGGLE TABS */}
            <div ref={tabsRef} className="flex border-b border-[#dddddd] bg-slate-50/50">
              <button 
                onClick={() => setShowForm(false)}
                className={`flex-1 py-5 text-sm md:text-base font-bold uppercase tracking-wide border-b-2${
                  !showForm 
                  ? 'border-[#999999] text-[#0000cc] bg-white' 
                  : 'border-transparent text-[#555555] hover:text-slate-700'
                }`}
              >
                Job Description
              </button>
              <button 
                onClick={() => setShowForm(true)}
                className={`flex-1 py-5 text-sm md:text-base font-bold uppercase tracking-wide border-b-2${
                  showForm 
                  ? 'border-[#999999] text-[#0000cc] bg-white' 
                  : 'border-transparent text-[#555555] hover:text-slate-700'
                }`}
              >
                Application Form
              </button>
            </div>

            {/* CONTENT AREA */}
            {!showForm ? (
              // 📝 PREMIUM DESCRIPTION VIEW
              <div className="p-8 md:p-12 animate-in fade-in slide-in-from-bottom-4">
                
                <div className="job-content max-w-none mb-12 break-words w-full"
                  dangerouslySetInnerHTML={{ __html: job.description }} 
                />
                
                {/* Apply Action at Bottom of Description */}
                <div className="flex justify-center pt-10 border-t border-[#dddddd]">
                  <button 
                    onClick={() => {
                      setShowForm(true);
                      // Scroll to tabs smoothly
                      tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="hs-btn-green w-full"
                  >
                    Start Application
                  </button>
                </div>

              </div>
            ) : (
              // 📑 FORM VIEW (No redundant headers)
              <div className="animate-in fade-in slide-in-from-right-8">
                <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-8">
                  
                  {/* Row 1: Name & Email */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Full Name *</label>
                      <div className="relative">
                        <User className="absolute left-4 top-4 text-[#777777]" size={18}/>
                        <input 
                          type="text" required
                          placeholder="John Doe" 
                          className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                          value={formData.fullName}
                          onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Email Address *</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-4 text-[#777777]" size={18}/>
                        <input 
                          type="email" required
                          placeholder="john@example.com" 
                          className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Phone & LinkedIn (Required) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Phone / WhatsApp *</label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-4 text-[#777777]" size={18}/>
                        <input 
                          type="tel" required
                          placeholder="+1 (555) 000-0000" 
                          className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        />
                      </div>
                    </div>

                    <div>
                     {/* 🟢 LinkedIn Profile (Dynamic) */}
                    {formConfig.linkedin !== 'off' && (
                      <div>
                        <label className="block text-xs font-bold uppercase text-[#555555] mb-2 flex items-center justify-between">
                          <span>LinkedIn Profile {formConfig.linkedin === 'required' && <span className="text-red-500">*</span>}</span>
                          {formConfig.linkedin === 'optional' && <span className="text-[10px] font-bold bg-[#eef4fb] px-2 py-0.5 rounded text-[#555555]">Optional</span>}
                        </label>
                        <div className="relative">
                          <Linkedin className="absolute left-4 top-4 text-[#777777]" size={18}/>
                          <input 
                            type="url" 
                            required={formConfig.linkedin === 'required'}
                            placeholder="https://linkedin.com/in/yourprofile" 
                            className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                            value={formData.linkedinUrl}
                            onChange={(e) => setFormData({...formData, linkedinUrl: e.target.value})}
                          />
                        </div>
                      </div>
                    )}
                    </div>
                  </div>

                  {/* Row 3: Country & City (Required) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Country of Residence *</label>
                      <div className="relative">
                        <Globe className="absolute left-4 top-4 text-[#777777]" size={18}/>
                        <input 
                          type="text" required
                          placeholder="e.g. United States" 
                          className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                          value={formData.country}
                          onChange={(e) => setFormData({...formData, country: e.target.value})}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-[#555555] mb-2">City of Residence *</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-4 text-[#777777]" size={18}/>
                        <input 
                          type="text" required
                          placeholder="e.g. New York" 
                          className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                          value={formData.city}
                          onChange={(e) => setFormData({...formData, city: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 📁 Upload Resume UI */}
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Resume / CV *</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()} 
                      className={`border-2 border-dashed rounded p-8 text-center cursor-pointer group${resumeFile ? 'border-[#999999] bg-[#eef4fb]' : 'border-[#dddddd] hover:bg-[#eef4fb]'}`}
                    >
                      {resumeFile ? (
                        <div className="flex flex-col items-center animate-in zoom-in">
                          <FileText className="text-[#0000cc] mb-2" size={40} />
                          <p className="font-bold text-[#333333]">{resumeFile.name}</p>
                          <p className="text-xs text-[#555555] font-medium mt-1">{(resumeFile.size / 1024 / 1024).toFixed(2)} MB • Click to change</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center">
                          <UploadCloud size={40} className="text-[#777777] group-hover:text-indigo-500 mb-3 group-hover:-translate-y-1" />
                          <p className="text-sm font-bold text-[#333333] mb-1">Click to upload or drag and drop</p>
                          <p className="text-xs text-[#555555] font-medium">PDF, DOCX up to 5MB</p>
                        </div>
                      )}
                      <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.doc,.docx" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} />
                    </div>
                  </div>

                  {/* Row 4: Portfolio & Dynamic Smart Legal Auth */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start mt-8 pt-8 border-t border-[#dddddd] relative z-20">
                    
                    <div>
                      {/* 🟢 Portfolio Link (Dynamic) */}
                    {formConfig.portfolio !== 'off' && (
                      <div>
                        <label className="block text-xs font-bold uppercase text-[#555555] mb-2 flex items-center justify-between leading-none">
                          <span>Portfolio / Website {formConfig.portfolio === 'required' && <span className="text-red-500">*</span>}</span>
                          {formConfig.portfolio === 'optional' && <span className="text-[10px] font-bold bg-[#eef4fb] px-2 py-0.5 rounded text-[#555555]">Optional</span>}
                        </label>
                        <div className="relative">
                          <LinkIcon className="absolute left-4 top-4 text-[#777777]" size={18}/>
                          <input 
                            type="url" 
                            required={formConfig.portfolio === 'required'}
                            placeholder="https://github.com/yourprofile" 
                            className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                            value={formData.portfolioUrl}
                            onChange={(e) => setFormData({...formData, portfolioUrl: e.target.value})}
                          />
                        </div>
                      </div>
                    )}
                    </div>

                    {showLegalAuth && (
                      <div className="space-y-6"> 
                        <div className="animate-in fade-in slide-in-from-right-4">
                          <label className="block text-[11px] font-bold uppercase text-[#555555] mb-2 leading-relaxed">
                            {legalAuthQuestion}
                          </label>
                          <select 
                            className={`w-full p-3.5 rounded bg-[#eef4fb] border border-[#999999] outline-none focus:border-[#0000cc] font-bold cursor-pointer appearance-none${formData.legalAuth === '' ? 'text-[#0000cc]' : 'text-black'}`}
                            value={formData.legalAuth}
                            onChange={(e) => setFormData({...formData, legalAuth: e.target.value, authorizedCountry: ''})} 
                            required
                          >
                            <option value="" disabled>Select...</option>
                            <option value="Yes">Yes, I am authorized</option>
                            <option value="No">No, I require sponsorship</option>
                          </select>
                        </div>

                        {countryOptions.length > 1 && formData.legalAuth === 'Yes' && (
                          <div className="animate-in fade-in zoom-in bg-white p-5 rounded border-2 border-[#999999] relative z-10">
                            <label className="block text-sm font-bold text-black mb-3">
                              In which country are you authorized? *
                            </label>
                            <div className="relative">
                              <MapPin className="absolute left-4 top-4 text-[#0000cc]" size={18} />
                              <select 
                                className={`w-full pl-12 p-3.5 rounded bg-[#eef4fb] border border-[#999999] outline-none focus:border-[#0000cc] font-bold cursor-pointer appearance-none${formData.authorizedCountry === '' ? 'text-[#0000cc]' : 'text-black'}`}
                                value={formData.authorizedCountry}
                                onChange={(e) => setFormData({...formData, authorizedCountry: e.target.value})}
                                required
                              >
                                <option value="" disabled>Select Country...</option>
                                {countryOptions.map(country => (
                                  <option key={country} value={country}>{country}</option>
                                ))}
                              </select>
                            </div>
                            <p className="text-[10px] text-[#555555] mt-2 font-medium">Please select your primary work authorization country.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Employer Screening Questions */}
                  {job.screening_questions && job.screening_questions.length > 0 && (
                    <div className="pt-6 border-t border-[#dddddd]">
                      <label className="block text-sm font-bold uppercase text-black mb-6 flex items-center gap-2">
                        <div className="p-1.5 bg-[#eef4fb] rounded-lg text-[#333333]">
                          <HelpCircle size={16} />
                        </div>
                        Employer Questions
                      </label>
                      
                      <div className="space-y-6">
                        {job.screening_questions.map((question: string, index: number) => (
                          <div key={index} className="animate-in fade-in bg-slate-50/50 p-5 rounded border border-[#dddddd]">
                            <label className="block text-[13px] font-bold text-[#333333] mb-3 leading-relaxed">
                              {question} <span className="text-red-500">*</span>
                            </label>
                            <textarea
                              required
                              placeholder="Type your answer here..."
                              className="border border-[#999999] rounded px-3 py-2 w-full bg-white text-black text-black font-medium min-h-[100px] resize-y custom-scrollbar"
                              value={screeningAnswers[question] || ''}
                              onChange={(e) => setScreeningAnswers({...screeningAnswers, [question]: e.target.value})}
                            ></textarea>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cover Letter */}
                  <div>
                    {/* 🟢 Cover Letter (Dynamic) */}
                  {formConfig.coverLetter !== 'off' && (
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#555555] mb-2 flex items-center justify-between">
                        <span>Cover Letter {formConfig.coverLetter === 'required' && <span className="text-red-500">*</span>}</span>
                        {formConfig.coverLetter === 'optional' && <span className="text-[10px] font-bold bg-[#eef4fb] px-2 py-0.5 rounded text-[#555555]">Optional</span>}
                      </label>
                      <div className="relative">
                        <textarea 
                          required={formConfig.coverLetter === 'required'}
                          placeholder="Tell the employer why you're a great fit..." 
                          className="border border-[#999999] rounded px-3 py-2 w-full bg-white text-black text-black font-medium min-h-[140px] resize-none custom-scrollbar"
                          value={formData.coverLetter}
                          onChange={(e) => setFormData({...formData, coverLetter: e.target.value})}
                        ></textarea>
                      </div>
                    </div>
                  )}
                  </div>

                  {/* Terms Checkbox */}
                  <div className="pt-6 border-t border-[#dddddd]">
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <div className="relative flex items-center justify-center mt-0.5">
                        <input 
                          type="checkbox" 
                          required
                          checked={termsAccepted}
                          onChange={(e) => setTermsAccepted(e.target.checked)}
                          className="peer appearance-none w-5 h-5 border-2 border-[#dddddd] rounded-md checked:bg-[#5cb85c] checked:border-[#5cb85c] cursor-pointer"
                        />
                        <CheckCircle size={14} className="text-black absolute opacity-0 peer-checked:opacity-100 pointer-events-none" strokeWidth={3} />
                      </div>
                      <span className="text-sm text-[#555555] leading-relaxed font-medium">
                        I acknowledge that my application data will be processed in accordance with HireSkys's <Link href="/privacy" className="text-[#0000cc] hover:underline">Privacy Policy</Link> and <Link href="/terms" className="text-[#0000cc] hover:underline">Terms of Service</Link>.
                      </span>
                    </label>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button 
                      type="submit" 
                      disabled={submitting || !termsAccepted}
                      className="hs-btn-green flex items-center justify-center gap-3 disabled:opacity-50 disabled:hover:translate-y-0 disabled:cursor-not-allowed w-full"
                    >
                      {submitting ? <Loader2 className="animate-spin" /> : 'Submit Application'}
                    </button>
                  </div>

                </form>
              </div> 
            )} 
          </div> 
        )} 
        </div>
      </div>
    </div>
  );
}