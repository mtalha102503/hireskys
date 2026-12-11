"use client";
import { useState, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Navbar from '@/components/Navbar';
import dynamic from 'next/dynamic'; 
import { CATEGORIES } from '@/lib/categories'; 

// --- ICONS ---
import { 
  Briefcase, Globe, Link as LinkIcon, CheckCircle, 
  Layers, DollarSign, MapPin, Mail, FileText, Loader2, Clock, ArrowRight, ArrowLeft, Zap, Sparkles, Wand2, Lock, Unlock, UploadCloud, Building, X, Award, AtSign, Send
} from 'lucide-react';
import Link from 'next/link';

import 'react-quill-new/dist/quill.snow.css'; 

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship"];
const EXP_LEVELS = ["Not Specified", "Entry-Level", "Junior", "Mid-Level", "Senior", "Lead", "Executive"];

const modules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }], 
    ['bold', 'italic', 'underline', 'strike'], 
    [{ 'list': 'ordered'}, { 'list': 'bullet' }], 
    ['link', 'code-block', 'blockquote'], 
    ['clean'] 
  ],
};

const formats = [
  'header', 'bold', 'italic', 'underline', 'strike',
  'list', 'link', 'code-block', 'blockquote'
];

// 🎨 MAGIC COLOR EXTRACTOR FUNCTION
const getAverageColor = (dataUrl: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = dataUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) { resolve('#6366f1'); return; } 
      
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      try {
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let r = 0, g = 0, b = 0, count = 0;
        
        for (let i = 0; i < data.length; i += 40) {
          if (data[i + 3] > 0) { 
            r += data[i];
            g += data[i + 1];
            b += data[i + 2];
            count++;
          }
        }
        
        r = Math.floor(r / count);
        g = Math.floor(g / count);
        b = Math.floor(b / count);
        
        const hex = "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
        resolve(hex);
      } catch (e) {
        resolve('#6366f1'); 
      }
    };
  });
};

export default function PostJob() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // 🚀 NAYA: Multi-Step State
  const [currentStep, setCurrentStep] = useState(1);

  // 🪄 THE CONCIERGE STATES
  const [magicLink, setMagicLink] = useState('');
  const [isLocked, setIsLocked] = useState(false);

  // 🖼️ UPLOAD STATES
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // 🚀 VIP JADOO: Premium Add-ons States
  const [duration, setDuration] = useState(30);
  const [pinDays, setPinDays] = useState(0);
  const [brandColorPaid, setBrandColorPaid] = useState(false);
  const [newsletterPaid, setNewsletterPaid] = useState(false); // 👈 Nayi State

  // 💰 VIP JADOO: Dynamic Price Calculator for UI
  const totalPrice = 
    (duration === 60 ? 25 : 0) + 
    (pinDays === 3 ? 20 : pinDays === 7 ? 50 : pinDays === 30 ? 100 : 0) + 
    (brandColorPaid ? 20 : 0) +
    (newsletterPaid ? 50 : 0); // 👈 Email ka $50 add kar diya
  const [formData, setFormData] = useState({
    title: '',
    applicationLink: '', // 👈 Naya
    location: '',
    salary: '',
    jobType: 'Full-time',
    experienceLevel: 'Not Specified', // 👈 Naya
    description: '',
    category: '',
    tags: [] as string[],
    companyName: '',
    companyEmail: '',
    companyWebsite: '',
    companySocial: '', // 👈 Naya
    companyLogoUrl: '',
    brandColor: '#6366f1'
  });

  const handleMagicLock = () => {
    if (!magicLink) {
      alert("Bro, please paste a link first! 😅");
      return;
    }
    setIsLocked(true);
    window.scrollBy({ top: 300, behavior: 'smooth' });
  };

  const handleManualUnlock = () => {
    setIsLocked(false);
    setMagicLink('');
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, etc).');
      return;
    }

    setUploadingLogo(true);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const dataUrl = event.target?.result as string;
        const hexColor = await getAverageColor(dataUrl);
        setFormData(prev => ({ ...prev, brandColor: hexColor }));
      };
      reader.readAsDataURL(file);

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('company-logos') 
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('company-logos')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, companyLogoUrl: publicUrlData.publicUrl }));

    } catch (err: any) {
      console.error(err);
      alert("Error uploading logo: " + err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const removeLogo = () => {
    setFormData(prev => ({ ...prev, companyLogoUrl: '', brandColor: '#6366f1' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleTag = (tag: string) => {
    if (formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
    } else {
      if (formData.tags.length < 3) {
        setFormData({ ...formData, tags: [...formData.tags, tag] });
      }
    }
  };

  const handleNextStep = () => {
    if (!isLocked) {
      const isDescriptionEmpty = formData.description.replace(/<(.|\n)*?>/g, '').trim().length === 0;
      if (!formData.title || !formData.applicationLink || isDescriptionEmpty || !formData.category) {
        alert("Please fill Title, Application Link, Description, and select a Category! 😅");
        return;
      }
    }
    
    setCurrentStep(2);
    window.scrollTo(0, 0); 
  };

  const handlePrevStep = () => {
    setCurrentStep(1);
    window.scrollTo(0, 0);
  };

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.companyName || !formData.companyEmail) {
      alert("Company Name and Email are required! 😅");
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.from('job_submissions').insert([
        {
          magic_link: isLocked ? magicLink : null,
          title: isLocked ? null : formData.title,
          application_link: isLocked ? magicLink : formData.applicationLink,
          experience_level: formData.experienceLevel,
          description: isLocked ? null : formData.description,
          location: formData.location,
          salary_range: formData.salary,
          job_type: formData.jobType,
          category: isLocked ? null : formData.category, 
          tags: isLocked ? null : formData.tags,
          company_name: formData.companyName,
          company_email: formData.companyEmail,
          company_website: formData.companyWebsite,
          company_social: formData.companySocial,
          company_logo_url: formData.companyLogoUrl, 
          brand_color: formData.brandColor,          
          status: totalPrice > 0 ? 'awaiting_payment' : 'pending', // 👈 Status changed based on price
          duration: duration,
          pin_days: pinDays,
          has_brand_color: brandColorPaid,
          has_newsletter: newsletterPaid
        }
      ]).select(); // 👈 .select() add kiya taake humein ID wapis milay

      if (error) throw error;

      const newJobId = data[0].id;

      // 🚀 REDIRECT LOGIC
      if (totalPrice > 0) {
        // Gumroad par redirect karo with dynamic price and job_id
        const checkoutUrl = `https://hireskys.gumroad.com/l/nnxkg?price=${totalPrice}&job_id=${newJobId}&wanted=true`;
        window.location.href = checkoutUrl;
        return; // Function yahin rok do
      }

      // Agar Free (0$) hai toh normal success message dikhao
      setSuccess(true);
      setFormData({ 
        title: '', applicationLink: '', location: '', salary: '', jobType: 'Full-time', experienceLevel: 'Not Specified', description: '', 
        category: '', tags: [], companyName: '', companyEmail: '', companyWebsite: '', companySocial: '', companyLogoUrl: '', brandColor: '#6366f1'
      });
      setMagicLink('');
      setIsLocked(false);
      setCurrentStep(1); 
      setDuration(30); setPinDays(0); setBrandColorPaid(false);
      window.scrollTo(0, 0);

    } catch (error: any) {
      alert('Error submitting job: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-black pb-20">
       <Navbar />

      <style jsx global>{`
        .ql-toolbar.ql-snow { border-top-left-radius: 0.75rem; border-top-right-radius: 0.75rem; border-color: #e2e8f0; background-color: #f8fafc; }
        .ql-container.ql-snow { border-bottom-left-radius: 0.75rem; border-bottom-right-radius: 0.75rem; border-color: #e2e8f0; background-color: white; font-family: inherit; font-size: 1rem; }
        .ql-editor { min-height: 250px; }
        .dark .ql-toolbar.ql-snow { background-color: #1e293b; border-color: #334155; }
        .dark .ql-container.ql-snow { background-color: #0f172a; border-color: #334155; color: #e2e8f0; }
        .dark .ql-stroke { stroke: #94a3b8 !important; }
        .dark .ql-fill { fill: #94a3b8 !important; }
        .dark .ql-picker { color: #94a3b8 !important; }
      `}</style>

      <div className="container mx-auto px-4 py-12 max-w-3xl pt-24">
        
        {!success && (
          <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#eef4fb] text-[#008000] text-xs font-bold uppercase tracking-wider mb-4">
              <Sparkles size={14} /> 100% Free For Now
            </div>
            <h1 className="hs-h1 mb-4">
              Hire Elite <span className="">Remote Talent</span>
            </h1>
            
            {/* 🚀 STEP INDICATOR (WIZARD) */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <div className={`flex items-center gap-2 font-bold${currentStep === 1 ? 'text-[#0000cc]' : 'text-[#777777]'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm${currentStep === 1 ? 'bg-[#5cb85c] text-white' : 'bg-[#eef4fb]'}`}>1</div>
                Job Details
              </div>
              <div className="w-12 h-1 bg-[#eef4fb] rounded-full">
                <div className={`h-full bg-[#5cb85c] rounded-full${currentStep === 2 ? 'w-full' : 'w-0'}`}></div>
              </div>
              <div className={`flex items-center gap-2 font-bold${currentStep === 2 ? 'text-[#0000cc]' : 'text-[#777777]'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm${currentStep === 2 ? 'bg-[#5cb85c] text-white' : 'bg-[#eef4fb]'}`}>2</div>
                Company Profile
              </div>
            </div>

          </div>
        )}

        {success ? (
          <div className="bg-white p-10 rounded border border-emerald-200 text-center animate-in zoom-in-95">
            <div className="h-24 w-24 bg-[#eef4fb] text-[#008000] rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={48} />
            </div>
            <h2 className="text-xl font-bold text-black mb-3">Job Submitted Successfully! 🎉</h2>
            <p className="text-[#555555] mb-8 max-w-md mx-auto leading-relaxed text-lg">
              Your listing has been sent to our expert team. We will format it perfectly and make it live shortly!
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button 
                onClick={() => setSuccess(false)} 
                className="px-8 py-4 bg-white text-[#333333] rounded font-bold hover:bg-slate-200"
              >
                Submit Another Job
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-8">
            
            {/* =========================================================
                ===================== STEP 1 ==========================
                ========================================================= */}
            {currentStep === 1 && (
              <div className="animate-in fade-in slide-in-from-right-8">
                {/* 🪄 PHASE 0: THE MAGIC LINK BOX */}
                <div className={`p-6 md:p-8 rounded border${isLocked ? 'border-emerald-400' : 'border-[#999999]'}mb-8 relative overflow-hidden`}>
                  
                  <div className="relative z-10">
                    <h3 className="font-bold text-black mb-2">
                      <Wand2 size={24} className={isLocked ? 'text-[#008000]' : 'text-[#0000cc]'} />
                      {isLocked ? 'Magic Link Accepted! ✨' : 'Paste & Relax'}
                    </h3>
                    <p className="text-sm text-indigo-700/80 mb-5 font-medium">
                      {isLocked 
                        ? "We've locked the job details. Our expert team will manually extract and format your job post from this link." 
                        : "Save time! Paste your ATS link (Workable, Lever, Greenhouse) and we'll manually format everything for you."}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0000cc]" size={18}/>
                        <input 
                          type="url" 
                          placeholder="https://jobs.lever.co/your-company/..." 
                          className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium placeholder:text-[#777777]"
                          value={magicLink}
                          onChange={(e) => setMagicLink(e.target.value)}
                          readOnly={isLocked}
                        />
                      </div>
                      {!isLocked ? (
                        <button 
                          type="button"
                          onClick={handleMagicLock}
                          className="hs-btn-green flex items-center justify-center gap-2"
                        >
                          <Lock size={18} /> Lock Form
                        </button>
                      ) : (
                        <button 
                          type="button"
                          onClick={handleManualUnlock}
                          className="px-6 py-4 bg-[#eef4fb] hover:bg-slate-300 text-[#333333] font-bold rounded active:scale-95 flex items-center justify-center gap-2 min-w-[140px]"
                        >
                          <Unlock size={18} /> Edit Link
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* 🔒 WRAPPER FOR JOB DETAILS, DESCRIPTION & CATEGORY */}
                <div className="relative mb-8">
                  {isLocked && (
                    <div className="absolute inset-[-10px] bg-slate-50/60 z-20 rounded flex flex-col items-center justify-center border border-slate-200/50">
                      <div className="bg-white p-6 rounded text-center mb-4 border border-[#dddddd] animate-in zoom-in-95 max-w-sm">
                        <CheckCircle className="text-[#008000] w-16 h-16 mx-auto mb-4" />
                        <h3 className="font-bold text-black mb-2">We've Got This! 🚀</h3>
                        <p className="text-sm text-[#555555] mb-4 leading-relaxed">Our team will extract the title, description, and perfectly categorize this job from your link.</p>
                        <div className="bg-[#eef4fb] text-[#008000] px-4 py-2 rounded text-sm font-bold border border-emerald-200">
                          Move to Step 2 below ⬇️
                        </div>
                      </div>
                      <button 
                        type="button" 
                        onClick={handleManualUnlock}
                        className="text-sm font-bold text-[#0000cc] hover:underline flex items-center gap-1 bg-white/50 px-4 py-2 rounded-full"
                      >
                        <Unlock size={14} /> I want to write manually instead
                      </button>
                    </div>
                  )}

                  <div className={`space-y-6${isLocked ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
                    
                    {/* SECTION 1: JOB DETAILS */}
                    <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
                      <h2 className="text-xl font-bold text-black mb-6">
                        <div className="p-2 bg-[#eef4fb] rounded-lg text-[#0000cc]">
                          <Briefcase size={20}/> 
                        </div>
                        Job Details
                      </h2>

                      <div className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div>
                            <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Job Title {!isLocked && '*'}</label>
                            <input 
                              type="text" 
                              placeholder="e.g. Senior React Developer" 
                              className="hs-input w-full font-medium"
                              value={formData.title}
                              onChange={(e) => setFormData({...formData, title: e.target.value})}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase text-[#555555] mb-2">How to Apply (Link or Email) {!isLocked && '*'}</label>
                            <div className="relative">
                              <Send className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]" size={18}/>
                              <input 
                                type="text" 
                                placeholder="https://... or jobs@..." 
                                className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                                value={formData.applicationLink}
                                onChange={(e) => setFormData({...formData, applicationLink: e.target.value})}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                          <div>
                            <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Location</label>
                            <div className="relative">
                              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]" size={18}/>
                              <input 
                                type="text" 
                                placeholder="Worldwide"
                                className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-10 w-full font-medium"
                                value={formData.location}
                                onChange={(e) => setFormData({...formData, location: e.target.value})}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Job Type</label>
                            <div className="relative">
                              <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]" size={18}/>
                              <select 
                                className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-10 w-full appearance-none cursor-pointer font-medium"
                                value={formData.jobType}
                                onChange={(e) => setFormData({...formData, jobType: e.target.value})}
                              >
                                {JOB_TYPES.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          
                          {/* 🌟 NAYA: EXPERIENCE LEVEL */}
                          <div>
                            <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Experience</label>
                            <div className="relative">
                              <Award className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]" size={18}/>
                              <select 
                                className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-10 w-full appearance-none cursor-pointer font-medium"
                                value={formData.experienceLevel}
                                onChange={(e) => setFormData({...formData, experienceLevel: e.target.value})}
                              >
                                {EXP_LEVELS.map(level => (
                                    <option key={level} value={level}>{level}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Salary</label>
                            <div className="relative">
                              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]" size={18}/>
                              <input 
                                type="text" 
                                placeholder="$50k - $80k" 
                                className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-10 w-full font-medium"
                                value={formData.salary}
                                onChange={(e) => setFormData({...formData, salary: e.target.value})}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 2: DESCRIPTION */}
                    <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
                      <h2 className="text-xl font-bold text-black mb-6">
                        <div className="p-2 bg-[#eef4fb] rounded-lg text-[#333333]">
                          <FileText size={20}/> 
                        </div>
                        Job Description {!isLocked && '*'}
                      </h2>
                      <div className="rounded overflow-hidden border border-[#dddddd] focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
                          <ReactQuill 
                              theme="snow"
                              value={formData.description}
                              onChange={(value) => setFormData({...formData, description: value})}
                              modules={modules}
                              formats={formats}
                              placeholder="Describe the role responsibilities, requirements..."
                              readOnly={isLocked}
                          />
                      </div>
                    </div>

                    {/* SECTION 3: CATEGORY & SKILLS */}
                    <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
                      <h2 className="text-xl font-bold text-black mb-6">
                        <div className="p-2 bg-[#eef4fb] rounded-lg text-[#333333]">
                          <Layers size={20}/> 
                        </div>
                        Category & Skills {!isLocked && '*'}
                      </h2>

                      <div className="space-y-6">
                        <div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {Object.entries(CATEGORIES).map(([catName, data]) => {
                              const Icon = (data as any).icon;
                              const isSelected = formData.category === catName;
                              return (
                                <button
                                  key={catName}
                                  type="button"
                                  onClick={() => setFormData({...formData, category: catName, tags: []})}
                                  className={`flex flex-col items-center justify-center p-4 rounded border${
                                    isSelected 
                                      ? 'bg-[#5cb85c] text-white border-transparent scale-[1.02]' 
                                      : 'bg-white text-[#555555] border-[#dddddd] hover:bg-white'
                                  }`}
                                >
                                  <Icon size={24} className="mb-2"/>
                                  <span className="text-sm font-bold text-center">{catName}</span>
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {formData.category && (
                          <div className="animate-in fade-in slide-in-from-top-4">
                            <label className="block text-xs font-bold uppercase text-[#555555] mb-3">
                              Select Skills (Max 3)
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {CATEGORIES[formData.category as keyof typeof CATEGORIES].sub.map((tag) => {
                                const isSelected = formData.tags.includes(tag);
                                return (
                                  <button
                                    key={tag}
                                    type="button"
                                    onClick={() => toggleTag(tag)}
                                    className={`px-4 py-2 rounded-full text-sm font-bold border${
                                      isSelected
                                        ? 'bg-[#eef4fb] text-[#0000cc] border-[#999999]'
                                        : 'bg-white text-[#555555] border-[#dddddd] hover:border-slate-300'
                                    }`}
                                  >
                                    {tag} {isSelected && '✓'}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>

                {/* NEXT BUTTON */}
                <button 
                  type="button" 
                  onClick={handleNextStep}
                  className="hs-btn-green w-full flex items-center justify-center gap-3"
                >
                  Next: Company Profile <ArrowRight />
                </button>
              </div>
            )}

            {/* =========================================================
                ===================== STEP 2 ==========================
                ========================================================= */}
            {currentStep === 2 && (
              <div className="animate-in fade-in slide-in-from-right-8">
                {/* 🏢 SECTION 3: COMPANY DETAILS (PAGE 2) */}
                <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd] mb-8">
                  <h2 className="text-xl font-bold text-black mb-6">
                    <div className="p-2 bg-[#eef4fb] rounded-lg text-[#0000cc]">
                      <Building size={20}/> 
                    </div>
                    Company Profile
                  </h2>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Company Name *</label>
                        <div className="relative">
                          <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]" size={18}/>
                          <input 
                            type="text" 
                            placeholder="e.g. Acme Corp" 
                            className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                            value={formData.companyName}
                            onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Company Website</label>
                        <div className="relative">
                          <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]" size={18}/>
                          <input 
                            type="url" 
                            placeholder="https://acme.com" 
                            className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                            value={formData.companyWebsite}
                            onChange={(e) => setFormData({...formData, companyWebsite: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* 🌟 NAYA: COMPANY SOCIALS */}
                      <div>
                        <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Twitter / LinkedIn</label>
                        <div className="relative">
                          <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]" size={18}/>
                          <input 
                            type="text" 
                            placeholder="@company or linkedin.com/..." 
                            className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                            value={formData.companySocial}
                            onChange={(e) => setFormData({...formData, companySocial: e.target.value})}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Your Private Email * <span className="text-[#0000cc] font-normal normal-case">- Hidden from public</span></label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]" size={18}/>
                          <input 
                            type="email" 
                            placeholder="founder@acme.com" 
                            className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full font-medium"
                            value={formData.companyEmail}
                            onChange={(e) => setFormData({...formData, companyEmail: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* 🖼️ LOGO & BRAND COLOR EXTRACTOR */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[#dddddd]">
                      <div>
                        <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Company Logo</label>
                        
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          ref={fileInputRef}
                          onChange={handleLogoUpload}
                        />

                        {formData.companyLogoUrl ? (
                          <div className="relative border-2 border-[#dddddd] rounded p-2 flex items-center justify-center bg-white h-[88px] group">
                            <img src={formData.companyLogoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
                            <button 
                              type="button" 
                              onClick={removeLogo}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <button 
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploadingLogo}
                            className="w-full border-2 border-dashed border-[#dddddd] rounded p-4 flex flex-col items-center justify-center bg-white text-[#555555] hover:bg-[#eef4fb] h-[88px]"
                          >
                            {uploadingLogo ? (
                              <Loader2 size={24} className="animate-spin text-[#0000cc]" />
                            ) : (
                              <>
                                <UploadCloud size={24} className="mb-1 text-[#0000cc]"/>
                                <span className="text-sm font-bold text-[#333333]">Click to Upload Logo</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* 🎨 VIP JADOO: Locked Brand Color */}
                      <div>
                        <label className="block text-xs font-bold uppercase text-[#555555] mb-2">Brand Color <span className="font-normal normal-case text-[#0000cc]">(Auto-Extracted)</span></label>
                        <div className="flex items-center gap-3 h-[88px]">
                          
                          {/* Color Picker Box */}
                          <div className={`relative w-16 h-16 flex-shrink-0 rounded overflow-hidden border-2${brandColorPaid ? 'border-fuchsia-500' : 'border-[#dddddd] opacity-60'}`}>
                            <input 
                              type="color" 
                              value={formData.brandColor}
                              onChange={(e) => setFormData({...formData, brandColor: e.target.value})}
                              disabled={!brandColorPaid}
                              title={!brandColorPaid ? "Enable Premium Brand Color below to unlock" : "Pick your color"}
                              className={`absolute -top-2 -left-2 w-24 h-24 border-0 p-0${brandColorPaid ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                            />
                            {!brandColorPaid && (
                              <div className="absolute inset-0 bg-slate-900/10 flex items-center justify-center pointer-events-none">
                                <Lock size={16} className="text-[#555555]" />
                              </div>
                            )}
                          </div>

                          {/* Hex Code Display Box */}
                          <div className={`flex-1 p-4 rounded border text-sm font-bold font-mono flex items-center justify-between h-16${brandColorPaid ? 'bg-[#eef4fb] border-fuchsia-200 text-[#333333]' : 'bg-white border-[#dddddd] text-[#555555]'}`}>
                            {formData.brandColor.toUpperCase()}
                            {!brandColorPaid && <span className="text-[10px] text-[#777777] normal-case font-medium">Locked</span>}
                          </div>

                        </div>
                        
                      </div>
                    </div>
                  </div>
                  </div>
                {/* 🟢 VIP JADOO: Updated Green Info Box */}
                <div className="p-6 rounded border border-emerald-200 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left mb-6">
                  <div className="bg-[#eef4fb] p-3 rounded text-[#008000] flex-shrink-0">
   <CheckCircle size={28} strokeWidth={2.5} />
</div>
                  <div>
                     <h3 className="font-bold text-black">Basic Post is 100% Free 🚀</h3>
                     <p className="text-sm text-[#008000] mt-1.5 mb-4 font-medium leading-relaxed">
                       Your job will be listed on our board for 30 days. Want to hire 5x faster? Check out the optional premium boosts below.
                     </p>

                     <Link 
                       href="/blog/transparent-job-posting-refund-policy" 
                       target="_blank" 
                       className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded hover:bg-emerald-700 active:scale-95 w-max mx-auto sm:mx-0"
                     >
                        Read Transparency & Refund Policy <ArrowRight size={16} />
                     </Link>
                  </div>
                </div>
                {/* 🚀 VIP JADOO: BOOST YOUR JOB (UPSells) */}
                <div className="bg-white p-6 md:p-8 rounded border border-[#999999] mb-8 relative overflow-hidden">
                  
                  <h3 className="font-bold text-black mb-2">
                    <Zap className="text-[#333333] fill-amber-500" size={24} /> Boost Your Reach
                  </h3>
                  <p className="text-[#555555] text-sm mb-6 font-medium">Stand out from the crowd and hire 5x faster.</p>

                  <div className="space-y-4 relative z-10">
                    
                    {/* Duration Toggle */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white rounded border border-[#dddddd] hover:bg-[#eef4fb] cursor-pointer" onClick={() => setDuration(duration === 30 ? 60 : 30)}>
                      <div>
                        <h4 className="font-bold text-black text-sm">Extend Duration to 60 Days</h4>
                        <p className="text-xs text-[#555555] mt-1">Keep your job board active for twice as long.</p>
                      </div>
                      <div className="flex items-center gap-3 mt-3 sm:mt-0">
                        <span className="text-sm font-bold text-[#008000]">+$25</span>
                        <div className={`w-10 h-6 rounded-full p-1${duration === 60 ? 'bg-[#5cb85c]' : 'bg-[#eef4fb]'}`}>
                          <div className={`w-4 h-4 bg-white rounded-full${duration === 60 ? 'translate-x-4' : 'translate-x-0'}`}></div>
                        </div>
                      </div>
                    </div>

                    {/* Email Newsletter Blast Toggle */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white rounded border border-[#dddddd] hover:bg-[#eef4fb] cursor-pointer" onClick={() => setNewsletterPaid(!newsletterPaid)}>
                      <div>
                        <h4 className="font-bold text-black text-sm flex items-center gap-2">Blast to Talent Network <Mail size={14} className="text-[#0000cc]" /></h4>
                        <p className="text-xs text-[#555555] mt-1">Feature this job in our weekly email to 10,000+ remote workers.</p>
                      </div>
                      <div className="flex items-center gap-3 mt-3 sm:mt-0">
                        <span className="text-sm font-bold text-[#008000]">+$50</span>
                        <div className={`w-10 h-6 rounded-full p-1${newsletterPaid ? 'bg-[#5cb85c]' : 'bg-[#eef4fb]'}`}>
                          <div className={`w-4 h-4 bg-white rounded-full${newsletterPaid ? 'translate-x-4' : 'translate-x-0'}`}></div>
                        </div>
                      </div>
                    </div>

                    {/* Pin to Top Dropdown */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white rounded border border-[#dddddd]">
                      <div className="mb-3 sm:mb-0">
                        <h4 className="font-bold text-black text-sm">Pin to Top of the Board</h4>
                        <p className="text-xs text-[#555555] mt-1">Get 10x more views by staying at the #1 spot.</p>
                      </div>
                      <select 
                        className="hs-input text-black font-bold cursor-pointer"
                        value={pinDays}
                        onChange={(e) => setPinDays(Number(e.target.value))}
                      >
                        <option value={0}>Don't Pin</option>
                        <option value={3}>3 Days (+$20)</option>
                        <option value={7}>7 Days (+$50)</option>
                        <option value={30}>30 Days (+$100)</option>
                      </select>
                    </div>

                    {/* Brand Color Toggle */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white rounded border border-[#dddddd] hover:bg-[#eef4fb] cursor-pointer" onClick={() => setBrandColorPaid(!brandColorPaid)}>
                      <div>
                        <h4 className="font-bold text-black text-sm flex items-center gap-2">Enable Premium Brand Color <Sparkles size={14} className="text-[#333333]" /></h4>
                        <p className="text-xs text-[#555555] mt-1">Highlight your post with your extracted hex color.</p>
                      </div>
                      <div className="flex items-center gap-3 mt-3 sm:mt-0">
                        <span className="text-sm font-bold text-[#008000]">+$20</span>
                        <div className={`w-10 h-6 rounded-full p-1${brandColorPaid ? 'bg-fuchsia-500' : 'bg-[#eef4fb]'}`}>
                          <div className={`w-4 h-4 bg-white rounded-full${brandColorPaid ? 'translate-x-4' : 'translate-x-0'}`}></div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
                {/* 🚀 BUTTONS FOR STEP 2 */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <button 
                    type="button" 
                    onClick={handlePrevStep}
                    className="py-5 px-8 bg-[#eef4fb] text-[#333333] text-lg font-bold rounded hover:bg-slate-300 active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    <ArrowLeft size={20} /> Back
                  </button>

                  {/* 🚀 VIP JADOO: Dynamic Submit Button */}
                  <button 
                    type="submit" 
                    disabled={loading}
                    className={`flex-1 py-5 text-xl font-bold rounded active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed${
                      totalPrice > 0 
                        ? 'bg-[#5cb85c] hover:bg-[#4cae4c] text-white' 
                        : 'bg-white text-black hover:bg-slate-800'
                    }`}
                  >
                    {loading ? (
                      <><Loader2 className="animate-spin" /> Processing...</>
                    ) : totalPrice > 0 ? (
                      <>Proceed to Payment (${totalPrice}) <ArrowRight size={20} /></>
                    ) : (
                      <>Submit Job for Free <CheckCircle size={20} /></>
                    )}
                  </button>
                </div>
              </div>
            )}

          </form>
        )}
      </div>
    </div>
  );
}