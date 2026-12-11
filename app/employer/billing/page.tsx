"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { ensureEmployerCompany } from '@/lib/account';
import { useRouter } from 'next/navigation';
import { 
  CreditCard, Zap, CheckCircle2, Layers, Loader2, 
  PlusCircle, Star, Bot, X, TrendingUp, ArrowRight,CalendarDays, Users
} from 'lucide-react';
import Script from 'next/script';
import Link from 'next/link';
declare global {
  interface Window {
    fastspring: any;
  }
}

export default function BillingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [credits, setCredits] = useState(0);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  // 🟢 NAYA STATE: Custom Popup ke liye
  const [popup, setPopup] = useState({ show: false, type: 'success', message: '' });
  // 🟢 NAYA STATE: Trial claim ki loading ke liye
  const [claimingTrial, setClaimingTrial] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    fetchCredits();
  }, []);

  async function fetchCredits() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        router.push('/login');
        return;
      }

      // 🟢 VIP JADOO: Naye columns fetch karo
      const { data, error } = await supabase
        .from('companies')
        .select('free_credits, paid_credits, urgent_credits, plan_tier')
        .eq('employer_id', session.user.id)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        // Total credits = free + paid + urgent
        const total = (data.free_credits || 0) + (data.paid_credits || 0) + (data.urgent_credits || 0);
        setCredits(total);
      }
      setUserId(session.user.id);
    } catch (error: any) {
      console.error("Error fetching credits:", error.message);
    } finally {
      setLoading(false);
    }
  }

 // 🟢 NAYA FUNCTION: Free Trial Claim Karne Ke Liye
  const handleFreeTrial = async () => {
    setClaimingTrial(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) throw new Error("Please log in first");

      // Pehle pakka karo ke company row hai hi — naya employer Settings
      // save kiye baghair seedha Billing aa jaye to row khud ban jayegi;
      // warna pehle yahan '.single()' wala 'Cannot coerce' error aata tha.
      await ensureEmployerCompany(session.user);

      const { data: company, error: fetchError } = await supabase
        .from('companies')
        .select('free_credits, has_used_trial')
        .eq('employer_id', session.user.id)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!company) {
        setPopup({ show: true, type: 'error', message: "Company profile is not ready yet. Please open Settings, save your company details once, then claim again." });
        setClaimingTrial(false);
        return;
      }

      if (company?.has_used_trial) {
        // 🔴 Pehla Alert Replaced
        setPopup({ show: true, type: 'error', message: "You have already claimed your free trial! Please purchase a plan to continue." });
        setClaimingTrial(false);
        return;
      }

      // 🛠️ YAHAN CHANGE KIYA HAI: + 5 ki jagah + 2 kar diya
      const newFreeCredits = (company.free_credits || 0) + 2;
      
      const { error: updateError } = await supabase
        .from('companies')
        .update({ 
          free_credits: newFreeCredits, // 👈 Yahan free_credits aayega
          plan_tier: 'Free Trial',
          has_used_trial: true 
        })
        .eq('employer_id', session.user.id);

      if (updateError) throw updateError;

      // 🛠️ YAHAN CHANGE KIYA HAI: Popup message mein 5 ki jagah 2 kar diya
      setPopup({ show: true, type: 'success', message: "🎉 2 Free Credits added to your account successfully!" });
      setCredits(newFreeCredits);

    } catch (error: any) {
      // 🔴 Teesra Alert Replaced
      setPopup({ show: true, type: 'error', message: "Error claiming trial: " + error.message });
    } finally {
      setClaimingTrial(false);
    }
  };

  const handleCheckout = async (productPath: string) => {
  setProcessingPlan(productPath);
  
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) throw new Error("Please log in first");

    // Check agar FastSpring script abhi load nahi hui
    if (!window.fastspring) {
      alert("Payment system is loading. Please wait a second and try again.");
      setProcessingPlan(null);
      return;
    }

    // FastSpring ko batana hai ke konsa product cart mein dalna hai
    const payload = {
      'reset': true, // Pura cart pehle clear karega
      'products': [{ 'path': productPath, 'quantity': 1 }],
      'tags': {
        // Ye IDs webhook mein wapis aayengi credits update karne ke liye
        'employerId': session.user.id, 
        'employerEmail': session.user.email
      }
    };

    // Cart mein push karo aur popup open kar do
    window.fastspring.builder.push(payload);
    window.fastspring.builder.checkout();

  } catch (error: any) {
    alert("Error initiating checkout: " + error.message);
  } finally {
    // Loader hatane ke liye 1 second ka delay
    setTimeout(() => setProcessingPlan(null), 1000);
  }
};

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-3">
        <Loader2 className="w-8 h-8 text-[#0000cc] animate-spin" />
        <p className="text-[#555555] font-medium animate-pulse">Loading billing details...</p>
      </div>
    );
  }

  return (
  <>
    
    <div className="max-w-[1250px] mx-auto space-y-12 animate-in fade-in pb-12">
      
      {/* 📌 HEADER */}
      <div>
        <h1 className="hs-h1">
          <CreditCard className="text-[#0000cc]" size={28} />
          Billing & Credits
        </h1>
        <p className="text-[#555555] mt-1 font-medium text-sm">
          Manage your job posting credits and upgrade your hiring velocity.
        </p>
      </div>

      {/* 🟢 CURRENT BALANCE CARD */}
      <div className="rounded p-8 md:p-10 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 border border-[#dddddd]">
        
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-20 h-20 bg-[#eef4fb] rounded flex items-center justify-center border border-[#999999]">
            <Zap className="text-[#0000cc] w-10 h-10" />
          </div>
          <div>
            <p className="text-[#0000cc] font-bold text-sm uppercase tracking-wider mb-1">Available Credits</p>
            <div className="flex items-baseline gap-2">
              <h2 className="text-xl font-bold text-black">{credits}</h2>
              <span className="text-[#0000cc] font-medium">Job Posts</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 w-full md:w-auto">
          {credits > 0 ? (
            <Link href="/employer/jobs/create" className="w-full md:w-auto px-8 py-4 bg-white text-indigo-900 font-bold rounded hover:bg-[#eef4fb] flex items-center justify-center gap-2">
              <PlusCircle size={20} /> Post a Job Now
            </Link>
          ) : (
            <div className="px-6 py-4 bg-red-500/10 border border-red-500/20 rounded text-red-400 font-medium flex items-center gap-3 text-sm">
              <AlertOctagon size={18} /> You are out of credits. Please top up below.
            </div>
          )}
        </div>
      </div>

      <div className="h-px bg-[#eef4fb] w-full"></div>

      {/* 🟢 PRICING CARDS (Landing Page Style) */}
      <div>
        <h2 className="text-xl font-bold text-black mb-8">
          Top Up Your Credits
        </h2>

        {/* 🟢 4 Columns layout kar diya (md:grid-cols-2 xl:grid-cols-4) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8 items-start">
          
          {/* TIER 0: FREE TRIAL (NEW) */}
          <div className="bg-white rounded border border-[#dddddd] flex flex-col overflow-hidden group">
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
                  <span>2 Free Job Posts</span>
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
              <button 
                onClick={handleFreeTrial}
                disabled={claimingTrial}
                className="block w-full py-4 text-center rounded font-bold bg-[#eef4fb] hover:bg-emerald-200 text-[#008000] disabled:opacity-70 flex justify-center items-center"
              >
                {claimingTrial ? <Loader2 className="animate-spin" size={20} /> : 'Claim 2 Credits'}
              </button>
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
                  <CalendarDays size={20} className="text-[#0000cc] shrink-0 mt-0.5" /> 
                  <span>Automated Interview Scheduling</span>
                </li>
                <li className="flex items-start gap-3 text-[#777777] text-sm font-medium">
                  <X size={20} className="shrink-0 mt-0.5" /> 
                  <span>No AI or Team Features</span>
                </li>
              </ul>
              <a 
  href={`https://hireskys.gumroad.com/l/startup-plan?wanted=true&employerId=${userId}`} 
  target="_blank" 
  rel="noopener noreferrer"
  className="block w-full py-4 text-center rounded font-bold bg-white hover:bg-slate-200 text-black flex justify-center items-center mt-auto cursor-pointer"
>
  Buy Startup Credit
</a>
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
                  <Users size={20} className="text-[#0000cc] shrink-0 mt-0.5" /> 
                  <span>Team Collaboration (Multi-User)</span>
                </li>
                <li className="flex items-start gap-3 text-indigo-50 text-sm font-medium">
                  <CheckCircle2 size={20} className="text-[#0000cc] shrink-0 mt-0.5" /> 
                  <span>Embed Jobs on Career Page</span>
                </li>
              </ul>
              <a 
  href={`https://hireskys.gumroad.com/l/scale-plan?wanted=true&employerId=${userId}`} 
  target="_blank" 
  rel="noopener noreferrer"
  className="block w-full py-4 text-center rounded font-bold bg-white text-[#0000cc] hover:bg-[#eef4fb] flex justify-center items-center mt-auto"
>
  Buy Scale Credit
</a>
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
              <a 
  href={`https://hireskys.gumroad.com/l/urgent-plan?wanted=true&employerId=${userId}`} 
  target="_blank" 
  rel="noopener noreferrer"
  className="block w-full py-4 text-center rounded font-bold bg-white hover:bg-slate-200 text-black flex justify-center items-center mt-auto"
>
  Buy Urgent Credit
</a>
            </div>
          </div>

        </div>

        {/* 📦 NAYA JADOO: PREMIUM BULK PRICING BANNER */}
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
            
            <div className="flex flex-col sm:flex-row gap-5 w-full lg:w-auto shrink-0 justify-center relative z-10">
            
            {/* 🟢 FIX: 5 Jobs Pack */}
            <div className="bg-slate-800/40 p-6 sm:p-8 rounded border border-[#dddddd] text-center flex flex-col justify-between min-w-[200px]">
              <div>
                <div className="text-xs font-bold text-[#777777] mb-2 uppercase tracking-wider">5 Job Pack</div>
                <div className="text-2xl font-bold text-black mb-1">$445</div>
                <div className="text-sm font-medium text-[#555555] mb-6">($89 / post)</div>
              </div>
              <a 
  href={`https://hireskys.gumroad.com/l/bulk-5-pack?wanted=true&employerId=${userId}`}
  target="_blank" 
  rel="noopener noreferrer"
  className="block w-full py-4 text-center bg-slate-700/80 hover:bg-slate-600 text-black font-bold rounded text-sm"
>
  Buy 5 Credits
</a>
            </div>
            
            {/* 🟢 FIX: 10 Jobs Pack - Premium Highlight */}
            <div className="p-6 sm:p-8 rounded border border-[#999999] text-center relative overflow-hidden transform min-w-[220px]">
              <div className="absolute top-0 inset-x-0 h-1"></div>
              <div className="absolute top-5 -right-10 bg-pink-500 text-black text-[10px] font-bold uppercase tracking-widest px-10 py-1 transform rotate-45">
                Save 20%
              </div>
              
              <div>
                <div className="text-xs font-bold text-[#0000cc] mb-2 uppercase tracking-wider mt-1">10 Job Pack</div>
                <div className="text-2xl font-bold text-black mb-1">$790</div>
                <div className="text-sm font-medium text-indigo-300/70 mb-6">($79 / post)</div>
              </div>
              <a 
  href={`https://hireskys.gumroad.com/l/bulk-10-pack?wanted=true&employerId=${userId}`}
  target="_blank" 
  rel="noopener noreferrer"
  className="w-full py-4 bg-white text-indigo-900 hover:bg-[#eef4fb] font-bold rounded flex items-center justify-center gap-2 text-sm"
>
  Buy 10 Credits <ArrowRight size={16} />
</a>
            </div>
            
          </div>
          </div>
        </div>
      </div>
    </div>
    {/* 🟢 CUSTOM VIP POPUP (MODAL) */}
      {popup.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in">
          <div className="bg-white rounded p-8 max-w-sm w-full border border-[#dddddd] transform animate-in zoom-in-95 flex flex-col items-center text-center">
            
            {/* Icon based on Success or Error */}
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6${popup.type === 'success' ? 'bg-[#eef4fb] text-[#008000]' : 'bg-[#eef4fb] text-red-500'}`}>
              {popup.type === 'success' ? <CheckCircle2 size={32} /> : <X size={32} />}
            </div>
            
            <h3 className="font-bold text-black mb-2">
              {popup.type === 'success' ? 'Awesome!' : 'Oops!'}
            </h3>
            
            <p className="text-[#555555] font-medium mb-8">
              {popup.message}
            </p>
            
            <button 
              onClick={() => setPopup({ ...popup, show: false })}
              className={`w-full py-3.5 rounded font-bold text-black${popup.type === 'success' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-white hover:bg-slate-900'}`}
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// Custom missing icon
function AlertOctagon({ size, className }: { size: number, className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  );
}