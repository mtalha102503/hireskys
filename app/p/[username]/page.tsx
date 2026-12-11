"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { notFound } from 'next/navigation';
import { 
  MapPin, Mail, Briefcase, GraduationCap, 
  ExternalLink, CheckCircle, Share2, 
  Globe, Code, Zap, Calendar, ArrowRight
} from 'lucide-react';

export default function SmartPortfolio({ params }: { params: Promise<{ username: string }> }) {
  const { username } = React.use(params);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchData() {
      const { data, error } = await supabase
        .from('profiles')
        .select(`*, user_skills (*)`)
        .eq('username', username)
        .single();

      if (error || !data) {
        setLoading(false);
        return;
      }
      setProfile(data);
      document.title = `${data.full_name} | HireSkys`;
      setLoading(false);
    }
    fetchData();
  }, [username]);

  const handleCopyLink = () => {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#999999] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
  
  if (!profile) return notFound();

  // Skills ko sirf sort kiya hai taake best pehle aayen, lekin score dikhayenge nahi
  const displaySkills = profile.user_skills?.sort((a:any, b:any) => b.proficiency_score - a.proficiency_score) || [];

  return (
    <div className="min-h-screen bg-white font-sans text-black flex flex-col">
      
      <main className="flex-grow pb-24">
        
        {/* --- 🌟 PREMIUM HERO HEADER --- */}
        <div className="w-full bg-white border-b border-[#dddddd] relative">
            
            {/* Sleek Cover Banner */}
            <div className="h-32 md:h-48 w-full relative overflow-hidden">
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
            </div>

            <div className="hs-wrap relative pb-8 md:pb-12">
                
                <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
                    
                    {/* Overlapping Avatar */}
                    <div className="-mt-16 md:-mt-24 relative z-10 shrink-0">
                        <div className="bg-white p-1.5 rounded">
                            <img 
                                src={profile.avatar_url || 'https://via.placeholder.com/150'} 
                                alt={profile.full_name} 
                                className="w-32 h-32 md:w-40 md:h-40 rounded object-cover border border-[#dddddd] bg-white"
                            />
                        </div>
                        {profile.is_available && (
                            <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-full border-4 border-white flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span> Available
                            </div>
                        )}
                    </div>

                    {/* Profile Info */}
                    <div className="pt-2 md:pt-4 flex-1 w-full">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                            <div>
                                <h1 className="hs-h1">
                                    {profile.full_name}
                                    {profile.profile_score >= 80 && <CheckCircle size={20} className="text-[#0000cc]" />}
                                </h1>
                                <p className="text-lg text-[#555555] font-medium mt-1">
                                    {profile.primary_role || 'Professional'}
                                </p>
                                
                                <div className="flex flex-wrap items-center gap-4 mt-4 text-sm font-medium text-[#555555]">
                                    {profile.location && (
                                        <span className="flex items-center gap-1.5">
                                            <MapPin size={16} className="text-[#777777]"/> {profile.location}
                                        </span>
                                    )}
                                    {profile.hourly_rate && (
                                        <span className="flex items-center gap-1.5">
                                            <Zap size={16} className="text-[#333333]"/> ${profile.hourly_rate}/hr
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-3 shrink-0 w-full md:w-auto mt-2 md:mt-0">
                                <button onClick={handleCopyLink} className="p-2.5 bg-white hover:bg-slate-200 text-[#555555] rounded">
                                    {copied ? <CheckCircle size={20} className="text-[#008000]"/> : <Share2 size={20} />} 
                                </button>
                                <a href={`mailto:${profile.email}`} className="flex-1 md:flex-none px-6 py-2.5 bg-white text-black hover:bg-[#4cae4c] rounded font-bold text-sm text-center">
                                    Contact
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* --- 📌 MAIN CONTENT GRID --- */}
        <div className="hs-wrap py-8 md:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* ⬅️ LEFT COLUMN (About, Skills, Socials) */}
                <div className="lg:col-span-4 space-y-6">
                    
                    {/* About Section */}
                    {profile.bio && (
                        <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
                            <h3 className="font-bold text-black mb-4">About</h3>
                            <p className="text-[15px] leading-relaxed text-[#555555]">
                                {profile.bio}
                            </p>
                        </div>
                    )}

                    {/* Clean Skills Tags */}
                    {displaySkills.length > 0 && (
                        <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
                            <h3 className="font-bold text-black mb-4">
                                Expertise
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {displaySkills.map((s:any) => (
                                    <span key={s.id} className="px-3 py-1.5 bg-white text-[#333333] text-sm font-bold rounded-lg border border-[#dddddd]">
                                        {s.skill_name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Connect / Links */}
                    {profile.custom_links?.length > 0 && (
                        <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
                             <h3 className="font-bold text-black mb-4">Links</h3>
                            <div className="space-y-3">
                                {profile.custom_links.map((link:any, i:number) => (
                                    <a key={i} href={link.url} target="_blank" className="flex items-center justify-between p-3.5 bg-white rounded hover:bg-[#eef4fb] border border-[#dddddd] group">
                                        <span className="font-bold text-[#333333] text-sm group-hover:text-indigo-600">{link.label}</span>
                                        <ExternalLink size={16} className="text-[#777777] group-hover:text-indigo-500" />
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* ➡️ RIGHT COLUMN (Experience, Projects, Education) */}
                <div className="lg:col-span-8 space-y-6">
                    
                    {/* Experience List */}
                    {profile.experience?.length > 0 && (
                        <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
                             <h3 className="font-bold text-black mb-8">
                                <Briefcase size={20} className="text-[#0000cc]"/> Work Experience
                            </h3>
                            
                            <div className="space-y-8">
                                {profile.experience.map((exp:any, i:number) => (
                                    <div key={i} className="flex gap-4 group">
                                        {/* Simple Timeline line */}
                                        <div className="flex flex-col items-center">
                                            <div className="w-3 h-3 bg-[#eef4fb] rounded-full group-hover:bg-[#5cb85c] mt-1.5"></div>
                                            {i !== profile.experience.length - 1 && <div className="w-0.5 h-full bg-white mt-2"></div>}
                                        </div>
                                        
                                        <div className="pb-2">
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 mb-1">
                                                <h4 className="text-lg font-bold text-black">{exp.role}</h4>
                                                <span className="text-xs font-bold px-2 py-0.5 bg-white text-[#555555] rounded-md w-fit">
                                                    {exp.year}
                                                </span>
                                            </div>
                                            <p className="text-[#0000cc] font-bold text-sm mb-3">{exp.company}</p>
                                            <p className="text-[15px] text-[#555555] leading-relaxed">
                                                {exp.desc}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Projects Grid */}
                    {profile.projects?.length > 0 && (
                        <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
                            <h3 className="font-bold text-black mb-6">
                                <Code size={20} className="text-[#333333]"/> Featured Projects
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {profile.projects.map((proj:any, i:number) => (
                                    <div key={i} className="bg-white p-5 rounded border border-[#dddddd] flex flex-col h-full group">
                                        <div className="flex justify-between items-start mb-3">
                                            <h4 className="font-bold text-black text-lg group-hover:text-indigo-600">
                                                {proj.title}
                                            </h4>
                                            {proj.link && (
                                                <a href={proj.link} target="_blank" className="p-1.5 bg-white rounded-lg text-[#777777] hover:text-[#0000cc]">
                                                    <ExternalLink size={14} />
                                                </a>
                                            )}
                                        </div>
                                        <p className="text-xs font-bold text-[#777777] uppercase tracking-wider mb-3">{proj.role}</p>
                                        <p className="text-sm text-[#555555] leading-relaxed mb-4 flex-grow">
                                            {proj.desc}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Education List */}
                     {profile.education?.length > 0 && (
                        <div className="bg-white p-6 md:p-8 rounded border border-[#dddddd]">
                            <h3 className="font-bold text-black mb-6">
                                <GraduationCap size={20} className="text-[#0000cc]"/> Education
                            </h3>
                            <div className="space-y-4">
                                {profile.education.map((edu:any, i:number) => (
                                    <div key={i} className="flex justify-between items-start p-4 bg-white rounded border border-[#dddddd]">
                                        <div>
                                            <h4 className="font-bold text-black">{edu.school}</h4>
                                            <p className="text-sm text-[#555555] mt-1">{edu.degree}</p>
                                        </div>
                                        <span className="text-xs font-bold bg-white text-[#555555] px-2 py-1 rounded-md border border-[#dddddd]">
                                            {edu.year}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
      </main>

      {/* --- FOOTER --- */}
      <footer className="py-8 text-center text-[#777777] text-sm font-medium">
          <a href="https://www.hireskys.com" target="_blank" className="hover:text-[#0000cc] inline-flex items-center gap-1.5">
              Powered by <span className="font-bold text-[#333333]">HireSkys</span>
          </a>
      </footer>
    </div>
  );
}
