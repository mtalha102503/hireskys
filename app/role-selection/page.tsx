"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { ensureEmployerCompany } from '@/lib/account';
import { Briefcase, UserCheck, Loader2 } from 'lucide-react';
import Image from 'next/image';

export default function RoleSelection() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // 🚨 SEESION GUARD: Page load hote hi pehle session check karo
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        // Agar session nahi hai to wapis login par bhejo
        router.push('/login');
      } else if (session.user.user_metadata?.role === 'employer') {
        // Role pehle se set hai — picker dobara nahi, seedha employer area
        router.push('/employer/dashboard');
      } else if (session.user.user_metadata?.role === 'seeker') {
        // Role pehle se set hai — picker dobara nahi, seedha board par
        router.push('/');
      } else {
        setCheckingSession(false);
      }
    };
    checkAuth();
  }, [router]);

  const handleRoleSelection = async (role: 'seeker' | 'employer') => {
    try {
      setLoading(role);

      // Dobara double check karlete hain safe rehne ke liye
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert("Your session has expired. Please login again.");
        router.push('/login');
        return;
      }

      // 1. Supabase Auth mein user ke metadata mein role save karein
      const { error } = await supabase.auth.updateUser({
        data: { role: role }
      });

      if (error) throw error;

      // 1.5 Session refresh karo taake nayi role foran har jagah nazar aye
      //      (warna purani token ki wajah se pages purana role parhte hain)
      await supabase.auth.refreshSession();

      // 2. Role ke mutabiq sahi page par redirect karein 🎉
      if (role === 'employer') {
        // Employer bante hi companies row pakki kar do (billing/posting ki bunyaad)
        await ensureEmployerCompany(session.user);
        router.push('/employer/settings');
      } else {
        router.push('/complete-profile');
      }
    } catch (error: any) {
      alert("Error saving role: " + error.message);
      setLoading(null);
    }
  };

  // Jab tak session check ho raha hai loader dikhao
  if (checkingSession) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center text-black">
        <Loader2 className="animate-spin text-[#0000cc] mb-4" size={40} />
        <h2 className="text-xl font-bold text-black">Checking session...</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col justify-center items-center p-6 font-sans">
      
      {/* LOGO */}
      <div className="flex items-center gap-3 mb-10">
        <Image src="/logo2.png" alt="HireSkys Logo" width={50} height={50} className="rounded" />
        <h1 className="hs-h1">HireSkys</h1>
      </div>

      <div className="max-w-2xl w-full bg-white rounded p-8 md:p-12 border border-[#dddddd] text-center space-y-8 animate-scale-up">
        
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-black">
            Welcome! Tell us about yourself
          </h2>
          <p className="text-[#555555] text-sm md:text-base">
            How do you plan to use HireSkys? Select your account type below.
          </p>
        </div>

        {/* CARDS CONTAINER */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          
          {/* JOB SEEKER CARD */}
          <button
            onClick={() => handleRoleSelection('seeker')}
            disabled={loading !== null}
            className="group flex flex-col items-center justify-center p-8 border-2 border-[#dddddd] rounded bg-white text-center space-y-4 disabled:opacity-50 relative overflow-hidden"
          >
            <div className="p-4 bg-[#eef4fb] text-[#0000cc] rounded">
              <UserCheck size={32} />
            </div>
            <div>
              <h3 className="font-bold text-black">I'm a Job Seeker</h3>
              <p className="text-xs text-[#777777] mt-1">I want to find verified remote & freelance opportunities.</p>
            </div>
            {loading === 'seeker' && (
              <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                <Loader2 className="animate-spin text-[#0000cc]" size={24} />
              </div>
            )}
          </button>

          {/* EMPLOYER CARD */}
          <button
            onClick={() => handleRoleSelection('employer')}
            disabled={loading !== null}
            className="group flex flex-col items-center justify-center p-8 border-2 border-[#dddddd] rounded bg-white text-center space-y-4 disabled:opacity-50 relative overflow-hidden"
          >
            <div className="p-4 bg-[#eef4fb] text-[#008000] rounded">
              <Briefcase size={32} />
            </div>
            <div>
              <h3 className="font-bold text-black">I'm an Employer</h3>
              <p className="text-xs text-[#777777] mt-1">I want to post remote roles and utilize the Free ATS.</p>
            </div>
            {loading === 'employer' && (
              <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                <Loader2 className="animate-spin text-[#008000]" size={24} />
              </div>
            )}
          </button>

        </div>

        <p className="text-xs text-[#777777]">
          Don't worry, you can access features or manage preferences later from your profile.
        </p>

      </div>
    </div>
  );
}
