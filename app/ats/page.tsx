"use client";

import Link from 'next/link';
import Navbar from '@/components/Navbar';
import AtsNavbar from '@/components/AtsNavbar';
import { 
  Layout, CheckCircle2, ArrowRight, Bot, Globe, 
  CreditCard, Briefcase, X, Star, Sparkles, TrendingUp,
  FileText, Building2, Zap, AlertOctagon, Layers, HelpCircle, Users, CalendarDays, Mail,ChevronDown
} from 'lucide-react';
export default function ATSLandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-black pb-20">
      <div className="chrome-main">
        <Navbar />
      </div>
      <div className="chrome-ats">
        <AtsNavbar />
      </div>

      {/* 🚀 1. HERO SECTION */}
      <div className="relative pt-24 pb-20 lg:pt-32 lg:pb-24 overflow-hidden">

        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#eef4fb] text-[#0000cc] font-bold text-sm mb-8 border border-[#999999]">
              <Briefcase size={16} className="text-[#0000cc]" />
              <span>Premium Remote Hiring Software</span>
            </div>
            
            <h1 className="hs-h1 mb-6">
              Hire Remote Talent <br className="hidden md:block" />
              <span className="">
                Without the Chaos.
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-[#555555] mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
              Ditch the messy email threads. Manage applications, filter candidates with AI, and track your hiring pipeline seamlessly.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link href="/ats-login" className="hs-btn-green w-full flex items-center justify-center gap-2">
                Create Employer Account <ArrowRight size={20} />
              </Link>
              <a href="#pricing" className="w-full sm:w-auto px-8 py-4 bg-white text-black border border-[#dddddd] hover:bg-[#eef4fb] text-lg font-bold rounded flex items-center justify-center">
                View ATS Plans
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ✨ 2. THE ALTERNATING FEATURE SECTIONS (ZIG-ZAG LAYOUT) */}
      <div className="container mx-auto px-4 pb-32">
        <div className="text-center mb-24 animate-in fade-in slide-in-from-bottom-8 fill-mode-both">
          <h2 className="text-xl font-bold text-black mb-6">Everything You Need to Hire Faster</h2>
          <p className="text-[#555555] font-medium max-w-2xl mx-auto text-lg">
            We replaced clunky spreadsheets with a lightning-fast candidate management system designed specifically for modern remote-first companies.
          </p>
        </div>
        
        <div className="flex flex-col gap-32 max-w-[1150px] mx-auto">
          
          {/* 🚀 Feature 1: Kanban (Text Left, Illustration Right) */}
          <div className="flex flex-col md:flex-row items-center gap-12 group">
            <div className="flex-1 space-y-6 md:pr-10">
              <div className="w-14 h-14 bg-[#eef4fb] text-[#0000cc] rounded flex items-center justify-center">
                <Layout size={28} />
              </div>
              <h3 className="font-bold text-black">Visual Kanban Pipeline</h3>
              <p className="text-[#555555] leading-relaxed text-lg font-medium">
                Visualize your entire hiring process. Instantly move candidates from "New" to "Interviewing" with a single smooth drag-and-drop. No page reloads, just pure speed.
              </p>
            </div>
{/* 🎥 Video Player Container */}
<div className="flex-1 w-full h-[350px] rounded border border-[#dddddd] overflow-hidden relative bg-white">
  
  {/* 🌞 Light Mode Video (Dark mode mein hide ho jayegi) */}
  <video 
    autoPlay 
    muted 
    loop 
    playsInline 
    className="w-full h-full object-cover object-left-top block"
  >
    <source src="/kanban-light.mp4" type="video/mp4" />
  </video>

  {/* 🌙 Dark Mode Video (Light mode mein hide rahey gi) */}
  <video 
    autoPlay 
    muted 
    loop 
    playsInline 
    className="w-full h-full object-cover object-left-top hidden"
  >
    <source src="/kanban-dark.mp4" type="video/mp4" />
  </video>

</div>
          </div>

          {/* 🚀 Feature 2: AI Scoring (Video Left, Text Right) */}
          <div className="flex flex-col md:flex-row-reverse items-center gap-12 group">
            <div className="flex-1 space-y-6 md:pl-10">
              <div className="w-14 h-14 bg-[#eef4fb] text-[#008000] rounded flex items-center justify-center">
                <Bot size={28} />
              </div>
              <h3 className="font-bold text-black">AI Match Scoring</h3>
              <p className="text-[#555555] leading-relaxed text-lg font-medium">
                Stop guessing who fits best. Our AI reads resumes and calculates an automated 1-100% Match Score based on your job requirements. Filter out the noise instantly.
              </p>
            </div>
            
            {/* 🎥 Video Player Container for AI Match */}
<div className="flex-1 w-full h-[350px] rounded border border-[#dddddd] overflow-hidden relative bg-white flex items-center justify-center p-6 md:p-8">
  
  {/* 🌞 Light Mode Video */}
  <video 
    autoPlay 
    muted 
    loop 
    playsInline 
    className="w-full h-full object-contain rounded block"
  >
    <source src="/ai-match-light.mp4" type="video/mp4" />
  </video>

  {/* 🌙 Dark Mode Video */}
  <video 
    autoPlay 
    muted 
    loop 
    playsInline 
    className="w-full h-full object-contain rounded hidden"
  >
    <source src="/ai-match-dark.mp4" type="video/mp4" />
  </video>

</div>
          </div>

          {/* 🚀 Feature 3: Smart Location (Text Left, Illustration Right) */}
          <div className="flex flex-col md:flex-row items-center gap-12 group">
            <div className="flex-1 space-y-6 md:pr-10">
              <div className="w-14 h-14 bg-[#eef4fb] text-[#333333] rounded flex items-center justify-center">
                <Globe size={28} />
              </div>
              <h3 className="font-bold text-black">Smart Location Alerts</h3>
              <p className="text-[#555555] leading-relaxed text-lg font-medium">
                Hiring for a specific timezone? We instantly warn candidates and flag applicants whose country profile doesn't match your job's required location.
              </p>
            </div>
            
            {/* CSS Illustration */}
            <div className="flex-1 w-full h-[350px] rounded border border-[#dddddd] overflow-hidden relative flex items-center justify-center">
              <Globe size={180} className="text-orange-200 group-hover:rotate-45" strokeWidth={1} />
              
              <div className="absolute inset-0 flex items-center justify-center">
                {/* Good Pin */}
                <div className="absolute -mt-20 ml-20 bg-white p-2 rounded-full border border-[#dddddd] transform">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full absolute"></div>
                  <div className="w-3 h-3 bg-emerald-500 rounded-full relative"></div>
                </div>
                {/* Warning Card */}
                <div className="absolute mt-24 -ml-16 bg-white/90 p-3 rounded border border-rose-100 flex items-center gap-3 transform translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100">
                  <div className="w-8 h-8 bg-[#eef4fb] rounded-full flex items-center justify-center">
                    <AlertOctagon size={16} className="text-[#333333]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-black">Timezone Alert</div>
                    <div className="text-[10px] font-bold text-[#333333]">Candidate in UTC+8</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
{/* ----------------------------------------------------- */}
          {/* 🍱 THE BENTO GRID (POWER FEATURES) */}
          {/* ----------------------------------------------------- */}
          
          <div className="pt-20">
            <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-8">
              <h2 className="text-xl font-bold text-black mb-4">More Power, Less Clutter.</h2>
              <p className="text-[#555555] font-medium max-w-xl mx-auto text-lg">
                Everything else you need is packed into a seamless, enterprise-grade experience.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[1150px] mx-auto">
              
             {/* 🚀 BENTO 1: Automated Interviews (WIDE - 2 Columns) */}
              <div className="md:col-span-2 bg-white rounded border border-[#dddddd] overflow-hidden group flex flex-col">
                {/* 👇 YAHAN SE CHANGE KIYA HAI (h-72, p-6, object-contain) 👇 */}
                <div className="h-72 bg-white relative flex items-center justify-center overflow-hidden border-b border-[#dddddd] p-6 md:p-8">
                  
                  {/* 🌞 Light Mode Video */}
                  <video autoPlay muted loop playsInline className="w-full h-full object-contain rounded block">
                    <source src="/automated-interviews-light.mp4" type="video/mp4" />
                  </video>
                  
                  {/* 🌙 Dark Mode Video */}
                  <video autoPlay muted loop playsInline className="w-full h-full object-contain rounded hidden">
                    <source src="/automated-interviews-dark.mp4" type="video/mp4" />
                  </video>

                </div>
                {/* 👆 YAHAN TAK 👆 */}
                <div className="p-8 flex-1 flex flex-col">
                  <div className="flex items-center gap-3 mb-3">
                    <CalendarDays size={20} className="text-[#0000cc]" />
                    <h3 className="font-bold text-black">Automated Interviews</h3>
                  </div>
                  <p className="text-[#555555] font-medium leading-relaxed">
                    Connect Calendly , Cal, Hubspot or other booking links. Drag a candidate to "Interviewing" and our system will automatically email them your booking link.
                  </p>
                </div>
              </div>

              {/* 🚀 BENTO 2: Custom Email Templates (SQUARE - 1 Column) */}
              <div className="md:col-span-1 bg-white rounded border border-[#dddddd] overflow-hidden group flex flex-col">
                {/* 👇 YAHAN SE CHANGE KIYA HAI (h-72, p-6, object-contain) 👇 */}
                <div className="h-72 bg-white relative flex items-center justify-center overflow-hidden border-b border-[#dddddd] p-6 md:p-8">
                  
                  {/* 🌞 Light Mode Video */}
                  <video autoPlay muted loop playsInline className="w-full h-full object-contain rounded block">
                    <source src="/email-template-light.mp4" type="video/mp4" />
                  </video>
                  
                  {/* 🌙 Dark Mode Video */}
                  <video autoPlay muted loop playsInline className="w-full h-full object-contain rounded hidden">
                    <source src="/email-template-dark.mp4" type="video/mp4" />
                  </video>

                </div>
                {/* 👆 YAHAN TAK 👆 */}
                <div className="p-8 flex-1 flex flex-col">
                  <div className="flex items-center gap-3 mb-3">
                    <Mail size={20} className="text-[#333333]" />
                    <h3 className="font-bold text-black">Custom Templates</h3>
                  </div>
                  <p className="text-[#555555] font-medium leading-relaxed text-sm">
                    Write your own interview invite emails using smart variables. Every candidate gets a personalized message perfectly tailored to your brand.
                  </p>
                </div>
              </div>

              {/* 🚀 BENTO 3: Team Collab (SQUARE - 1 Column) */}
              <div className="md:col-span-1 bg-white rounded border border-[#dddddd] overflow-hidden group flex flex-col">
                <div className="h-72 bg-white relative flex items-center justify-center overflow-hidden border-b border-[#dddddd] p-6 md:p-8">
                  
                  {/* 🌞 Light Mode Video */}
                  <video autoPlay muted loop playsInline className="w-full h-full object-contain rounded block">
                    <source src="/team-access-light.mp4" type="video/mp4" />
                  </video>
                  
                  {/* 🌙 Dark Mode Video */}
                  <video autoPlay muted loop playsInline className="w-full h-full object-contain rounded hidden">
                    <source src="/team-access-dark.mp4" type="video/mp4" />
                  </video>

                </div>
                <div className="p-8 flex-1 flex flex-col pt-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Users size={18} className="text-[#333333]" />
                    <h3 className="font-bold text-black">Team Access</h3>
                  </div>
                  <p className="text-[#555555] font-medium leading-relaxed text-sm">
                    Invite recruiters and managers to review and hire together.
                  </p>
                </div>
              </div>

              {/* 🚀 BENTO 4: CV Viewer (SQUARE - 1 Column) */}
              <div className="md:col-span-1 bg-white rounded border border-[#dddddd] overflow-hidden group flex flex-col">
                <div className="h-72 bg-white relative flex items-center justify-center overflow-hidden border-b border-[#dddddd] p-6 md:p-8">
                  
                  {/* 🌞 Light Mode Video */}
                  <video autoPlay muted loop playsInline className="w-full h-full object-contain rounded block">
                    <source src="/cv-viewer-light.mp4" type="video/mp4" />
                  </video>
                  
                  {/* 🌙 Dark Mode Video */}
                  <video autoPlay muted loop playsInline className="w-full h-full object-contain rounded hidden">
                    <source src="/cv-viewer-dark.mp4" type="video/mp4" />
                  </video>

                </div>
                <div className="p-8 flex-1 flex flex-col pt-6">
                  <div className="flex items-center gap-3 mb-2">
                    <FileText size={18} className="text-[#333333]" />
                    <h3 className="font-bold text-black">Built-in CV Viewer</h3>
                  </div>
                  <p className="text-[#555555] font-medium leading-relaxed text-sm">
                    Read cover letters and view portfolios in a distraction-free popup.
                  </p>
                </div>
              </div>

              {/* 🚀 BENTO 5: Profile Hub (SQUARE - 1 Column) */}
              <div className="md:col-span-1 bg-white rounded border border-[#dddddd] overflow-hidden group flex flex-col">
                <div className="h-48 relative flex items-center justify-center overflow-hidden px-8">
                  <div className="w-full bg-white rounded border border-[#dddddd] overflow-hidden transform">
                    <div className="h-10"></div>
                    <div className="p-4 pt-2">
                      <div className="h-2 w-1/3 bg-white rounded-full mb-2"></div>
                      <div className="h-1.5 w-full bg-white rounded-full mb-1"></div>
                      <div className="h-1.5 w-2/3 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
                <div className="p-8 flex-1 flex flex-col pt-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Building2 size={18} className="text-[#333333]" />
                    <h3 className="font-bold text-black">Profile Hub</h3>
                  </div>
                  <p className="text-[#555555] font-medium leading-relaxed text-sm">
                    Build trust with applicants using a central company bio and settings.
                  </p>
                </div>
              </div>

            </div>
          </div>
          </div>
      </div>

      {/* 💳 3. PRICING PLANS SECTION */}
      <div id="pricing" className="container mx-auto px-4 py-16 scroll-mt-10">
        
        {/* 🟢 COST COMPARISON BANNER */}
        <div className="max-w-[1250px] mx-auto mb-20 rounded p-8 md:p-12 relative overflow-hidden animate-in fade-in slide-in-from-bottom-8">
          
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10 relative z-10">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/20 text-black font-bold text-xs uppercase tracking-wider mb-4 border border-white/10">
                <AlertOctagon size={14} /> The Industry Trap
              </div>
              <h2 className="text-xl font-bold text-black mb-4">
                Stop paying $299/mo <br className="hidden md:block"/> just to read resumes.
              </h2>
              <p className="text-indigo-100 text-lg font-medium leading-relaxed max-w-xl mx-auto lg:mx-0">
                Other platforms lock your hiring data behind expensive, recurring monthly subscriptions. With HireSkys, you get full enterprise-level ATS power with <strong className="text-black underline decoration-pink-500 underline-offset-4 decoration-2">zero recurring fees</strong>.
              </p>

              {/* 🟢 VIP JADOO: Naya Growth Hack Link yahan add kiya */}
              <div className="mt-6 text-center lg:text-left">
                <Link 
                  href="/blog/zero-budget-hiring-guide" 
                  className="inline-flex items-center gap-2 text-sm font-bold text-black hover:text-pink-200 bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-full border border-white/10"
                >
                  <Sparkles size={14} className="text-pink-400 animate-pulse" />
                  Read our Zero-Budget Hiring Guide &rarr;
                </Link>
              </div>
            </div>

            <div className="w-full lg:w-auto flex flex-col sm:flex-row gap-4 shrink-0">
              <div className="bg-black/20 p-6 rounded border border-white/10 flex flex-col justify-center items-center lg:items-start text-center lg:text-left">
                <span className="text-[#0000cc] font-bold text-xs uppercase tracking-widest mb-2 block">Other Platforms</span>
                <span className="text-3xl font-bold text-white/50 line-through decoration-red-500 decoration-4">$299<span className="text-xl">/mo</span></span>
                <span className="text-sm text-[#0000cc] mt-2 font-medium">Monthly subscriptions</span>
              </div>
              
              <div className="bg-white p-6 rounded border-2 border-[#999999] flex flex-col justify-center items-center lg:items-start text-center lg:text-left transform sm:scale-110 z-10 rotate-1 hover:rotate-0">
                <span className="text-[#0000cc] font-bold text-xs uppercase tracking-widest mb-2 block flex items-center gap-1">
                  <Sparkles size={12} /> HireSkys Way
                </span>
                <span className="text-3xl font-bold text-black flex items-center">
                  $49<span className="text-xl text-[#555555]">/post</span>
                </span>
                <span className="text-sm text-[#008000] mt-2 font-bold flex items-center gap-1">
                  <CheckCircle2 size={14} /> One-time payment
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mb-16 animate-in fade-in fill-mode-both">
          <h2 className="text-xl font-bold text-black mb-4">
            ATS Hiring Packages
          </h2>
          <p className="text-[#555555] font-medium max-w-xl mx-auto text-lg">
            Choose your hiring velocity. Pay once per job post.
          </p>
        </div>

        {/* 🟢 PRICING CARDS (Synced with Billing) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8 max-w-[1250px] mx-auto items-start">
          
          {/* TIER 0: FREE TRIAL */}
          <div className="bg-white rounded border border-[#dddddd] flex flex-col overflow-hidden group h-full">
            <div className="p-8 border-b border-[#dddddd] bg-emerald-50/50">
              <h3 className="font-bold text-black mb-2">Free Trial</h3>
              <p className="text-sm text-[#555555] min-h-[40px]">
                Test our platform risk-free. Get 2 credits to start hiring immediately.
              </p>
              <div className="mt-6 flex items-end gap-1">
                <span className="text-2xl font-bold text-black group-hover:text-emerald-600">$0</span>
              </div>
            </div>
            
            <div className="p-8 flex-1 flex flex-col">
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-start gap-3 text-[#333333] text-sm font-medium">
                  <CheckCircle2 size={20} className="text-[#008000] shrink-0 mt-0.5" /> 
                  <span>5 Free Job Posts</span>
                </li>
                <li className="flex items-start gap-3 text-[#333333] text-sm font-medium">
                  <CheckCircle2 size={20} className="text-[#008000] shrink-0 mt-0.5" /> 
                  <span>Basic Kanban Pipeline</span>
                </li>
                <li className="flex items-start gap-3 text-[#777777] text-sm font-medium">
                  <X size={20} className="shrink-0 mt-0.5" /> 
                  <span>No Premium Features</span>
                </li>
              </ul>
              <div className="mb-4 text-center">
                <Link 
                  href="/blog/zero-budget-hiring-guide" 
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#008000] hover:underline"
                >
                  <HelpCircle size={12} /> Learn how to promote for 100% free
                </Link>
              </div>
              <Link href="/ats-login?plan=trial" className="block w-full py-4 text-center rounded font-bold bg-[#eef4fb] hover:bg-emerald-200 text-[#008000] mt-auto">
                Claim 2 Credits
              </Link>
            </div>
          </div>

          {/* TIER 1: STARTUP ($49) */}
          <div className="bg-white rounded border border-[#dddddd] flex flex-col overflow-hidden group h-full">
            <div className="p-8 border-b border-[#dddddd] bg-slate-50/50">
              <h3 className="font-bold text-black mb-2">Startup</h3>
              <p className="text-sm text-[#555555] min-h-[40px]">
                The essentials for lean teams to manage candidates effectively.
              </p>
              <div className="mt-6 flex items-end gap-1">
                <span className="text-2xl font-bold text-black group-hover:text-indigo-600">$49</span>
                <span className="text-[#555555] font-medium mb-1">/post</span>
              </div>
            </div>
            
            <div className="p-8 flex-1 flex flex-col">
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-start gap-3 text-[#333333] text-sm font-medium">
                  <CheckCircle2 size={20} className="text-[#0000cc] shrink-0 mt-0.5" /> 
                  <span>Unlimited Kanban Pipeline</span>
                </li>
                <li className="flex items-start gap-3 text-[#333333] text-sm font-medium">
                  <CheckCircle2 size={20} className="text-[#0000cc] shrink-0 mt-0.5" /> 
                  <span>Smart App Forms (Location Check)</span>
                </li>
                <li className="flex items-start gap-3 text-[#333333] text-sm font-medium">
                  <CheckCircle2 size={20} className="text-[#0000cc] shrink-0 mt-0.5" /> 
                  <span>Shareable Link for Socials</span>
                </li>
                <li className="flex items-start gap-3 text-[#777777] text-sm font-medium">
                  <X size={20} className="shrink-0 mt-0.5" /> 
                  <span>No AI Automation Features</span>
                </li>
              </ul>
              <Link href="/ats-login?plan=startup" className="block w-full py-4 text-center rounded font-bold bg-white hover:bg-slate-200 text-black mt-auto">
                Select Startup Plan
              </Link>
            </div>
          </div>

          {/* TIER 2: SCALE ($79) - HIGHLIGHTED */}
          <div className="bg-[#5cb85c] rounded border-2 border-[#999999] flex flex-col overflow-hidden relative transform xl:-translate-y-4 xl:scale-105 z-10 h-full">
            <div className="absolute top-0 inset-x-0 h-px"></div>
            
            <div className="p-8 border-b border-[#999999] bg-[#eef4fb] relative">
              <div className="absolute top-6 right-6 text-black text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full flex items-center gap-1">
                <Star size={12} fill="currentColor" /> Most Popular
              </div>
              
              <h3 className="font-bold text-black mb-2">Scale</h3>
              <p className="text-sm text-indigo-100 min-h-[40px] pr-20">
                Automate your hiring with AI filtering and custom screening.
              </p>
              <div className="mt-6 flex items-end gap-1">
                <span className="text-2xl font-bold text-black">$79</span>
                <span className="text-[#0000cc] font-medium mb-1">/post</span>
              </div>
            </div>
            
            <div className="p-8 flex-1 flex flex-col">
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-start gap-3 text-black text-sm font-medium">
                  <CheckCircle2 size={20} className="text-pink-400 shrink-0 mt-0.5" /> 
                  <span><strong className="text-black">Everything in Startup</strong>, plus:</span>
                </li>
                <li className="flex items-center gap-3 text-black text-sm font-bold bg-[#eef4fb] p-2.5 -ml-2.5 rounded border border-[#999999]">
                  <Bot size={20} className="text-pink-400 shrink-0" /> 
                  <span>AI Match Scoring Engine</span>
                </li>
                <li className="flex items-start gap-3 text-indigo-50 text-sm font-medium">
                  <CheckCircle2 size={20} className="text-[#0000cc] shrink-0 mt-0.5" /> 
                  <span>Embed Jobs on Career Page</span>
                </li>
              </ul>
              <Link href="/ats-login?plan=scale" className="block w-full py-4 text-center rounded font-bold bg-white text-[#0000cc] hover:bg-[#eef4fb] mt-auto">
                Select Scale Plan
              </Link>
            </div>
          </div>

          {/* TIER 3: URGENT ($99) */}
          <div className="bg-white rounded border border-[#dddddd] flex flex-col overflow-hidden group h-full">
            <div className="p-8 border-b border-[#dddddd] bg-slate-50/50">
              <h3 className="font-bold text-black mb-2">Urgent</h3>
              <p className="text-sm text-[#555555] min-h-[40px]">
                Maximum priority, cross-posting, and dedicated support.
              </p>
              <div className="mt-6 flex items-end gap-1">
                <span className="text-2xl font-bold text-black group-hover:text-indigo-600">$99</span>
                <span className="text-[#555555] font-medium mb-1">/post</span>
              </div>
            </div>
            
            <div className="p-8 flex-1 flex flex-col">
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-start gap-3 text-[#333333] text-sm font-medium">
                  <CheckCircle2 size={20} className="text-[#0000cc] shrink-0 mt-0.5" /> 
                  <span><strong className="text-black">Everything in Scale</strong>, plus:</span>
                </li>
                <li className="flex items-center gap-3 text-black text-sm font-bold bg-[#eef4fb] p-2.5 -ml-2.5 rounded border border-amber-200">
                  <TrendingUp size={20} className="text-[#333333] shrink-0" /> 
                  <span>Promoted through our job board</span>
                </li>
                <li className="flex items-start gap-3 text-[#333333] text-sm font-medium">
                  <CheckCircle2 size={20} className="text-[#0000cc] shrink-0 mt-0.5" /> 
                  <span>Dedicated Account Manager</span>
                </li>
                <li className="flex items-start gap-3 text-[#333333] text-sm font-medium">
                  <CheckCircle2 size={20} className="text-[#0000cc] shrink-0 mt-0.5" /> 
                  <span>Priority 24/7 VIP Support</span>
                </li>
              </ul>
              <Link href="/ats-login?plan=urgent" className="block w-full py-4 text-center rounded font-bold bg-white hover:bg-slate-200 text-black mt-auto">
                Select Urgent Plan
              </Link>
            </div>
          </div>
        </div>

        {/* 📦 PREMIUM BULK PRICING BANNER */}
        <div className="max-w-[1250px] mx-auto mt-12 bg-white rounded border border-[#dddddd] p-8 md:p-12 flex flex-col lg:flex-row items-center justify-between gap-10 animate-in fade-in slide-in-from-bottom-8 relative overflow-hidden group">

          <div className="flex-1 text-center lg:text-left relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-[#dddddd] text-[#777777] font-bold text-xs uppercase tracking-wider mb-4">
              <Layers size={14} className="text-[#0000cc]" /> Enterprise Option
            </div>
            <h3 className="font-bold text-black mb-3">
              Hiring at Scale? Buy in Bulk.
            </h3>
            <p className="text-[#777777] font-medium text-lg max-w-lg mx-auto lg:mx-0">
             Everything in Urgent plan plus; Lock in volume discounts with our <strong className="text-black">Scale Pass</strong>. Post whenever you want—your credits never expire.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-5 w-full lg:w-auto shrink-0 justify-center relative z-10">
            {/* 5 Jobs Pack */}
            <div className="bg-slate-800/40 px-6 py-6 rounded border border-[#dddddd] text-center flex flex-col justify-center hover:bg-slate-800/80 min-w-[200px]">
              <div>
                <div className="text-xs font-bold text-[#777777] mb-1 uppercase tracking-wider">5 Job Pack</div>
                <div className="text-3xl font-bold text-black mb-1">$445</div>
                <div className="text-sm font-medium text-[#555555]">($89 / post)</div>
              </div>
              <Link href="/ats-login?plan=bulk" className="mt-4 w-full py-3 bg-slate-700/80 hover:bg-slate-600 text-black font-bold rounded text-sm flex items-center justify-center">
                Select 5 Credits
              </Link>
            </div>
            
            {/* 10 Jobs Pack - Premium Highlight */}
            <div className="px-6 py-6 rounded border border-[#999999] text-center relative overflow-hidden transform min-w-[220px]">
              <div className="absolute top-0 inset-x-0 h-1"></div>
              <div className="absolute top-3 -right-8 bg-pink-500 text-black text-[10px] font-bold uppercase tracking-widest px-8 py-1 transform rotate-45">
                Save 20%
              </div>
              
              <div>
                <div className="text-xs font-bold text-[#0000cc] mb-1 uppercase tracking-wider mt-1">10 Job Pack</div>
                <div className="text-3xl font-bold text-black mb-1">$790</div>
                <div className="text-sm font-medium text-indigo-300/70">($79 / post)</div>
              </div>
              <Link href="/ats-login?plan=bulk" className="mt-4 w-full py-3 bg-white text-indigo-900 hover:bg-[#eef4fb] font-bold rounded flex items-center justify-center gap-2 text-sm">
                Get Bulk Credits <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
{/* 🙋‍♂️ 4. FREQUENTLY ASKED QUESTIONS (FAQs) */}
      <div className="py-24 hs-wrap">
        <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-8">
          <h2 className="text-xl font-bold text-black mb-4">Got Questions?</h2>
          <p className="text-[#555555] font-medium text-lg">
            Everything you need to know about HireSkys ATS and billing.
          </p>
        </div>

        <div className="space-y-4">
          
          {/* FAQ 1 */}
          <details className="group bg-white rounded border border-[#dddddd] [&_summary::-webkit-details-marker]:hidden open:border-indigo-300">
            <summary className="flex items-center justify-between p-6 cursor-pointer font-bold text-lg text-black select-none">
              Is there a monthly subscription fee?
              <span className="ml-4 flex-shrink-0 group-open:-rotate-180 text-[#0000cc] bg-[#eef4fb] p-2 rounded-full">
                <ChevronDown size={20} />
              </span>
            </summary>
            <div className="px-6 pb-6 text-[#555555] font-medium leading-relaxed">
              No! Unlike traditional ATS platforms that trap you in expensive $299/month contracts, HireSkys uses a pay-per-post model. You only pay when you actively need to hire, with zero recurring hidden fees.
            </div>
          </details>

          {/* FAQ 2 */}
          <details className="group bg-white rounded border border-[#dddddd] [&_summary::-webkit-details-marker]:hidden open:border-indigo-300">
            <summary className="flex items-center justify-between p-6 cursor-pointer font-bold text-lg text-black select-none">
              How do the free trial credits work?
              <span className="ml-4 flex-shrink-0 group-open:-rotate-180 text-[#0000cc] bg-[#eef4fb] p-2 rounded-full">
                <ChevronDown size={20} />
              </span>
            </summary>
            <div className="px-6 pb-6 text-[#555555] font-medium leading-relaxed">
              When you create a new employer account, we instantly credit your account with 2 Free Job Posts. You can publish jobs, manage candidates on the Kanban board, and test our core features completely free without entering a credit card.
            </div>
          </details>

          {/* FAQ 3 */}
          <details className="group bg-white rounded border border-[#dddddd] [&_summary::-webkit-details-marker]:hidden open:border-indigo-300">
            <summary className="flex items-center justify-between p-6 cursor-pointer font-bold text-lg text-black select-none">
              Do my bulk job credits expire?
              <span className="ml-4 flex-shrink-0 group-open:-rotate-180 text-[#0000cc] bg-[#eef4fb] p-2 rounded-full">
                <ChevronDown size={20} />
              </span>
            </summary>
            <div className="px-6 pb-6 text-[#555555] font-medium leading-relaxed">
              Never. If you purchase a 5-Pack or 10-Pack Enterprise bundle to lock in the volume discount, those credits will stay in your account forever until you decide to use them.
            </div>
          </details>

          {/* FAQ 4 */}
          <details className="group bg-white rounded border border-[#dddddd] [&_summary::-webkit-details-marker]:hidden open:border-indigo-300">
            <summary className="flex items-center justify-between p-6 cursor-pointer font-bold text-lg text-black select-none">
              Can I post hybrid or on-site jobs?
              <span className="ml-4 flex-shrink-0 group-open:-rotate-180 text-[#0000cc] bg-[#eef4fb] p-2 rounded-full">
                <ChevronDown size={20} />
              </span>
            </summary>
            <div className="px-6 pb-6 text-[#555555] font-medium leading-relaxed">
              No. HireSkys is strictly a 100% remote job platform. We manually review every job post to ensure it meets our remote-only standard. This maintains high trust with our global talent pool and ensures you only get applicants looking for remote work.
            </div>
          </details>

          {/* FAQ 5 */}
          <details className="group bg-white rounded border border-[#dddddd] [&_summary::-webkit-details-marker]:hidden open:border-indigo-300">
            <summary className="flex items-center justify-between p-6 cursor-pointer font-bold text-lg text-black select-none">
              How does the AI Match Scoring work?
              <span className="ml-4 flex-shrink-0 group-open:-rotate-180 text-[#0000cc] bg-[#eef4fb] p-2 rounded-full">
                <ChevronDown size={20} />
              </span>
            </summary>
            <div className="px-6 pb-6 text-[#555555] font-medium leading-relaxed">
              Available on the Scale and Urgent plans, our AI engine automatically analyzes the candidate's resume, screening answers, and location against your original job description. It generates a 1-100% match score instantly, saving you hours of manual screening.
            </div>
          </details>

        </div>
      </div>
      </div>
    </div>
  );
}
