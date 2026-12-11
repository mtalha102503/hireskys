"use client";
import Navbar from '@/components/Navbar';
import Image from 'next/image';
import Link from 'next/link';
import { Quote, Star, TrendingUp, Clock, Briefcase, ArrowRight, CheckCircle } from 'lucide-react';

export default function SuccessStories() {
  
  // Placeholder Data (Future mein database se aa sakta hai)
  const stories = [
    {
      id: 1,
      name: "Sarah Jenkins",
      role: "Senior React Developer",
      company: "FinTech Startup (Remote)",
      image: "/story1.png", // Public folder mein image daalna
      quote: "I was tired of Upwork bidding wars. HireSkys' radar found a direct hiring tweet 10 minutes after it was posted. I emailed them, skipped the queue, and got hired in 3 days.",
      stats: [
        { label: "Time to Hire", value: "3 Days" },
        { label: "Salary Hike", value: "+40%" },
        { label: "Source", value: "Twitter Radar" }
      ]
    },
    {
      id: 2,
      name: "Omar Farooq",
      role: "Video Editor",
      company: "YouTuber (2M Subs)",
      image: "/story2.png",
      quote: "Most job boards only have corporate roles. HireSkys found a hidden post from a big YouTuber looking for an editor. It wasn't listed anywhere else. Now I'm on a $3k monthly retainer.",
      stats: [
        { label: "Time to Hire", value: "24 Hours" },
        { label: "Contract", value: "Retainer" },
        { label: "Source", value: "YouTube Community" }
      ]
    },
    {
      id: 3,
      name: "David Chen",
      role: "UX Designer",
      company: "SaaS Agency",
      image: "/story3.png",
      quote: "I applied to 50 jobs on LinkedIn and heard nothing. On HireSkys, I applied to 3 'Verified' jobs. Got 2 interviews the next day. The 'No-Scam' filter saves so much time.",
      stats: [
        { label: "Time to Hire", value: "1 Week" },
        { label: "Interviews", value: "2/3 Applications" },
        { label: "Source", value: "LinkedIn Deep Search" }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-black">
      
      <Navbar />

      <main className="py-12 md:py-20 hs-wrap">
        
        {/* HERO SECTION */}
        <div className="text-center mb-20 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#eef4fb] text-[#008000] font-bold text-sm mb-4">
            <Star size={16} className="fill-current" /> Real Results, Real People.
          </div>
          <h1 className="hs-h1">
            From "Hidden Gem" to <br className="hidden md:block" />
            <span className="text-[#0000cc]">Hired in Record Time.</span>
          </h1>
          <p className="text-lg md:text-xl text-[#555555] max-w-2xl mx-auto leading-relaxed">
            See how smart freelancers and developers are skipping the competition by using the HireSkys Radar.
          </p>
        </div>

        {/* FEATURED STORIES GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {stories.map((story) => (
            <div key={story.id} className="flex flex-col h-full bg-white rounded overflow-hidden border border-[#dddddd]">
              
              {/* Image Header */}
              <div className="h-48 bg-white relative">
                {/* User Image */}
                <div className="absolute -bottom-10 left-8">
                    <div className="h-20 w-20 rounded border-4 border-white bg-[#eef4fb] overflow-hidden relative">
                         <Image src={story.image} alt={story.name} fill className="object-cover" />
                         {/* Note: Agar image na ho to yahan fallback code laga dena */}
                    </div>
                </div>
                {/* Quote Icon Background */}
                <Quote className="absolute top-4 right-4 text-black h-24 w-24 opacity-50" />
              </div>

              {/* Content Body */}
              <div className="p-8 pt-12 flex-1 flex flex-col">
                <div className="mb-4">
                    <h3 className="font-bold text-black">{story.name}</h3>
                    <p className="text-[#0000cc] text-sm font-medium">{story.role}</p>
                    <p className="text-[#777777] text-xs mt-1">Hired at {story.company}</p>
                </div>

                <p className="text-[#555555] italic mb-6 leading-relaxed text-sm">
                  "{story.quote}"
                </p>

                <div className="mt-auto space-y-3">
                    <div className="h-px w-full bg-white mb-4" />
                    {/* Metrics Grid */}
                    <div className="grid grid-cols-3 gap-2">
                        {story.stats.map((stat, idx) => (
                            <div key={idx} className="text-center">
                                <p className="text-[10px] uppercase text-[#777777] font-bold tracking-wider">{stat.label}</p>
                                <p className="text-sm font-bold text-black">{stat.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* METRICS / TRUST BANNER */}
        <div className="bg-white rounded p-8 md:p-12 mb-20 relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="text-center md:text-left">
                    <h3 className="font-bold text-black mb-2">Ready to be the next story?</h3>
                    <p className="text-[#0000cc]">The radar is scanning for opportunities right now.</p>
                </div>
                
                <div className="flex gap-8">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-white/10 rounded text-green-400"><TrendingUp size={24}/></div>
                        <div>
                            <p className="text-2xl font-bold text-black">85%</p>
                            <p className="text-xs text-[#0000cc]">Interview Rate</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-white/10 rounded text-[#0000cc]"><Clock size={24}/></div>
                        <div>
                            <p className="text-2xl font-bold text-black">48h</p>
                            <p className="text-xs text-[#0000cc]">Avg. Discovery Time</p>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* CTA Button */}
            <div className="mt-8 md:mt-0 md:absolute md:right-12 md:top-1/2 md:-translate-y-1/2 hidden md:block">
                 {/* Layout adjust for mobile above */}
            </div>
        </div>

        {/* FINAL CTA */}
        <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-xl font-bold text-black mb-6">Stop Searching. Start Scouting.</h2>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/" className="hs-btn-green flex items-center justify-center gap-2">
                    <Briefcase size={20} /> Browse Jobs
                </Link>
                <Link href="/share-story" className="px-8 py-4 bg-white text-black font-bold rounded border border-[#dddddd] hover:bg-[#eef4fb] flex items-center justify-center gap-2">
                    Post a Success Story <ArrowRight size={20} />
                </Link>
            </div>
        </div>

      </main>
    </div>
  );
}