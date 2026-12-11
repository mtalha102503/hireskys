"use client";
import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { 
  History, Calendar, Building2, ExternalLink, Loader2, 
  Search, TrendingUp, CheckCircle2, Clock, Trash2, 
  Settings, MoreVertical, X // 👈 Added icons for the menu
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function HistoryPage() {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState(""); 
  const [showMenu, setShowMenu] = useState(false); // 👈 State for Dropdown
  const router = useRouter();

  // Close menu when clicking outside
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuRef]);

  useEffect(() => {
    const fetchHistoryAndLogos = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: historyData, error } = await supabase
        .from('application_history')
        .select('*')
        .eq('user_id', user.id)
        .order('applied_at', { ascending: false });

      if (!historyData || error) {
        setLoading(false);
        return;
      }

      // Logos Fetching Logic
      const companyNames = historyData
          .map((h) => h.company_name)
          .filter((name) => name && name !== "Unknown Company");

      let companiesMap: any = {};
      if (companyNames.length > 0) {
          const { data: companiesData } = await supabase
              .from('companies')
              .select('name, logo_url')
              .in('name', companyNames);

          if (companiesData) {
              companiesData.forEach((comp) => {
                  companiesMap[comp.name] = comp.logo_url;
              });
          }
      }

      const historyWithLogos = historyData.map(item => ({
          ...item,
          logo_url: companiesMap[item.company_name] || null 
      }));

      setHistory(historyWithLogos);
      setLoading(false);
    };

    fetchHistoryAndLogos();
  }, [router]);

  // 🔥 EXISTING SINGLE DELETE FUNCTION (Untouched)
  const handleDelete = async (id: string) => {
      if (!confirm("Are you sure you want to delete this record?")) return;

      // 1. UI se foran hata do (Fast Feel ke liye)
      setHistory(prev => prev.filter(item => item.id !== id));

      // 2. Database se delete karo
      const { error } = await supabase
          .from('application_history')
          .delete()
          .eq('id', id);

      if (error) {
          console.error("Delete Error:", error);
          alert("Failed to delete. Please try again.");
      }
  };

  // 🚀 NEW: BULK DELETE LOGIC (Plan A)
  const handleBulkDelete = async (period: '24h' | '7d' | '30d' | 'all') => {
      setShowMenu(false); // Close menu
      
      const label = period === 'all' ? 'ALL history' : `history from the last ${period}`;
      if (!confirm(`Are you sure you want to delete ${label}? This cannot be undone.`)) return;

      const { data: { user } } = await supabase.auth.getUser();
      if(!user) return;

      let query = supabase.from('application_history').delete().eq('user_id', user.id);
      
      const now = new Date();
      let cutoffDate = new Date();

      // Date Logic: Calculate the cutoff time based on selection
      if (period !== 'all') {
          if (period === '24h') cutoffDate.setTime(now.getTime() - (24 * 60 * 60 * 1000));
          if (period === '7d') cutoffDate.setTime(now.getTime() - (7 * 24 * 60 * 60 * 1000));
          if (period === '30d') cutoffDate.setTime(now.getTime() - (30 * 24 * 60 * 60 * 1000));

          // Delete items NEWER than cutoff (greater than cutoff date)
          query = query.gt('applied_at', cutoffDate.toISOString());
      }

      const { error } = await query;

      if (error) {
          console.error("Bulk Delete Error:", error);
          alert("Failed to delete. Please try again.");
      } else {
          // UI Update: Keep items OLDER than cutoff
          if (period === 'all') {
              setHistory([]);
          } else {
              setHistory(prev => prev.filter(item => new Date(item.applied_at) <= cutoffDate));
          }
      }
  };

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const getLogoColor = (name: string) => {
    const colors = ['bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500', 'bg-emerald-500'];
    const index = name ? name.length % colors.length : 0;
    return colors[index];
  };

  const filteredHistory = history.filter(item => 
    item.job_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.company_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white font-sans">
      <Navbar />

      <div className="pt-8 pb-12 hs-wrap">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
            <div>
                <h1 className="hs-h1 mb-2">
                    Application History
                </h1>
                <p className="text-[#555555] font-medium">
                    Manage your job applications history.
                </p>
            </div>

            {!loading && history.length > 0 && (
                <div className="flex items-center gap-3">
                    {/* Stats Card */}
                    <div className="bg-white border border-[#dddddd] px-5 py-3 rounded flex items-center gap-4">
                        <div className="p-2 bg-[#eef4fb] rounded-lg text-[#0000cc]">
                            <TrendingUp size={20} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-[#777777] uppercase tracking-wider">Total Applied</p>
                            <p className="text-2xl font-bold text-black leading-none">{history.length}</p>
                        </div>
                    </div>

                    {/* 🔥 PLAN A: SETTINGS DROPDOWN MENU */}
                    <div className="relative" ref={menuRef}>
                        <button 
                            onClick={() => setShowMenu(!showMenu)}
                            className={`p-3.5 rounded border${showMenu 
                                ? 'bg-[#eef4fb] border-[#999999] text-[#0000cc]' 
                                : 'bg-white border-[#dddddd] text-[#555555]'}`}
                        >
                            <Settings size={22} className={showMenu ? 'animate-spin-slow' : ''} />
                        </button>

                        {/* Dropdown Content */}
                        {showMenu && (
                            <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-[#dddddd] rounded z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                                <div className="px-4 py-3 border-b border-[#dddddd] bg-white">
                                    <p className="text-xs font-bold text-[#555555] uppercase tracking-wider">Manage History</p>
                                </div>
                                <div className="p-1">
                                    <button onClick={() => handleBulkDelete('24h')} className="w-full text-left flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-[#555555] hover:bg-[#eef4fb] rounded">
                                        <Clock size={16} className="text-[#0000cc]" /> Delete last 24 hours
                                    </button>
                                    <button onClick={() => handleBulkDelete('7d')} className="w-full text-left flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-[#555555] hover:bg-[#eef4fb] rounded">
                                        <Calendar size={16} className="text-[#0000cc]" /> Delete last 7 days
                                    </button>
                                    <button onClick={() => handleBulkDelete('30d')} className="w-full text-left flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-[#555555] hover:bg-[#eef4fb] rounded">
                                        <History size={16} className="text-[#0000cc]" /> Delete last 30 days
                                    </button>
                                    <div className="h-px bg-white my-1 mx-2"></div>
                                    <button onClick={() => handleBulkDelete('all')} className="w-full text-left flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 rounded">
                                        <Trash2 size={16} /> Clear All History
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>

        {/* Search Bar */}
        {!loading && history.length > 0 && (
            <div className="relative mb-8">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]" size={20} />
                <input 
                    type="text" 
                    placeholder="Search history..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full pr-4"
                />
            </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 className="animate-spin text-[#0000cc] mb-4" size={48} />
            <p className="text-[#555555] font-medium animate-pulse">Fetching your records...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && history.length === 0 && (
          <div className="bg-white border border-[#dddddd] rounded p-16 text-center">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
              <History size={48} className="text-[#777777]" />
            </div>
            <h2 className="text-xl font-bold text-black mb-3">No applications yet</h2>
            <Link href="/">
              <button className="hs-btn-green">
                Explore Jobs
              </button>
            </Link>
          </div>
        )}

        {/* History List */}
        <div className="grid gap-4">
          {filteredHistory.map((item) => (
            <div 
              key={item.id} 
              className="group bg-white border border-[#dddddd] p-5 rounded flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4 flex-1">
                {/* Logo Section */}
                <div className="shrink-0">
                    {item.logo_url ? (
                        <div className="w-12 h-12 rounded bg-white border border-[#dddddd] p-1 flex items-center justify-center">
                            <img 
                                src={item.logo_url} 
                                alt={item.company_name} 
                                className="w-full h-full object-contain rounded-lg"
                            />
                        </div>
                    ) : (
                        <div className={`w-12 h-12${getLogoColor(item.company_name)}rounded flex items-center justify-center text-black font-bold text-xl`}>
                            {item.company_name ? item.company_name.charAt(0).toUpperCase() : "C"}
                        </div>
                    )}
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold text-black">
                    {item.job_title}
                  </h3>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-1.5 text-sm font-medium text-[#555555]">
                    <span className="flex items-center gap-1.5 text-[#333333]">
                        <Building2 size={14} className="text-[#0000cc]" />
                        {item.company_name || "Unknown Company"}
                    </span>
                    <span className="hidden md:inline text-[#777777]">•</span>
                    <span className="flex items-center gap-1.5">
                        <Calendar size={14} />
                        {new Date(item.applied_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between md:justify-end gap-3 border-t md:border-t-0 border-[#dddddd] pt-4 md:pt-0 w-full md:w-auto">
                <div className="flex flex-col items-end mr-2 md:mr-4">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-[#008000] bg-[#eef4fb] px-2 py-1 rounded-md uppercase tracking-wide">
                        <CheckCircle2 size={12} /> Applied
                    </span>
                    <span className="text-xs text-[#777777] mt-1 flex items-center gap-1">
                        <Clock size={10} /> {getRelativeTime(item.applied_at)}
                    </span>
                </div>

                {/* View Button */}
                <Link href={`/jobs/${item.job_id}`}>
                  <button className="flex items-center gap-2 bg-white hover:bg-[#4cae4c] hover:text-white text-[#333333] font-semibold py-2.5 px-4 rounded border border-[#dddddd]">
                    <ExternalLink size={16} />
                  </button>
                </Link>

                {/* DELETE BUTTON */}
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="flex items-center justify-center p-2.5 bg-[#eef4fb] hover:bg-red-500 hover:text-white text-red-500 rounded border border-red-100 hover:border-red-500"
                  title="Delete Application"
                >
                    <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}