"use client";
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link'; // 👈 Yeh line add karni hai
import { Zap, CheckCircle, Copy, Sparkles, AlertCircle, Bot, Code, FastForward, HelpCircle, PlayCircle, ArrowRight } from 'lucide-react'; // 👈 ArrowRight add kiya

export default function McpPage() {
  const [email, setEmail] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' } | null>(null);

  const mcpUrl = apiKey ? `https://www.hireskys.com/api/mcp/${apiKey}` : '';

  const showToast = (message: string, type: 'error' | 'success' = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleGetKey = async () => {
    if (!email.includes('@')) {
      showToast("Please enter a valid email address");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/get-api-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.apiKey) {
        setApiKey(data.apiKey);
        showToast("Your free key is ready!", 'success');
      }
    } catch (err) {
      showToast("Something went wrong, please try again");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(mcpUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpgradeClick = async (gumroadUrl: string) => {
    if (apiKey) {
      window.location.href = `${gumroadUrl}?apiKey=${apiKey}&wanted=true`;
      return;
    }

    if (email.includes('@')) {
      setLoading(true);
      try {
        const res = await fetch('/api/get-api-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (data.apiKey) {
          setApiKey(data.apiKey);
          window.location.href = `${gumroadUrl}?apiKey=${data.apiKey}&wanted=true`;
        }
      } catch (err) {
        showToast("Something went wrong, please try again");
      } finally {
        setLoading(false);
      }
      return;
    }

    showToast("Please enter your email above first — we'll create your key automatically");
    document.querySelector('input[type="email"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const plans = [
    { name: "Monthly", price: "$5", period: "/month", gumroadUrl: "https://hireskys.gumroad.com/l/mcp-monthly", popular: false },
    { name: "6-Month", price: "$27", period: "/6 months", badge: "Most Popular - 10% off", gumroadUrl: "https://hireskys.gumroad.com/l/mcp-6-month", popular: true },
    { name: "Yearly", price: "$36", period: "/year", badge: "Best Value - 40% off", gumroadUrl: "https://hireskys.gumroad.com/l/mcp-yearly", popular: false },
  ];

  return (
    <div className="min-h-screen bg-white text-black relative overflow-hidden">
      
      {/* Background Ambient Glows */}
      
      <Navbar />

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-top-4">
          <div className={`flex items-center gap-3 px-5 py-4 rounded border max-w-sm${
            toast.type === 'success'
              ? 'bg-[#eef4fb] border-emerald-200 text-emerald-800'
              : 'bg-white border-[#dddddd] text-black'
          }`}>
            {toast.type === 'success' ? (
              <CheckCircle size={20} className="text-[#008000] flex-shrink-0" />
            ) : (
              <AlertCircle size={20} className="text-[#333333] flex-shrink-0" />
            )}
            <p className="text-sm font-bold">{toast.message}</p>
          </div>
        </div>
      )}

      <div className="py-16 hs-wrap pt-28 relative z-10">

        {/* HERO SECTION */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#eef4fb] border border-[#999999] text-[#0000cc] text-xs font-bold uppercase mb-6">
            <Sparkles size={14} className="animate-pulse" /> Official MCP Integration
          </div>
          <h1 className="hs-h1 mb-6">
            Search HireSkys from <br className="hidden md:block" />
            <span className="">Claude or ChatGPT</span>
          </h1>
          <p className="text-[#555555] text-xl max-w-2xl mx-auto font-medium">
            Connect our MCP server to your AI assistant and search thousands of remote jobs and verified companies directly in your chat — without switching tabs.
          </p>
        </div>

        {/* GET API KEY BOX (Main CTA) */}
        <div className="bg-white p-8 md:p-10 rounded border border-[#dddddd] mb-20 relative overflow-hidden">
          
          <h2 className="text-xl font-bold text-black mb-2">
            <Zap className="text-[#333333] fill-amber-500" size={24} /> Get Your Free Access Key
          </h2>
          <p className="text-[#555555] mb-8">Start with 10 free AI job searches every day. No credit card required.</p>

          {!apiKey ? (
            <div className="flex flex-col md:flex-row gap-4 relative z-10">
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="hs-input flex-1"
              />
              <button
                onClick={handleGetKey}
                disabled={loading}
                className="hs-btn-green disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? "Generating..." : "Generate Key"}
              </button>
            </div>
          ) : (
            <div className="relative z-10 animate-in fade-in zoom-in-95">
              <div className="bg-[#eef4fb] border border-emerald-200 p-6 rounded">
                <p className="text-base text-[#008000] font-bold mb-4 flex items-center gap-2">
                  <CheckCircle size={20} className="fill-emerald-100" /> Your personal MCP Server URL is ready!
                </p>
                <div className="flex items-center gap-3 bg-white border border-[#dddddd] rounded p-4">
                  <code className="flex-1 text-sm md:text-base font-mono break-all text-[#333333]">{mcpUrl}</code>
                  <button onClick={handleCopy} className="p-3 bg-[#eef4fb] hover:bg-[#eef4fb] text-[#0000cc] rounded-lg flex items-center gap-2 font-bold text-sm">
                    <Copy size={18} /> {copied ? "Copied!" : "Copy URL"}
                  </button>
                </div>
                <p className="text-sm text-[#555555] mt-4 font-medium">
                  Add this URL as a custom connector in Claude. 
                </p>
              </div>
            </div>
          )}

          {/* 🔗 NEW: Setup Guide Banner */}
          <div className="mt-10 pt-8 border-t border-[#dddddd] flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="w-12 h-12 rounded-full bg-[#eef4fb] hidden sm:flex items-center justify-center text-[#0000cc] shrink-0">
                <HelpCircle size={24} />
              </div>
              <div>
                <h4 className="font-bold text-black text-base">Need help connecting?</h4>
                <p className="text-sm text-[#555555] mt-1">Read our step-by-step setup guide for Claude & ChatGPT.</p>
              </div>
            </div>
            <Link 
              href="/blog/how-to-use-hireskys-mcp-claude-chatgpt" 
              className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-200 text-black text-sm font-bold rounded flex items-center justify-center gap-2 shrink-0"
            >
              Read Full Guide <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* 🚀 NEW: DEMO VIDEO SECTION */}
        <div className="mb-24 relative">
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold text-black mb-3">
              <PlayCircle className="text-[#0000cc]" size={28} /> See it in Action
            </h2>
            <p className="text-[#555555] text-lg">Watch how seamlessly HireSkys integrates into Claude.</p>
          </div>
          
          <div className="relative hs-wrap p-2 md:p-4 rounded bg-slate-200/50 border border-[#dddddd]">
            {/* Ambient shadow behind video */}
            
            <div className="relative rounded overflow-hidden border border-[#dddddd] bg-black aspect-video">
              <video 
                src="/combined_video.mp4" 
                autoPlay 
                loop 
                muted 
                playsInline 
                controls
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* FEATURES GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          <div className="p-6 bg-white rounded border border-[#dddddd]">
            <div className="w-12 h-12 bg-[#eef4fb] rounded flex items-center justify-center text-[#0000cc] mb-4">
              <FastForward size={24} />
            </div>
            <h3 className="font-bold text-black mb-2">Zero Context Switching</h3>
            <p className="text-[#555555] leading-relaxed">Ask your AI assistant to find jobs, summarize requirements, or draft a cover letter based on live listings without ever leaving the chat.</p>
          </div>
          <div className="p-6 bg-white rounded border border-[#dddddd]">
            <div className="w-12 h-12 bg-[#eef4fb] rounded flex items-center justify-center text-[#333333] mb-4">
              <Bot size={24} />
            </div>
            <h3 className="font-bold text-black mb-2">Real-Time Data</h3>
            <p className="text-[#555555] leading-relaxed">AI models have outdated training data. Our MCP feeds Claude and ChatGPT live, up-to-the-minute job postings directly from our database.</p>
          </div>
          <div className="p-6 bg-white rounded border border-[#dddddd]">
            <div className="w-12 h-12 bg-[#eef4fb] rounded flex items-center justify-center text-[#008000] mb-4">
              <Code size={24} />
            </div>
            <h3 className="font-bold text-black mb-2">Built for Developers</h3>
            <p className="text-[#555555] leading-relaxed">Use the standard Model Context Protocol. Works perfectly with Claude Custom Connector, Claude Desktop, Cursor, and any other MCP-compatible AI client.</p>
          </div>
        </div>

        {/* PRICING SECTION */}
        <div className="mb-20">
          <div className="text-center mb-10">
            <h2 className="text-xl font-bold text-black mb-4">Need unlimited AI searches?</h2>
            <p className="text-[#555555] text-lg">Your free key includes 10 searches per day. Upgrade to remove limits.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 hs-wrap">
            {plans.map((plan) => (
              <div 
                key={plan.name} 
                className={`bg-white p-8 rounded border relative flex flex-col${
                  plan.popular 
                    ? 'border-[#999999] scale-100 md:scale-105 z-10' 
                    : 'border-[#dddddd] hover:border-slate-300'
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-black text-xs font-bold px-4 py-1.5 rounded-full whitespace-nowrap">
                    {plan.badge}
                  </span>
                )}
                <h3 className={`font-bold text-xl mb-2${plan.popular ? 'text-[#0000cc]' : ''}`}>{plan.name}</h3>
                <div className="flex items-end gap-1 mb-6">
                  <span className="text-2xl font-bold">{plan.price}</span>
                  <span className="text-[#555555] font-medium mb-1">{plan.period}</span>
                </div>
                
                <ul className="space-y-4 mb-8 flex-1">
                  <li className="flex items-center gap-3 text-[#555555] font-medium">
                    <CheckCircle size={18} className="text-[#008000]" /> Unlimited AI Job Searches
                  </li>
                  <li className="flex items-center gap-3 text-[#555555] font-medium">
                    <CheckCircle size={18} className="text-[#008000]" /> Live Company Directory Access
                  </li>
                  <li className="flex items-center gap-3 text-[#555555] font-medium">
                    <CheckCircle size={18} className="text-[#008000]" /> Priority Server Support
                  </li>
                </ul>

                <button
                  onClick={() => handleUpgradeClick(plan.gumroadUrl)}
                  disabled={loading}
                  className={`w-full py-4 text-lg font-bold rounded disabled:opacity-60${
                    plan.popular 
                      ? 'bg-[#5cb85c] hover:bg-[#4cae4c] text-white' 
                      : 'bg-white hover:bg-slate-200 text-black'
                  }`}
                >
                  {loading ? "Please wait..." : "Upgrade to " + plan.name}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ SECTION */}
        <div className="max-w-3xl mx-auto text-center border-t border-[#dddddd] pt-16">
          <HelpCircle size={32} className="mx-auto text-[#777777] mb-4" />
          <h2 className="text-xl font-bold text-black mb-8">Frequently Asked Questions</h2>
          <div className="text-left space-y-6">
            <div>
              <h4 className="font-bold text-lg mb-2 text-black">What is MCP?</h4>
              <p className="text-[#555555] leading-relaxed">Model Context Protocol (MCP) is a standard way for AI assistants like Claude to securely connect to external tools and data sources. Our server allows AI to fetch real-time jobs from HireSkys.</p>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-2 text-black">How do I add this to Claude Desktop?</h4>
              <p className="text-[#555555] leading-relaxed">Open Claude clik customize then click connectors and add custom connector paste the url that provided with your key.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
