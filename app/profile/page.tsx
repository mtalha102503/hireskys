"use client";

/**
 * 💎 PREMIUM PROFILE EDITING SUITE (FINAL V2)
 * ------------------------------------------------
 * Includes critical fixes for:
 * - Unique Username Handling
 * - Storage Cleanup
 * - Date Parsing
 * - Skill Filtering
 */

import { useEffect, useState, useRef, Suspense } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import LocationInput from '@/components/LocationInput';
import { CATEGORIES } from '@/lib/categories';
import Link from 'next/link';
import { 
  Save, LogOut, Upload, Plus, Trash2, X, ChevronDown, ChevronUp,
  GraduationCap, Link as LinkIcon, User, MapPin, Briefcase, Code, 
  FolderGit, FileText, CheckCircle, Eye, DollarSign, Heart, ExternalLink,
  Zap, Play, Trophy, AlertTriangle, Star, Award, Mail, Phone, AtSign, 
  Calendar, Globe, Shield, Sparkles, Layout, Layers, Search, Loader2
} from 'lucide-react';

// --- HELPER COMPONENT: PREMIUM INPUT FIELD ---
const PremiumInput = ({ 
  label, 
  icon: Icon, 
  value, 
  onChange, 
  placeholder, 
  type = "text",
  disabled = false,
  className = ""
}: any) => (
  <div className={`group relative${className}`}>
    <label className="text-[11px] uppercase tracking-wider font-bold text-[#777777] mb-1.5 flex items-center gap-1.5 group-focus-within:text-indigo-500">
      {label}
    </label>
    <div className={`relative flex items-center bg-white border border-[#dddddd] rounded group-focus-within:border-indigo-500 group-focus-within:ring-4 group-focus-within:ring-indigo-500/10 group-hover:border-slate-300${disabled ? 'opacity-60 cursor-not-allowed bg-white' : ''}
    `}>
      {Icon && (
        <div className="pl-3.5 text-[#777777] group-focus-within:text-indigo-500">
          <Icon size={16} />
        </div>
      )}
      <input 
        type={type} 
        value={value} 
        onChange={onChange} 
        disabled={disabled}
        className={`w-full bg-transparent p-3 text-sm font-medium text-black placeholder:text-[#777777] outline-none${!Icon ? 'pl-3.5' : 'pl-2.5'}
        `}
        placeholder={placeholder} 
      />
    </div>
  </div>
);

// --- HELPER COMPONENT: SECTION HEADER ---
const SectionHeader = ({ title, subtitle, icon: Icon, action }: any) => (
  <div className="flex justify-between items-end mb-6 pb-4 border-b border-[#dddddd]">
    <div>
      <h2 className="text-xl font-bold text-black">
        {Icon && <span className="p-2 bg-[#eef4fb] rounded-lg text-[#0000cc]"><Icon size={20}/></span>}
        {title}
      </h2>
      {subtitle && <p className="text-sm text-[#555555] mt-1 pl-[3.25rem]">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // --- STATE MANAGEMENT ---
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [skillSearch, setSkillSearch] = useState(''); // 🔍 Added for search

  // --- UI STATES ---
  const [activeTab, setActiveTab] = useState<'details' | 'portfolio' | 'experience' | 'saved'>('details');
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [skillRatings, setSkillRatings] = useState<Record<string, number>>({}); 

  // --- FORM DATA ---
  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    email: '',
    whatsapp: '',
    birth_date: '',
    bio: '',
    location: '',
    city: '',
    state: '',
    country: '',
    postal_code: '',
    hourly_rate: '',
    avatar_url: '',
    resume_url: '',
    is_available: true,
    skills: [] as string[],
    education: [] as { school: string; degree: string; year: string }[],
    custom_links: [] as { label: string; url: string }[],
    projects: [] as { title: string; desc: string; link: string; role: string }[],
    experience: [] as { company: string; role: string; year: string; desc: string }[]
  });

  // --- EFFECTS ---
  useEffect(() => {
    getProfile();
  }, []);

  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && ['details', 'portfolio', 'experience', 'saved'].includes(tabFromUrl)) {
        setActiveTab(tabFromUrl as any);
    }
  }, [searchParams]);

  useEffect(() => {
    if (activeTab === 'saved' && user) {
        fetchSavedJobs();
    }
  }, [activeTab]);

  // --- CORE FUNCTIONS ---
  async function getProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/login'); return; }
    setUser(user);

    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    
    if (data || user) {
      let currentUsername = data?.username || user.user_metadata?.username || '';

      if (!currentUsername) {
          const baseName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'user';
          const randomNum = Math.floor(100 + Math.random() * 900);
          
          currentUsername = baseName
            .toLowerCase()
            .trim()
            .replace(/\s+/g, '_')
            .replace(/[^a-z0-9_]/g, '')
            + '_' + randomNum;
      }

      setFormData({
        full_name: data?.full_name || user.user_metadata?.full_name || '',
        username: currentUsername,
        whatsapp: data?.whatsapp || user.user_metadata?.whatsapp || '',
        email: user.email || '', 
        birth_date: data?.birth_date || '',
        bio: data?.bio || '',
        location: data?.location || '',
        city: data?.city || '',
        state: data?.state || '',
        country: data?.country || '',
        postal_code: data?.postal_code || '',
        hourly_rate: data?.hourly_rate || '',
        avatar_url: data?.avatar_url || '',
        resume_url: data?.resume_url || '',
        is_available: data?.is_available ?? true,
        skills: data?.skills || [],
        education: data?.education || [],
        custom_links: data?.custom_links || [],
        projects: data?.projects || [],
        experience: data?.experience || []
      });
    }
    setLoading(false);
  }

  const startTest = async (skill: string) => {
    const { error } = await supabase.from('user_skills').upsert({
        user_id: user.id,
        skill_name: skill,
        proficiency_score: 3 
    }, { onConflict: 'user_id, skill_name' });
    if (!error) router.push(`/test/${encodeURIComponent(skill)}`);
  };

  const viewCertificate = (skill: string) => {
      router.push(`/test/${encodeURIComponent(skill)}`); 
  }

  async function fetchSavedJobs() {
      const { data: savedIds } = await supabase.from('saved_jobs').select('job_id').eq('user_id', user.id);
      if (savedIds && savedIds.length > 0) {
          const ids = savedIds.map(item => item.job_id);
          const { data: jobs } = await supabase.from('jobs').select('*').in('id', ids);
          setSavedJobs(jobs || []);
      } else {
          setSavedJobs([]);
      }
  }

  async function unsaveJob(jobId: number) {
      setSavedJobs(savedJobs.filter(job => job.id !== jobId));
      await supabase.from('saved_jobs').delete().match({ user_id: user.id, job_id: jobId });
  }

  const uploadAvatar = async (event: any) => {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) return;
      
      const file = event.target.files[0];
      
      // 🛠️ FIX: Delete old avatar first
      if (formData.avatar_url) {
          const oldFileName = formData.avatar_url.split('/').pop(); 
          if (oldFileName) {
              await supabase.storage.from('avatars').remove([oldFileName]);
          }
      }

      const fileName = `${user.id}-${Math.random()}.${file.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('avatars').upload(fileName, file);
      
      if (error) throw error;
      
      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
      setFormData({ ...formData, avatar_url: data.publicUrl });
      
    } catch (error) {
      alert('Error uploading image!');
    } finally {
      setUploading(false);
    }
  };

  const uploadResume = async (event: any) => {
    try {
        setResumeUploading(true);
        if (!event.target.files || event.target.files.length === 0) return;
        
        const file = event.target.files[0];
        const fileName = `resume-${user.id}-${Math.random()}.pdf`;
        
        const { error } = await supabase.storage.from('avatars').upload(fileName, file); 
        if (error) throw error;
        
        const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
        setFormData({ ...formData, resume_url: data.publicUrl });
    } catch (error) {
        alert('Error uploading resume!');
    } finally {
        setResumeUploading(false);
    }
  };

  const toggleSkill = (skill: string) => {
    if (formData.skills.includes(skill)) {
      setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
    } else {
      setFormData({ ...formData, skills: [...formData.skills, skill] });
    }
  };

  const addItem = (field: 'projects' | 'experience' | 'education' | 'custom_links', item: any) => {
    setFormData({ ...formData, [field]: [...formData[field], item] });
  };
  const removeItem = (field: 'projects' | 'experience' | 'education' | 'custom_links', index: number) => {
    const newArr = [...formData[field]];
    newArr.splice(index, 1);
    setFormData({ ...formData, [field]: newArr });
  };
  const updateItem = (field: 'projects' | 'experience' | 'education' | 'custom_links', index: number, key: string, value: string) => {
    const newArr = [...formData[field]] as any[];
    newArr[index][key] = value;
    setFormData({ ...formData, [field]: newArr });
  };

  const updateProfile = async () => {
    setSaving(true);
    setMsg('');
    const { error } = await supabase.from('profiles').update({
        full_name: formData.full_name,
        username: formData.username,
        whatsapp: formData.whatsapp,
        birth_date: formData.birth_date,
        bio: formData.bio,
        location: formData.location,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        postal_code: formData.postal_code,
        hourly_rate: formData.hourly_rate,
        avatar_url: formData.avatar_url,
        resume_url: formData.resume_url,
        is_available: formData.is_available,
        skills: formData.skills,
        education: formData.education,
        custom_links: formData.custom_links,
        projects: formData.projects,
        experience: formData.experience,
        updated_at: new Date().toISOString(),
    }).eq('id', user.id);
    
    setSaving(false);
    if (error) {
      // 🛠️ FIX: Handle Unique Username Error
      if (error.code === '23505') { 
         alert("⚠️ Username already taken! Please choose a different one.");
      } else {
         alert(`Error: ${error.message}`);
      }
    } else {
      setMsg('Profile Updated Successfully!');
      setTimeout(() => setMsg(''), 3000);
    }
  };
useEffect(() => {
  const checkOnboardingStatus = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
       router.push('/login');
       return;
    }
    
    const { data: profile } = await supabase
      .from('profiles')
      .select('*') // 👈 Ab sirf 'is_onboarded' nahi, saara data chahiye check karne ke liye
      .eq('id', user.id)
      .single();

    // 🛑 LOGIC CHECK: Flag False hai YA Zaroori data missing hai?
    const isProfileIncomplete = 
        !profile?.is_onboarded || 
        !profile?.resume_url || 
        !profile?.experience_level ||
        !profile?.bio; 

    if (isProfileIncomplete) {
      router.push('/onboarding');
    } else {
      setLoading(false);
    }
  };
  checkOnboardingStatus();
}, []);

  return (
    <div className="min-h-screen bg-white font-sans text-black">
      <Navbar />

      {/* --- BACKGROUND DECORATION --- */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
      </div>

      <div className="py-8 lg:py-12 hs-wrap relative z-10">
        
        {/* --- 1. HEADER AREA (PREMIUM) --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
            <div>
                <h1 className="hs-h1 mb-2">
                    Studio Settings
                </h1>
                <p className="text-lg text-[#555555] font-medium flex items-center gap-2">
                    <Sparkles size={18} className="text-[#333333]"/>
                    Manage your professional presence and portfolio.
                </p>
            </div>
            <div className="flex flex-wrap gap-3">
                <Link 
                    href={`/p/${formData.username}`} 
                    className="group relative overflow-hidden px-6 py-3 bg-white border border-[#dddddd] rounded text-[#333333] font-bold text-sm"
                >
                    <span className="relative z-10 flex items-center gap-2">
                        <ExternalLink size={18} /> View Public Profile
                    </span>
                </Link>
                
                <button 
                    onClick={async () => { await supabase.auth.signOut(); router.push('/'); }} 
                    className="px-6 py-3 bg-[#eef4fb] border border-red-100 text-red-600 rounded font-bold text-sm hover:bg-red-100 flex items-center gap-2"
                >
                    <LogOut size={18}/> Sign Out
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            
            {/* --- 2. LEFT SIDEBAR (STICKY & POWERFUL) --- */}
            <div className="lg:col-span-4 space-y-8">
                
                {/* IDENTITY CARD */}
                <div className="bg-white rounded p-8 border border-slate-200/60 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2" />
                    
                    {/* AVATAR UPLOADER */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="relative group mb-4">
                            <div className="w-36 h-36 rounded-full p-1">
                                {formData.avatar_url ? (
                                    <img src={formData.avatar_url} alt="Profile" className="w-full h-full rounded-full object-cover border-4 border-white" />
                                ) : (
                                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-[#777777]">
                                        <User size={48} />
                                    </div>
                                )}
                            </div>
                            
                            {/* Upload Button Overlay */}
                            <label className="absolute bottom-1 right-1 bg-[#5cb85c] text-white p-3 rounded-full cursor-pointer transform hover:rotate-12 hover:bg-[#4cae4c]">
                                <Upload size={18} />
                                <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} disabled={uploading} />
                            </label>
                        </div>

                        {/* Status Toggle */}
                        <div className="bg-white p-1.5 rounded-full border border-[#dddddd] flex items-center gap-3 pr-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center${formData.is_available ? 'bg-green-500 text-white' : 'bg-[#eef4fb] text-[#555555]'}
                            `}>
                                {formData.is_available ? <CheckCircle size={16} /> : <X size={16} />}
                            </div>
                            <label className="flex items-center cursor-pointer select-none">
                                <span className={`text-xs font-bold uppercase tracking-wide mr-2${formData.is_available ? 'text-[#008000]' : 'text-[#777777]'}`}>
                                    {formData.is_available ? 'Available' : 'Unavailable'}
                                </span>
                                <input 
                                    type="checkbox" 
                                    checked={formData.is_available} 
                                    onChange={(e) => setFormData({...formData, is_available: e.target.checked})} 
                                    className="hidden" 
                                />
                            </label>
                        </div>
                    </div>

                    {/* BASIC INFO FIELDS */}
                    <div className="space-y-5">
                        <PremiumInput 
                            label="Full Name" 
                            icon={User} 
                            value={formData.full_name} 
                            onChange={(e: any) => setFormData({...formData, full_name: e.target.value})} 
                            placeholder="e.g. Sarah Connor" 
                        />
                        
                        <PremiumInput 
                            label="Username" 
                            icon={AtSign} 
                            value={formData.username} 
                            onChange={(e: any) => setFormData({...formData, username: e.target.value})} 
                            placeholder="username" 
                            className="lowercase"
                        />

                        <PremiumInput 
                            label="Email Address" 
                            icon={Mail} 
                            value={formData.email} 
                            disabled={true} 
                        />

                        <PremiumInput 
                            label="WhatsApp" 
                            icon={Phone} 
                            value={formData.whatsapp} 
                            onChange={(e: any) => setFormData({...formData, whatsapp: e.target.value})} 
                            placeholder="+1 234 567 890" 
                        />
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"> 
    <PremiumInput 
        label="Date of Birth" 
        type="date"
        // 🛠️ FIX: Proper Date Format for Input
        value={formData.birth_date ? formData.birth_date.split('T')[0] : ''}
        onChange={(e: any) => setFormData({...formData, birth_date: e.target.value})} 
    />
    <PremiumInput 
        label="Hourly ($)" 
        icon={DollarSign}
        value={formData.hourly_rate} 
        onChange={(e: any) => setFormData({...formData, hourly_rate: e.target.value})} 
        placeholder="50" 
    />
</div>
                    </div>

                    {/* ADDRESS SECTION */}
                    <div className="mt-8 pt-6 border-t border-[#dddddd]">
                        <label className="text-[11px] uppercase tracking-wider font-bold text-[#777777] mb-3 flex items-center gap-2">
                           <MapPin size={12}/> Location Details
                        </label>
                        
                        <div className="mb-4 relative z-20">
                            <LocationInput 
                                defaultValue={formData.location}
                                onLocationSelect={(data: any) => {
                                    setFormData({
                                        ...formData,
                                        location: data.display,
                                        city: data.city,
                                        state: data.state,
                                        country: data.country,
                                        postal_code: data.postal_code
                                    });
                                }} 
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <PremiumInput value={formData.city} placeholder="City" onChange={(e: any) => setFormData({...formData, city: e.target.value})} />
    <PremiumInput value={formData.country} placeholder="Country" onChange={(e: any) => setFormData({...formData, country: e.target.value})} />
</div>
                    </div>
                </div>

                {/* RESUME CARD */}
                <div className="bg-white rounded p-6 border border-slate-200/60 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20">
                        <FileText size={80} className="text-[#0000cc] transform rotate-12"/>
                    </div>
                    
                    <h3 className="font-bold text-black mb-4">
                        <FileText size={20} className="text-[#0000cc]"/> Resume / CV
                    </h3>
                    
                    {formData.resume_url ? (
                        <div className="bg-[#eef4fb] border border-[#999999] rounded p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white rounded-lg text-[#0000cc]">
                                    <FileText size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-indigo-900">Resume Uploaded</p>
                                    <p className="text-xs text-indigo-600/70">Ready for employers</p>
                                </div>
                            </div>
                            <button onClick={() => setFormData({...formData, resume_url: ''})} className="p-2 hover:bg-white/50 rounded-full text-red-500">
                                <Trash2 size={18}/>
                            </button>
                        </div>
                    ) : (
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#dddddd] rounded cursor-pointer hover:bg-[#eef4fb]">
                            <div className="bg-white p-3 rounded-full mb-2 text-[#777777] group-hover:text-indigo-500">
                                <Upload size={20}/>
                            </div>
                            <span className="text-sm font-semibold text-[#555555]">
                                {resumeUploading ? "Processing..." : "Drop PDF here or Browse"}
                            </span>
                            <input type="file" accept=".pdf" className="hidden" onChange={uploadResume} disabled={resumeUploading} />
                        </label>
                    )}
                </div>

                {/* STICKY SAVE BUTTON */}
                <div className="sticky top-24 z-30">
                    <button 
                        onClick={updateProfile} 
                        disabled={saving} 
                        className="w-full py-4 hover:from-indigo-700 hover:to-violet-700 text-black font-bold rounded transform active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {saving ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save size={20}/> Save Changes
                            </>
                        )}
                    </button>
                </div>

            </div>

            {/* --- 3. RIGHT CONTENT AREA (TABS & CONTENT) --- */}
            <div className="lg:col-span-8 space-y-8">
                
                {/* MODERN TAB NAVIGATION */}
                <div className="sticky top-0 z-20 bg-[#F8FAFC]/90 pt-2 pb-2">
                    <div className="flex p-1.5 bg-white rounded border border-[#dddddd] overflow-x-auto no-scrollbar">
                        {['details', 'portfolio', 'experience', 'saved'].map((tab) => {
                            const isActive = activeTab === tab;
                            return (
                                <button 
                                    key={tab}
                                    onClick={() => setActiveTab(tab as any)}
                                    className={`flex-1 px-6 py-3 rounded text-sm font-bold capitalize whitespace-nowrap flex items-center justify-center gap-2${isActive 
                                            ? 'bg-[#5cb85c] text-white' 
                                            : 'text-[#555555] hover:bg-[#eef4fb] hover:text-slate-900'
                                        }
                                    `}
                                >
                                    {tab === 'details' && <Layout size={16} />}
                                    {tab === 'portfolio' && <FolderGit size={16} />}
                                    {tab === 'experience' && <Briefcase size={16} />}
                                    {tab === 'saved' && <Heart size={16} className={isActive ? 'fill-current' : ''}/>} 
                                    {tab === 'saved' ? 'Saved Jobs' : tab}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* --- TAB CONTENT: DETAILS --- */}
                {activeTab === 'details' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                        
                        {/* BIO SECTION */}
                        <div className="bg-white p-8 rounded border border-[#dddddd]">
                            <SectionHeader title="Professional Bio" subtitle="Your elevator pitch to the world." icon={Sparkles} />
                            <div className="relative">
                                <textarea 
                                    rows={6} 
                                    maxLength={500} // 🛠️ FIX: Added Max Length
                                    value={formData.bio} 
                                    onChange={(e) => setFormData({...formData, bio: e.target.value})} 
                                    className="border border-[#999999] rounded px-3 py-2 w-full bg-white text-black text-[#333333] leading-relaxed resize-y"
                                    placeholder="I am a passionate developer with 5+ years of experience in..." 
                                />
                                {/* 🛠️ FIX: Character Counter Logic */}
                                <div className={`absolute bottom-4 right-4 text-xs font-medium px-2 py-1 rounded-md${formData.bio.length > 450 ? 'text-red-500 bg-[#eef4fb]' : 'text-[#777777] bg-white/50'}
                                `}>
                                    {formData.bio.length} / 500
                                </div>
                            </div>
                        </div>

                        {/* EDUCATION SECTION */}
                        <div className="bg-white p-8 rounded border border-[#dddddd]">
                            <SectionHeader 
                                title="Education History" 
                                icon={GraduationCap} 
                                action={
                                    <button onClick={() => addItem('education', { school: '', degree: '', year: '' })} className="text-[#0000cc] font-bold text-sm hover:underline flex items-center gap-1">
                                        <Plus size={16}/> Add School
                                    </button>
                                }
                            />
                            
                            <div className="space-y-4">
                                {formData.education.map((edu, i) => (
                                    <div key={i} className="group relative p-6 bg-white rounded border border-[#dddddd]">
                                        <button onClick={() => removeItem('education', i)} className="absolute top-4 right-4 text-[#777777] hover:text-red-500"><Trash2 size={16}/></button>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                            <div className="md:col-span-6">
                                                <PremiumInput 
                                                    label="School / University" 
                                                    value={edu.school} 
                                                    onChange={(e: any) => updateItem('education', i, 'school', e.target.value)}
                                                    className="bg-white"
                                                />
                                            </div>
                                            <div className="md:col-span-4">
                                                <PremiumInput 
                                                    label="Degree" 
                                                    value={edu.degree} 
                                                    onChange={(e: any) => updateItem('education', i, 'degree', e.target.value)}
                                                />
                                            </div>
                                            <div className="md:col-span-2">
                                                <PremiumInput 
                                                    label="Year" 
                                                    value={edu.year} 
                                                    onChange={(e: any) => updateItem('education', i, 'year', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {formData.education.length === 0 && (
                                    <div className="text-center py-8 border-2 border-dashed border-[#dddddd] rounded text-[#777777]">
                                        <GraduationCap size={32} className="mx-auto mb-2 opacity-50"/>
                                        <p className="text-sm">No education added yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* UNIFIED SKILLS & CERTIFICATES HUB (Merged & Fixed) */}
                        <div className="bg-white p-8 rounded border border-[#dddddd] relative overflow-hidden">
                             
                             <SectionHeader 
                                title="Skills & Achievements" 
                                subtitle="Manage your expertise, take assessments, and earn badges."
                                icon={Trophy} 
                             />

                             {/* ACTIVE SKILLS LIST (Cards) */}
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
                                {formData.skills.length === 0 && (
                                    <div className="col-span-2 text-center py-12 bg-white rounded border-2 border-dashed border-[#dddddd]">
                                        <Award size={40} className="mx-auto text-[#777777] mb-3"/>
                                        <h3 className="font-bold text-black">No Skills Added</h3>
                                        <p className="text-[#555555] text-sm">Select from the categories below to showcase your talent.</p>
                                    </div>
                                )}
                                
                                {formData.skills.map(skill => (
  <div key={skill} className="group relative p-5 rounded border border-[#dddddd] bg-white">
    <div className="flex justify-between items-center">
      
      {/* Skill Name & Icon */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-[#eef4fb] rounded-lg text-[#0000cc]">
          <Zap size={18} />
        </div>
        <h3 className="font-bold text-black">
          {skill}
        </h3>
      </div>

      {/* Remove Button */}
      <button 
        onClick={() => toggleSkill(skill)} 
        className="text-[#777777] hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50"
      >
        <X size={18}/>
      </button>
      
    </div>
  </div>
))}
                             </div>

                             {/* CATEGORY SELECTOR (Updated with Search & Filter) */}
                             <div className="border-t border-[#dddddd] pt-8">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
                                    <h4 className="text-xs font-bold text-[#777777] uppercase tracking-wider">Browse Skills Directory</h4>
                                    
                                    {/* 👇 SEARCH INPUT */}
                                    <div className="relative group w-full sm:w-auto">
                                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777777] group-focus-within:text-indigo-500"/>
                                        <input 
                                            type="text" 
                                            placeholder="Find a category..." 
                                            value={skillSearch}
                                            onChange={(e) => setSkillSearch(e.target.value)}
                                            className="hs-input text-xs font-medium pl-9 w-full sm:w-48"
                                        />
                                    </div>
                                </div>
                                
                                <div className="flex flex-wrap gap-2.5 mb-6">
                                    {Object.entries(CATEGORIES)
                                        // 👇 FILTER LOGIC
                                        .filter(([catName]) => catName.toLowerCase().includes(skillSearch.toLowerCase()))
                                        .map(([catName, catData]: [string, any]) => {
                                            const isActive = openCategory === catName;
                                            const Icon = catData.icon;
                                            return (
                                                <button 
                                                    key={catName} 
                                                    onClick={() => setOpenCategory(isActive ? null : catName)}
                                                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold border${isActive 
                                                            ? 'bg-white text-black border-transparent transform scale-105' 
                                                            : 'bg-white text-[#555555] border-[#dddddd] hover:text-[#0000cc]'
                                                        }
                                                    `}
                                                >
                                                    {Icon && <Icon size={14} />} 
                                                    {catName}
                                                </button>
                                            );
                                        })
                                    }
                                    {/* Empty State */}
                                    {Object.entries(CATEGORIES).filter(([catName]) => catName.toLowerCase().includes(skillSearch.toLowerCase())).length === 0 && (
                                        <p className="text-sm text-[#777777] italic">No categories found matching "{skillSearch}"</p>
                                    )}
                                </div>

                                {openCategory && (
                                    <div className="bg-white p-6 rounded border border-[#999999] animate-in fade-in zoom-in-95">
                                        <div className="flex justify-between items-center mb-4">
                                            <h5 className="font-bold text-black flex items-center gap-2">
                                                <span className="text-[#0000cc]">Add</span> {openCategory} Skills
                                            </h5>
                                            <button onClick={() => setOpenCategory(null)} className="text-xs text-[#777777] hover:text-slate-600"><X size={14}/></button>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {((CATEGORIES as any)[openCategory]?.sub || []).map((skill: string) => {
                                                const isSelected = formData.skills.includes(skill);
                                                return (
                                                    <button 
                                                        key={skill} 
                                                        onClick={() => toggleSkill(skill)}
                                                        disabled={isSelected}
                                                        className={`px-4 py-2 text-sm rounded-lg border flex items-center gap-2 font-medium${isSelected
                                                                ? 'bg-[#eef4fb] text-[#008000] border-green-200 cursor-default'
                                                                : 'bg-white text-[#555555] border-[#dddddd] hover:text-[#0000cc]'
                                                            }
                                                        `}
                                                    >
                                                        {skill}
                                                        {isSelected && <CheckCircle size={14} className="fill-current"/>}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}
                             </div>
                        </div>

                    </div>
                )}

                {/* --- TAB CONTENT: PORTFOLIO --- */}
                {activeTab === 'portfolio' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                        <div className="bg-white p-8 rounded border border-[#dddddd]">
                            <SectionHeader 
                                title="Project Portfolio" 
                                subtitle="Showcase your best work. Add live links or GitHub repos." 
                                icon={FolderGit}
                                action={
                                    <button onClick={() => addItem('projects', { title: '', desc: '', link: '', role: '' })} className="bg-white text-black px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:opacity-90">
                                        <Plus size={16}/> New Project
                                    </button>
                                }
                            />

                            <div className="grid grid-cols-1 gap-6">
                                {formData.projects.map((proj, i) => (
                                    <div key={i} className="group p-6 bg-white rounded border border-[#dddddd] relative">
                                        <button onClick={() => removeItem('projects', i)} className="absolute top-4 right-4 text-[#777777] hover:text-red-500 opacity-0 group-hover:opacity-100"><Trash2 size={18}/></button>
                                        
                                        <div className="space-y-4">
                                            <input 
                                                type="text" 
                                                placeholder="Project Title" 
                                                value={proj.title} 
                                                onChange={(e) => updateItem('projects', i, 'title', e.target.value)} 
                                                className="hs-input w-full font-bold placeholder:text-[#777777]" 
                                            />
                                            
                                            <textarea 
                                                rows={2} 
                                                placeholder="Describe what you built..." 
                                                value={proj.desc} 
                                                onChange={(e) => updateItem('projects', i, 'desc', e.target.value)} 
                                                className="border border-[#999999] rounded px-3 py-2 w-full bg-white text-black" 
                                            />
                                            
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <PremiumInput 
        label="Your Role" 
        icon={User}
        value={proj.role} 
        onChange={(e: any) => updateItem('projects', i, 'role', e.target.value)}
        className="bg-white"
    />
    <PremiumInput 
        label="Project Link" 
        icon={LinkIcon}
        value={proj.link} 
        onChange={(e: any) => updateItem('projects', i, 'link', e.target.value)}
    />
</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* --- TAB CONTENT: EXPERIENCE --- */}
                {activeTab === 'experience' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                        <div className="bg-white p-8 rounded border border-[#dddddd]">
                            <SectionHeader 
                                title="Work Experience" 
                                subtitle="Your career timeline and roles." 
                                icon={Briefcase}
                                action={
                                    <button onClick={() => addItem('experience', { company: '', role: '', year: '', desc: '' })} className="bg-white text-black px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:opacity-90">
                                        <Plus size={16}/> Add Role
                                    </button>
                                }
                            />

                            {/* TIMELINE VIEW */}
                            <div className="space-y-8 pl-4 relative border-l-2 border-[#dddddd] ml-4">
                                {formData.experience.map((exp, i) => (
                                    <div key={i} className="relative pl-8">
                                        {/* Timeline Dot */}
                                        <div className="absolute top-6 -left-[9px] w-4 h-4 rounded-full bg-[#5cb85c] border-4 border-white" />
                                        
                                        <div className="group p-6 bg-white rounded border border-[#dddddd] relative">
                                            <button onClick={() => removeItem('experience', i)} className="absolute top-4 right-4 text-[#777777] hover:text-red-500"><Trash2 size={18}/></button>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                <PremiumInput 
                                                    label="Company Name" 
                                                    value={exp.company} 
                                                    onChange={(e: any) => updateItem('experience', i, 'company', e.target.value)}
                                                    className="font-bold"
                                                />
                                                <div className="flex flex-col sm:flex-row gap-4 sm:gap-2">
    <div className="w-full sm:flex-1">
        <PremiumInput 
            label="Job Title" 
            value={exp.role} 
            onChange={(e: any) => updateItem('experience', i, 'role', e.target.value)}
            className="w-full"
        />
    </div>
    <div className="w-full sm:w-32">
        <PremiumInput 
            label="Year(s)" 
            value={exp.year} 
            onChange={(e: any) => updateItem('experience', i, 'year', e.target.value)}
        />
    </div>
</div>
                                            </div>
                                            <textarea 
                                                rows={3} 
                                                placeholder="Key responsibilities and achievements..." 
                                                value={exp.desc} 
                                                onChange={(e) => updateItem('experience', i, 'desc', e.target.value)} 
                                                className="border border-[#999999] rounded px-3 py-2 w-full bg-white text-black" 
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* CUSTOM LINKS */}
                        <div className="bg-white p-8 rounded border border-[#dddddd]">
                             <SectionHeader 
                                title="Social & External Links" 
                                icon={Globe} 
                                action={
                                    <button onClick={() => addItem('custom_links', { label: '', url: '' })} className="p-2 bg-[#eef4fb] text-[#0000cc] rounded-lg hover:bg-[#eef4fb]"><Plus size={18}/></button>
                                }
                             />
                             <div className="space-y-4">
                                {formData.custom_links.map((link, i) => (
                                    <div key={i} className="flex flex-col sm:flex-row gap-3 items-end bg-white p-3 rounded border border-[#dddddd]">
    <div className="w-full sm:w-1/3">
        <PremiumInput value={link.label} placeholder="Label (e.g. GitHub)" onChange={(e: any) => updateItem('custom_links', i, 'label', e.target.value)} />
    </div>
    <div className="w-full sm:w-2/3 flex gap-2 items-end">
        <div className="flex-1">
            <PremiumInput value={link.url} placeholder="https://..." icon={LinkIcon} onChange={(e: any) => updateItem('custom_links', i, 'url', e.target.value)} />
        </div>
        <button onClick={() => removeItem('custom_links', i)} className="mb-[3px] p-3 text-[#777777] hover:text-red-500 bg-white border border-[#dddddd] rounded">
            <Trash2 size={18}/>
        </button>
    </div>
</div>
                                ))}
                             </div>
                          </div>
                    </div>
                )}

                {/* --- TAB CONTENT: SAVED JOBS --- */}
                {activeTab === 'saved' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                        <SectionHeader title="Saved Opportunities" subtitle="Jobs you have bookmarked for later." icon={Heart} />
                        
                        {savedJobs.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded border border-dashed border-[#dddddd]">
                                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Heart className="h-10 w-10 text-[#777777]" />
                                </div>
                                <h3 className="font-bold text-black mb-2">No jobs saved yet</h3>
                                <p className="text-[#555555] font-medium mb-6">Go back to the feed and find your next role.</p>
                                <Link href="/" className="hs-btn-green">
                                    Browse Jobs
                                </Link>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {savedJobs.map((job) => (
                                    <div key={job.id} className="bg-white p-6 rounded border border-[#dddddd] group relative">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-3 bg-white rounded">
                                                <Briefcase size={24} className="text-[#0000cc]"/>
                                            </div>
                                            <button onClick={() => unsaveJob(job.id)} className="p-2 text-[#777777] hover:text-red-500 hover:bg-red-50 rounded-lg">
                                                <Heart size={20} className="fill-current"/>
                                            </button>
                                        </div>
                                        
                                        <h3 className="font-bold text-black mb-1">{job.title}</h3>
                                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#555555] mb-4">
                                            <span>{job.category}</span>
                                            <span>•</span>
                                            <span>{job.source}</span>
                                        </div>
                                        
                                        <a href={job.link} target="_blank" rel="noopener noreferrer" className="block w-full py-2.5 text-center bg-white text-black rounded font-bold text-sm hover:opacity-90">
                                            Apply Now
                                        </a>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

            </div>
        </div>

        {/* TOAST NOTIFICATION (Premium) */}
        {msg && (
            <div className="fixed bottom-8 right-8 z-50 animate-in slide-in-from-bottom-5 fade-in">
                <div className="bg-white text-black px-6 py-4 rounded flex items-center gap-4">
                    <div className="bg-green-500 rounded-full p-1">
                        <CheckCircle size={16} className="text-black"/>
                    </div>
                    <div>
                        <p className="font-bold text-sm">Success</p>
                        <p className="text-xs opacity-90">{msg}</p>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
}

export default function Profile() {
  return (
    <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
             <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-[#999999] border-t-transparent rounded-full animate-spin"></div>
            </div>
        </div>
    }>
       <ProfileContent />
    </Suspense>
  );
}
