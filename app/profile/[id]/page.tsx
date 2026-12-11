"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { 
  MapPin, Briefcase, GraduationCap, Link as LinkIcon, 
  Download, Mail, CheckCircle, Code, FolderGit, Calendar,
  User, ExternalLink, Trophy, Award, Star, Phone, AtSign, Globe
} from 'lucide-react';
import { notFound } from 'next/navigation';

export default function PublicProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  
  const [profile, setProfile] = useState<any>(null);
  const [skillRatings, setSkillRatings] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'experience'>('overview');

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    // 1. Fetch Profile Data
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      console.error("Profile not found");
      setLoading(false);
      return;
    }
    setProfile(data);

    // 2. Fetch Skill Ratings
    const { data: skillsData } = await supabase
        .from('user_skills')
        .select('skill_name, proficiency_score')
        .eq('user_id', id);

    const ratingsMap: Record<string, number> = {};
    if (skillsData) {
        skillsData.forEach((s: any) => ratingsMap[s.skill_name] = s.proficiency_score);
    }
    setSkillRatings(ratingsMap);

    setLoading(false);
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-pulse flex flex-col items-center">
            <div className="h-24 w-24 bg-[#eef4fb] rounded-full mb-6"></div>
            <div className="h-4 w-48 bg-[#eef4fb] rounded mb-2"></div>
            <div className="h-3 w-32 bg-[#eef4fb] rounded"></div>
        </div>
    </div>
  );

  if (!profile) return notFound();

  return (
    <div className="min-h-screen bg-white font-sans text-black">
      <Navbar />

      <main className="py-12 hs-wrap">
        
        {/* --- HERO HEADER --- */}
        <div className="bg-white rounded p-8 md:p-12 border border-[#dddddd] mb-8 relative overflow-hidden">
             {/* Background Decoration */}

             <div className="relative z-10 flex flex-col md:flex-row gap-8 md:gap-10 items-start">
                
                {/* Avatar */}
                <div className="shrink-0 relative group">
                    <div className="absolute -inset-1 rounded-full opacity-70 blur group-hover:opacity-100"></div>
                    {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt={profile.full_name} className="relative w-32 h-32 md:w-44 md:h-44 rounded-full object-cover border-4 border-white" />
                    ) : (
                        <div className="relative w-32 h-32 md:w-44 md:h-44 rounded-full bg-[#eef4fb] flex items-center justify-center text-[#777777] border-4 border-white">
                            <User size={60} />
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className="flex-1 space-y-5 w-full">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                        <div>
                            <h1 className="hs-h1">
                                {profile.full_name || 'Anonymous'}
                            </h1>
                            {profile.username && (
                                <p className="text-lg text-[#0000cc] font-medium flex items-center gap-1 mt-1">
                                    <AtSign size={16}/> {profile.username}
                                </p>
                            )}
                            <p className="text-lg text-[#555555] mt-3 max-w-xl leading-relaxed">
                                {profile.bio ? profile.bio.split('\n')[0] : 'Digital Professional ready to work.'}
                            </p>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-3 w-full md:w-auto mt-4 md:mt-0">
                            {/* WhatsApp Button (New) */}
                            {profile.whatsapp && (
                                <a 
                                    href={`https://wa.me/${profile.whatsapp.replace(/\+/g, '').replace(/\s/g, '')}`} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="px-5 py-3 bg-green-500 hover:bg-green-600 text-white rounded font-bold flex items-center justify-center gap-2 transform"
                                >
                                    <Phone size={18} fill="currentColor" /> <span className="hidden sm:inline">WhatsApp</span>
                                </a>
                            )}
                            
                            <a href={`mailto:${profile.email || ''}?subject=Hiring Inquiry from HireSkys`} className="hs-btn-green flex items-center justify-center gap-2">
                                <Mail size={18} /> Hire Me
                            </a>

                            {profile.resume_url && (
                                <a href={profile.resume_url} target="_blank" rel="noreferrer" className="px-5 py-3 border border-[#dddddd] hover:bg-[#eef4fb] rounded font-bold flex items-center justify-center gap-2 text-[#333333]">
                                    <Download size={18} />
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Meta Badges */}
                    <div className="flex flex-wrap gap-3 pt-2">
                        {profile.is_available && (
                            <span className="flex items-center gap-2 px-4 py-1.5 bg-[#eef4fb] text-[#008000] rounded-full font-bold text-xs uppercase tracking-wide border border-green-200">
                                <span className="relative flex h-2.5 w-2.5">
                                  <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                                </span>
                                Available for Work
                            </span>
                        )}
                        {profile.location && (
                            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#555555] rounded-full text-sm font-medium">
                                <MapPin size={14}/> {profile.location}
                            </span>
                        )}
                        {profile.hourly_rate && (
                            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-black rounded-full text-sm font-bold">
                                💵 ${profile.hourly_rate}/hr
                            </span>
                        )}
                    </div>
                </div>
             </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* --- LEFT SIDEBAR (Skills & Links) --- */}
            <div className="lg:col-span-4 space-y-6">
                
                {/* SKILLS CARD */}
                <div className="bg-white p-6 rounded border border-[#dddddd]">
                    <h3 className="font-bold text-black mb-5">
                        <Code size={20} className="text-[#0000cc]"/> Expertise
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {profile.skills && profile.skills.length > 0 ? (
                            profile.skills.map((skill: string) => {
                                const rating = skillRatings[skill] || 0;
                                const isCertified = rating > 3;

                                return isCertified ? (
                                    // CERTIFIED BADGE (Green)
                                    <span key={skill} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#eef4fb] border border-green-200 text-[#008000] rounded-lg text-sm font-bold">
                                        <Trophy size={13} className="text-[#333333] fill-yellow-500" />
                                        {skill}
                                        {rating >= 9 && <span className="ml-1 text-[10px] bg-green-600 text-white px-1 rounded">PRO</span>}
                                    </span>
                                ) : (
                                    // NORMAL BADGE (Gray)
                                    <span key={skill} className="px-3 py-1.5 bg-white text-[#333333] border border-[#dddddd] rounded-lg text-sm font-medium">
                                        {skill}
                                    </span>
                                );
                            })
                        ) : (
                            <p className="text-[#777777] text-sm italic">No skills listed yet.</p>
                        )}
                    </div>
                </div>

                {/* SOCIAL LINKS */}
                {profile.custom_links && profile.custom_links.length > 0 && (
                    <div className="bg-white p-6 rounded border border-[#dddddd]">
                        <h3 className="font-bold text-black mb-5">
                            <Globe size={20} className="text-[#0000cc]"/> Socials
                        </h3>
                        <div className="space-y-3">
                            {profile.custom_links.map((link: any, i: number) => (
                                <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded bg-white hover:bg-[#eef4fb] hover:text-[#0000cc] group border border-transparent">
                                    <span className="font-medium text-[#333333]">{link.label}</span>
                                    <ExternalLink size={16} className="text-[#777777] group-hover:text-indigo-500"/>
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                {/* EDUCATION */}
                {profile.education && profile.education.length > 0 && (
                    <div className="bg-white p-6 rounded border border-[#dddddd]">
                        <h3 className="font-bold text-black mb-5">
                            <GraduationCap size={20} className="text-[#0000cc]"/> Education
                        </h3>
                        <div className="space-y-4">
                            {profile.education.map((edu: any, i: number) => (
                                <div key={i} className="pl-3 border-l-2 border-[#dddddd]">
                                    <h4 className="font-bold text-black leading-tight">{edu.school}</h4>
                                    <p className="text-sm text-[#0000cc] font-medium">{edu.degree}</p>
                                    <p className="text-xs text-[#777777] mt-1">{edu.year}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* --- MAIN CONTENT (Tabs) --- */}
            <div className="lg:col-span-8">
                
                {/* TABS HEADER */}
                <div className="flex border-b border-[#dddddd] mb-8 overflow-x-auto scrollbar-hide">
                    {['overview', 'projects', 'experience'].map((tab) => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`px-6 py-4 font-bold capitalize text-sm md:text-base border-b-2 whitespace-nowrap${
                                activeTab === tab 
                                ? 'border-[#999999] text-[#0000cc]' 
                                : 'border-transparent text-[#555555] hover:text-slate-800'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* TAB: OVERVIEW */}
                {activeTab === 'overview' && (
                    <div className="bg-white p-8 rounded border border-[#dddddd]">
                        <h3 className="font-bold text-black mb-4"><User size={20} className="text-[#0000cc]"/> About Me</h3>
                        <div className="prose max-w-none text-[#555555] leading-relaxed whitespace-pre-wrap">
                            {profile.bio || "This user hasn't written a bio yet."}
                        </div>
                    </div>
                )}

                {/* TAB: PROJECTS */}
                {activeTab === 'projects' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {profile.projects && profile.projects.length > 0 ? (
                            profile.projects.map((proj: any, i: number) => (
                                <div key={i} className="bg-white p-6 rounded border border-[#dddddd] group flex flex-col h-full">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="p-3 bg-[#eef4fb] rounded text-[#0000cc]">
                                            <FolderGit size={24} />
                                        </div>
                                        {proj.link && (
                                            <a href={proj.link} target="_blank" rel="noreferrer" className="p-2 text-[#777777] hover:text-[#0000cc]">
                                                <ExternalLink size={18} />
                                            </a>
                                        )}
                                    </div>
                                    <h3 className="font-bold text-black mb-1">
                                        {proj.title}
                                    </h3>
                                    <p className="text-xs font-bold uppercase text-[#777777] mb-3">{proj.role}</p>
                                    <p className="text-[#555555] text-sm leading-relaxed flex-grow">
                                        {proj.desc}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-2 text-center py-16 bg-white rounded border border-dashed border-[#dddddd]">
                                <FolderGit className="mx-auto h-12 w-12 text-[#777777] mb-3" />
                                <p className="text-[#555555]">No projects added yet.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* TAB: EXPERIENCE */}
                {activeTab === 'experience' && (
                    <div className="bg-white p-8 rounded border border-[#dddddd]">
                        <div className="relative border-l-2 border-[#dddddd] ml-3 space-y-10">
                            {profile.experience && profile.experience.length > 0 ? (
                                profile.experience.map((exp: any, i: number) => (
                                    <div key={i} className="relative pl-8">
                                        {/* Timeline Dot */}
                                        <span className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-[#5cb85c]"></span>
                                        
                                        <h3 className="font-bold text-black">{exp.role}</h3>
                                        <div className="flex flex-wrap items-center gap-2 text-sm text-[#555555] mb-3 mt-1">
                                            <span className="font-bold text-[#0000cc] bg-[#eef4fb] px-2 py-0.5 rounded">{exp.company}</span>
                                            <span>•</span>
                                            <span className="flex items-center gap-1"><Calendar size={12}/> {exp.year}</span>
                                        </div>
                                        <p className="text-[#555555] leading-relaxed text-sm bg-white p-4 rounded">
                                            {exp.desc}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <p className="pl-8 text-[#555555]">No work history listed.</p>
                            )}
                        </div>
                    </div>
                )}

            </div>
        </div>

      </main>
    </div>
  );
}