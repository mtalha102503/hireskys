"use client";
import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { 
  DollarSign, TrendingUp, Globe, Code, PenTool, BarChart3, 
  ArrowRight, Search, Smartphone, Video, Layout, Edit3, Cpu, Info, 
  Calculator, CheckCircle, Flame, Share2, Copy, Check
} from 'lucide-react';

// --- 📊 COMPLETE SALARY DATA (BASE ANNUAL) ---
const SALARY_DATA: Record<string, any> = {
  "Development": {
    icon: Code,
    color: "text-[#0000cc] bg-[#eef4fb]",
    roles: [
      { title: "React Developer", us: 135000, global: 70000, demand: "High Demand" },
      { title: "Next.js Engineer", us: 145000, global: 80000, demand: "🔥 Exploding" },
      { title: "Node.js Backend", us: 130000, global: 75000, demand: "High Demand" },
      { title: "Python Developer", us: 140000, global: 85000, demand: "Very High" },
      { title: "Shopify Developer", us: 110000, global: 55000, demand: "Stable" },
      { title: "WordPress Dev", us: 90000, global: 45000, demand: "Steady" },
      { title: "Web3 / Blockchain", us: 180000, global: 110000, demand: "Volatile" },
      { title: "Frontend Engineer", us: 125000, global: 65000, demand: "High Demand" },
      { title: "Backend Engineer", us: 135000, global: 75000, demand: "High Demand" },
    ]
  },
  "Mobile App": {
    icon: Smartphone,
    color: "text-[#0000cc] bg-[#eef4fb]",
    roles: [
      { title: "React Native", us: 130000, global: 70000, demand: "High Demand" },
      { title: "Flutter Developer", us: 115000, global: 65000, demand: "Rising" },
      { title: "iOS (Swift)", us: 140000, global: 80000, demand: "Stable" },
      { title: "Android (Kotlin)", us: 135000, global: 75000, demand: "Stable" },
    ]
  },
  "New Era (AI)": {
    icon: Cpu,
    color: "text-[#008000] bg-[#eef4fb]",
    roles: [
      { title: "AI Engineer", us: 220000, global: 140000, demand: "🚀 Nuclear" },
      { title: "Automation Expert", us: 130000, global: 80000, demand: "🔥 Exploding" },
      { title: "LLM Specialist", us: 250000, global: 160000, demand: "🚀 Nuclear" },
      { title: "Python Scripting", us: 110000, global: 60000, demand: "High Demand" },
    ]
  },
  "Video & Motion": {
    icon: Video,
    color: "text-red-600 bg-[#eef4fb]",
    roles: [
      { title: "Video Editor", us: 85000, global: 45000, demand: "High Demand" },
      { title: "Premiere Pro Expert", us: 90000, global: 50000, demand: "Stable" },
      { title: "After Effects", us: 100000, global: 60000, demand: "High Demand" },
      { title: "3D Artist", us: 110000, global: 65000, demand: "Rising" },
      { title: "Thumbnail Artist", us: 60000, global: 35000, demand: "🔥 Viral" },
      { title: "Short Form Editor", us: 80000, global: 45000, demand: "🔥 Exploding" },
    ]
  },
  "Design & UI": {
    icon: Layout,
    color: "text-[#333333] bg-[#eef4fb]",
    roles: [
      { title: "UI/UX Designer", us: 115000, global: 65000, demand: "High Demand" },
      { title: "Figma Expert", us: 100000, global: 55000, demand: "Very High" },
      { title: "Web Design", us: 95000, global: 50000, demand: "Stable" },
      { title: "Logo Design", us: 80000, global: 40000, demand: "Saturated" },
      { title: "Graphic Design", us: 75000, global: 35000, demand: "Steady" },
    ]
  },
  "Marketing": {
    icon: Globe,
    color: "text-[#0000cc] bg-[#eef4fb]",
    roles: [
      { title: "SEO Specialist", us: 95000, global: 50000, demand: "High Demand" },
      { title: "Facebook Ads", us: 105000, global: 60000, demand: "Very High" },
      { title: "Google Ads", us: 110000, global: 65000, demand: "Stable" },
      { title: "Email Marketing", us: 90000, global: 50000, demand: "Rising" },
      { title: "Copywriter", us: 100000, global: 55000, demand: "High Demand" },
      { title: "Growth Hacker", us: 140000, global: 85000, demand: "🔥 Exploding" },
    ]
  },
  "Writing": {
    icon: Edit3,
    color: "text-[#333333] bg-[#eef4fb]",
    roles: [
      { title: "Ghostwriter", us: 120000, global: 70000, demand: "🔥 Viral" },
      { title: "Technical Writer", us: 110000, global: 60000, demand: "Stable" },
      { title: "Scriptwriter", us: 95000, global: 50000, demand: "Rising" },
      { title: "Content Writer", us: 75000, global: 40000, demand: "Saturated" },
    ]
  }
};

// --- 🔢 PPP DATA ---
const PPP_RATES: Record<string, number> = {
    "Pakistan": 4.5, "India": 4.2, "Nigeria": 4.0, "Philippines": 3.8,
    "Brazil": 3.2, "Eastern Europe": 2.5, "UK": 1.1, "Canada": 1.2
};

export default function SalaryGuide() {
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<'yearly' | 'monthly' | 'hourly'>('yearly');
  const [copied, setCopied] = useState(false);
  
  // Calculator State
  const [salaryInput, setSalaryInput] = useState<number | "">("");
  const [selectedCountry, setSelectedCountry] = useState("Pakistan");
  const [calculatedValue, setCalculatedValue] = useState<number | null>(null);

  const handleCalculate = () => {
      if (typeof salaryInput === 'number') {
          const multiplier = PPP_RATES[selectedCountry];
          setCalculatedValue(Math.floor(salaryInput * multiplier));
      }
  };

  // --- SHARE FUNCTION (TRAFFIC MAGNET) ---
  const handleShare = async () => {
    const shareData = {
        title: 'Remote Salary Guide 2026 | HireSkys',
        text: 'Stop guessing your worth. Check the real 2026 Remote Salary Benchmarks on HireSkys! 🚀',
        url: window.location.href,
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
        } catch (err) { console.log(err); }
    } else {
        try {
            await navigator.clipboard.writeText(`${shareData.text} \n${shareData.url}`);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch (err) { console.log(err); }
    }
  };

  // Helper to format currency
  const formatSalary = (amount: number) => {
      if (viewMode === 'hourly') {
          // Approx 2000 working hours/year
          const hourly = Math.round(amount / 2000);
          return `$${hourly}/hr`;
      }
      if (viewMode === 'monthly') {
          const monthly = Math.round(amount / 12);
          return `$${monthly.toLocaleString()}/mo`;
      }
      return `$${(amount / 1000).toFixed(0)}k/yr`;
  };

  // Filter Logic
  const filteredData = Object.entries(SALARY_DATA).reduce((acc, [category, data]) => {
    const matchingRoles = data.roles.filter((role: any) => 
      role.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      category.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (matchingRoles.length > 0) acc[category] = { ...data, roles: matchingRoles };
    return acc;
  }, {} as Record<string, any>);

  return (
    <div className="min-h-screen bg-white font-sans text-black">
      <Navbar />

      <main className="py-12 md:py-20 hs-wrap">
        
        {/* HERO */}
        <div className="text-center mb-12 space-y-6 relative">
          
          {/* 🌟 VIRAL SHARE BUTTON (Top Right) */}
          <div className="absolute top-0 right-0 hidden md:block">
             <button 
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-2 bg-white rounded-full text-sm font-bold text-[#0000cc] border border-[#dddddd]"
             >
                {copied ? <CheckCircle size={16} /> : <Share2 size={16} />}
                {copied ? 'Link Copied!' : 'Share Guide'}
             </button>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#eef4fb] text-[#008000] font-bold text-sm mb-4 border border-green-200">
            <DollarSign size={16} /> Updated for 2026 Market
          </div>
          <h1 className="hs-h1">
            Know Your <span className="">Real Worth</span>
          </h1>
          <p className="text-lg md:text-xl text-[#555555] max-w-2xl mx-auto">
            Comprehensive salary benchmarks for remote roles. <br/>
            Compare Annual, Monthly, and Hourly rates instantly.
          </p>

          {/* 🔘 3-WAY TOGGLE (YEARLY | MONTHLY | HOURLY) */}
          <div className="flex justify-center gap-2 mt-8 flex-wrap">
              {['yearly', 'monthly', 'hourly'].map((mode) => (
                  <button 
                    key={mode}
                    onClick={() => setViewMode(mode as any)}
                    className={`px-6 py-2 rounded-full text-sm font-bold capitalize${
                        viewMode === mode 
                        ? 'bg-[#5cb85c] text-white transform scale-105' 
                        : 'bg-white text-[#555555] border border-[#dddddd] hover:bg-[#eef4fb]'
                    }`}
                  >
                      {mode === 'yearly' ? 'Annual Salary' : mode === 'monthly' ? 'Monthly Pay' : 'Hourly Rate'}
                  </button>
              ))}
          </div>

          {/* Mobile Share Button (Visible only on mobile) */}
          <div className="md:hidden mt-6 flex justify-center">
             <button onClick={handleShare} className="text-[#0000cc] font-bold flex items-center gap-2 text-sm">
                <Share2 size={16} /> Share this Guide
             </button>
          </div>

          <div className="max-w-xl mx-auto relative mt-8">
             <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-[#777777]">
                <Search size={20} />
             </div>
             <input 
                type="text" 
                placeholder="Search specific role (e.g. 'Ghostwriter', 'React')..." 
                className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full pr-4"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
             />
          </div>
        </div>

        {/* 🧮 LIFESTYLE CALCULATOR */}
        <div className="rounded p-8 md:p-12 mb-16 text-black relative overflow-hidden border border-[#999999]">
            <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
                <div>
                    <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border border-white/10">
                        <Calculator size={14}/> Lifestyle Calculator
                    </div>
                    <h2 className="text-xl font-bold text-black mb-4">Are you richer than you think?</h2>
                    <p className="text-[#0000cc] text-lg leading-relaxed mb-6">
                        Earning <strong>$3,000/mo</strong> remotely in Pakistan or India often buys a better lifestyle than earning <strong>$10,000/mo</strong> in New York due to PPP.
                    </p>
                    <p className="text-sm text-[#0000cc]">
                        *Check your "US Equivalent" salary power.
                    </p>
                </div>

                <div className="bg-white/10 p-6 rounded border border-white/10">
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-[#0000cc] uppercase ml-1">Your Annual Salary (USD)</label>
                            <div className="relative mt-2">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]">$</span>
                                <input 
                                    type="number" 
                                    className="hs-input w-full pl-8 pr-4 text-black placeholder:text-[#777777]"
                                    placeholder="e.g. 30000"
                                    value={salaryInput}
                                    onChange={(e) => setSalaryInput(Number(e.target.value))}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-[#0000cc] uppercase ml-1">Where do you live?</label>
                            <select 
                                className="hs-input w-full mt-2 text-black appearance-none"
                                value={selectedCountry}
                                onChange={(e) => setSelectedCountry(e.target.value)}
                            >
                                {Object.keys(PPP_RATES).map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <button 
                            onClick={handleCalculate}
                            className="hs-btn-green w-full"
                        >
                            Calculate Power 🚀
                        </button>

                        {calculatedValue && (
                            <div className="mt-4 p-4 bg-green-500/20 border border-green-500/50 rounded text-center animate-in fade-in zoom-in">
                                <p className="text-green-300 text-sm font-bold uppercase mb-1">Your NYC Lifestyle Equivalent</p>
                                <p className="text-3xl font-bold text-black">${calculatedValue.toLocaleString()}<span className="text-lg opacity-70">/yr</span></p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>

        {/* 📉 SALARY TABLES */}
        <div className="space-y-12">
            {Object.entries(filteredData).map(([category, data]) => {
                const Icon = data.icon;
                return (
                    <div key={category} className="bg-white rounded border border-[#dddddd] overflow-hidden">
                        <div className="p-6 md:p-8 border-b border-[#dddddd] flex flex-col md:flex-row md:items-center gap-4 bg-slate-50/50">
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded${data.color}`}><Icon size={24} /></div>
                                <h2 className="text-xl font-bold text-black">{category}</h2>
                            </div>
                            <div className="hidden md:flex ml-auto items-center gap-2 text-xs font-medium text-[#555555] bg-white px-3 py-1 rounded-full border border-[#dddddd]">
                                <Info size={12}/> Showing {viewMode} compensation
                            </div>
                        </div>

                        <div className="hidden md:grid grid-cols-12 gap-4 px-8 py-4 bg-white text-sm font-bold text-[#555555] uppercase tracking-wider">
                            <div className="col-span-4">Role</div>
                            <div className="col-span-3 text-[#0000cc]">🇺🇸 US / Tier-1</div>
                            <div className="col-span-3 text-[#555555]">🌍 Global Avg.</div>
                            <div className="col-span-2 text-right">Demand Level</div>
                        </div>

                        <div className="divide-y divide-[#dddddd]">
                            {data.roles.map((role: any, idx: number) => {
                                const isExploding = role.demand.includes('Exploding') || role.demand.includes('Nuclear') || role.demand.includes('Viral');
                                const isHigh = role.demand.includes('High') || role.demand.includes('Very High');
                                
                                return (
                                    <div key={idx} className="group hover:bg-[#eef4fb] p-6 md:px-8 md:py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                                        
                                        {/* Role Title */}
                                        <div className="col-span-4 font-bold text-lg text-black">{role.title}</div>
                                        
                                        {/* US Rate */}
                                        <div className="col-span-3 flex flex-col md:block">
                                            <span className="md:hidden text-xs text-[#0000cc] font-bold uppercase mb-1">US Rate</span>
                                            <span className="font-mono font-medium text-[#0000cc] bg-[#eef4fb] px-2 py-1 rounded w-fit">
                                                {formatSalary(role.us)}
                                            </span>
                                        </div>

                                        {/* Global Rate */}
                                        <div className="col-span-3 flex flex-col md:block">
                                            <span className="md:hidden text-xs text-[#555555] font-bold uppercase mb-1">Global Rate</span>
                                            <span className="font-mono text-[#555555]">
                                                {formatSalary(role.global)}
                                            </span>
                                        </div>

                                        {/* Demand Badge */}
                                        <div className="col-span-2 flex items-center md:justify-end gap-2">
                                            <span className={`text-xs font-bold px-2 py-1 rounded flex items-center gap-1${
                                                isExploding 
                                                ? 'bg-[#eef4fb] text-[#333333] animate-pulse' 
                                                : isHigh 
                                                    ? 'bg-[#eef4fb] text-[#008000]' 
                                                    : 'bg-white text-[#555555]'
                                            }`}>
                                                {isExploding ? <Flame size={12} className="fill-current"/> : isHigh ? <TrendingUp size={12}/> : <CheckCircle size={12}/>} 
                                                {role.demand}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>

        {/* CTA */}
        <div className="text-center max-w-2xl mx-auto mt-20">
            <h2 className="text-xl font-bold text-black mb-6">Ready to upgrade your income?</h2>
            <Link href="/" className="hs-btn-green inline-flex items-center gap-2">
                Find High Paying Jobs <ArrowRight size={20} />
            </Link>
        </div>

      </main>
    </div>
  );
}