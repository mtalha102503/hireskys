import React from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next'; // ✅ SEO type import
import { 
  Search, ShieldCheck, Zap, 
  CheckCircle, ArrowRight, Target, FileText, Send, AlertTriangle
} from 'lucide-react';

// 🔥 SEO METADATA FOR "HOW IT WORKS" PAGE
export const metadata: Metadata = {
  title: 'How It Works | Stop Applying to Ghost Jobs',
  description: 'Discover how HireSkys curates premium, verified remote jobs daily. We manually filter out ghost jobs and 3-month-old listings so you only apply to real roles less than 24 hours old. 100% Free.',
  keywords: ['how hireskys works', 'verified remote jobs', 'find real remote work', 'no ghost jobs', 'daily remote job drops', 'premium job curation'],
  alternates: {
    canonical: 'https://www.hireskys.com/how-it-works', // Apne actual route path ke mutabiq adjust karlena
  },
  openGraph: {
    title: 'How HireSkys Works | Premium Remote Jobs',
    description: 'We manually filter out ghost jobs so you only apply to roles less than 24 hours old. No signups, 100% free premium data.',
    url: 'https://www.hireskys.com/how-it-works',
    siteName: 'HireSkys',
    images: [{
      url: '/og-main.png', 
      width: 1200,
      height: 630,
      alt: 'How HireSkys curates remote jobs',
    }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How It Works | HireSkys Premium Jobs',
    description: 'We manually filter out ghost jobs so you only apply to roles less than 24 hours old.',
  }
};

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-white font-sans text-black">
      <Navbar />

      {/* --- HERO SECTION --- */}
      <div className="relative pt-32 pb-20 px-4 overflow-hidden bg-white text-black text-center">
          {/* Background Gradients */}
          
          <div className="relative z-10 hs-wrap space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 text-sm font-bold uppercase tracking-wide">
                  <ShieldCheck size={16} /> 100% Free • No Signup Required
              </div>
              <h1 className="hs-h1">
                  Stop Applying to Ghost Jobs. <br/>
                  <span className="">Get Today's Premium Roles.</span>
              </h1>
              <p className="text-xl text-[#777777] max-w-2xl mx-auto leading-relaxed">
                  Other platforms waste your time with 3-month-old jobs disguised as "New". 
                  We hand-pick and manually format real global jobs daily. <strong className="text-black">Our Promise: No job is older than 24 hours.</strong>
              </p>
          </div>
      </div>

      {/* --- THE 4-STEP PROCESS (How we work for you) --- */}
      <div className="py-20 hs-wrap">
          <div className="text-center mb-16">
              <h2 className="text-xl font-bold text-black mb-4">Behind The Scenes 🛠️</h2>
              <p className="text-[#555555]">How we deliver the most premium remote job data on the internet.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Step 1 */}
              <div className="relative p-8 bg-white rounded border border-[#dddddd] group">
                  <div className="absolute -top-6 left-8 w-12 h-12 bg-[#5cb85c] text-white rounded flex items-center justify-center font-bold text-xl">1</div>
                  <div className="mt-6 space-y-4">
                      <div className="w-14 h-14 bg-[#eef4fb] text-[#0000cc] rounded-full flex items-center justify-center">
                          <Search size={28} />
                      </div>
                      <h3 className="font-bold text-black">The Morning Scrape</h3>
                      <p className="text-[#555555] text-sm leading-relaxed">
                          Every morning, our custom scrapers hunt across the web to find only the latest global remote opportunities posted within the last few hours.
                      </p>
                  </div>
              </div>

              {/* Step 2 */}
              <div className="relative p-8 bg-white rounded border border-[#dddddd] group">
                  <div className="absolute -top-6 left-8 w-12 h-12 bg-[#5cb85c] text-white rounded flex items-center justify-center font-bold text-xl">2</div>
                  <div className="mt-6 space-y-4">
                      <div className="w-14 h-14 bg-[#eef4fb] text-[#0000cc] rounded-full flex items-center justify-center">
                          <FileText size={28} />
                      </div>
                      <h3 className="font-bold text-black">Manual Curation</h3>
                      <p className="text-[#555555] text-sm leading-relaxed">
                          We don't do automated junk. Our team manually reviews each job, removes spam, and formats the description beautifully so it's perfectly readable for you.
                      </p>
                  </div>
              </div>

              {/* Step 3 */}
              <div className="relative p-8 bg-white rounded border border-[#dddddd] group">
                  <div className="absolute -top-6 left-8 w-12 h-12 bg-[#5cb85c] text-white rounded flex items-center justify-center font-bold text-xl">3</div>
                  <div className="mt-6 space-y-4">
                      <div className="w-14 h-14 bg-[#eef4fb] text-[#333333] rounded-full flex items-center justify-center">
                          <Send size={28} />
                      </div>
                      <h3 className="font-bold text-black">Daily Live Drops</h3>
                      <p className="text-[#555555] text-sm leading-relaxed">
                          Once our premium batch is formatted and verified, it goes live. Users with a profile also get an exclusive ping directly via <strong className="text-[#333333]">Telegram</strong>. 
                      </p>
                  </div>
              </div>

              {/* Step 4 */}
              <div className="relative p-8 bg-white rounded border border-[#dddddd] group">
                  <div className="absolute -top-6 left-8 w-12 h-12 bg-[#5cb85c] text-white rounded flex items-center justify-center font-bold text-xl">4</div>
                  <div className="mt-6 space-y-4">
                      <div className="w-14 h-14 bg-[#eef4fb] text-[#008000] rounded-full flex items-center justify-center">
                          <Zap size={28} />
                      </div>
                      <h3 className="font-bold text-black">Zero-Friction Apply</h3>
                      <p className="text-[#555555] text-sm leading-relaxed">
                          See a job you like? Apply directly. <strong className="text-[#333333]">No account creation, no paywalls, no hidden fees.</strong> 100% free premium data, forever.
                      </p>
                  </div>
              </div>
          </div>
      </div>

      {/* --- THE REALITY CHECK (Why traditional boards suck) --- */}
      <div className="bg-white py-24 text-black relative overflow-hidden">
          <div className="hs-wrap relative z-10">
              <div className="flex flex-col md:flex-row items-center gap-12">
                  
                  {/* Left Text */}
                  <div className="flex-1 space-y-6">
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-500/10 text-red-400 text-xs font-bold rounded-lg border border-red-500/20">
                          <AlertTriangle size={14} /> The Industry Dirty Secret
                      </div>
                      <h2 className="text-xl font-bold text-black">
                          The "Fake New" Trap. <br/>
                          <span className="text-[#0000cc]">Why your applications fail.</span>
                      </h2>
                      <p className="text-[#777777] text-lg leading-relaxed">
                          90% of job boards recycle dead jobs. They take roles that are 2 or 3 months old, slap a shiny "New" tag on them, and make you waste your energy applying to ghost positions. 
                      </p>
                      <ul className="space-y-4 mt-4">
                          <li className="flex items-start gap-3">
                              <CheckCircle className="text-[#008000] mt-1 flex-shrink-0" size={20} />
                              <span><strong>The 24-Hour Rule:</strong> We promise that every single job on HireSkys is less than 1 day old. Period.</span>
                          </li>
                          <li className="flex items-start gap-3">
                              <CheckCircle className="text-[#008000] mt-1 flex-shrink-0" size={20} />
                              <span><strong>Real Global Roles:</strong> We only curate high-quality, verified remote jobs from legitimate companies.</span>
                          </li>
                          <li className="flex items-start gap-3">
                              <CheckCircle className="text-[#008000] mt-1 flex-shrink-0" size={20} />
                              <span><strong>Premium Formatting:</strong> We clean up messy job descriptions so you can instantly see the salary, requirements, and tech stack.</span>
                          </li>
                      </ul>
                  </div>

                  {/* Right Visual Card */}
                  <div className="flex-1 w-full">
                      <div className="bg-slate-900/50 border border-[#dddddd] p-8 rounded relative">
                          <div className="absolute -top-4 -right-4 bg-emerald-500 text-white px-4 py-1 rounded-full text-xs font-bold">100% VERIFIED</div>
                          
                          <div className="space-y-6">
                              <div className="flex justify-between items-center text-sm text-[#777777] mb-2 border-b border-[#dddddd] pb-2">
                                  <span>Job Authenticity Check</span>
                                  <span>Listing Age</span>
                              </div>
                              
                              {/* Comparison Bar 1 - Bad Guys */}
                              <div>
                                  <div className="flex justify-between text-[#777777] font-bold text-sm mb-2">
                                      <span>Other Job Boards</span>
                                      <span className="text-red-400">2-3 Months Old</span>
                                  </div>
                                  <div className="w-full h-3 bg-white rounded-full flex">
                                      <div className="w-full h-3 bg-red-500/50 rounded-full flex items-center justify-center relative overflow-hidden">
                                        <div className="absolute inset-0 opacity-20 mix-blend-overlay" style={{ backgroundImage: "url(/stripe-pattern.svg)" }}></div>
                                      </div>
                                  </div>
                                  <p className="text-xs text-[#555555] mt-1">Ghost jobs with fake "New" tags.</p>
                              </div>

                              {/* Comparison Bar 2 - HireSkys */}
                              <div className="pt-4 border-t border-[#dddddd]">
                                  <div className="flex justify-between text-[#0000cc] font-bold text-sm mb-2">
                                      <span className="flex items-center gap-2"><Target size={14}/> HireSkys Premium Data</span>
                                      <span className="text-emerald-400">&lt; 24 Hours</span>
                                  </div>
                                  <div className="w-full h-3 bg-white rounded-full relative overflow-hidden">
                                      <div className="absolute top-0 left-0 h-full w-[15%] rounded-full"></div>
                                  </div>
                                  <p className="text-xs text-[#777777] mt-1 font-medium">Manually verified, fresh, and actively hiring.</p>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* --- CTA SECTION --- */}
      <div className="py-20 px-4 text-center">
          <div className="max-w-3xl mx-auto text-black rounded p-10 md:p-16 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full opacity-10" style={{ backgroundImage: "url(/pattern.svg)" }} />
              
              <div className="relative z-10 space-y-6">
                  <h2 className="text-xl font-bold text-black">Ready to apply to real jobs?</h2>
                  <p className="text-indigo-100 text-lg max-w-xl mx-auto">
                      Stop wasting your energy on closed positions. Browse today's manually verified, premium global roles completely free.
                  </p>
                  <div className="pt-4">
                      <Link href="/" className="inline-flex items-center justify-center gap-2 px-10 py-4 bg-white text-[#0000cc] font-bold rounded hover:bg-[#eef4fb] transform w-full sm:w-auto">
                          Browse Today's Jobs <ArrowRight size={20}/>
                      </Link>
                  </div>
                  <p className="text-sm text-[#0000cc] mt-4 opacity-80">
                      Zero signups. Zero hidden fees. 100% free premium data.
                  </p>
              </div>
          </div>
      </div>

    </div>
  );
}
