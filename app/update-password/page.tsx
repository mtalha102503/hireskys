"use client";
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { Lock, Loader2, CheckCircle } from 'lucide-react';

export default function UpdatePassword() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setMsg('');

    const { error } = await supabase.auth.updateUser({ password: password });

    if (error) {
        setMsg(`Error: ${error.message}`);
    } else {
        setMsg('Success! Redirecting to login...');
        setTimeout(() => {
            router.push('/login');
        }, 2000);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4">
        <div className="w-full max-w-md bg-white p-8 rounded border border-[#dddddd] text-center">
            <h1 className="hs-h1 mb-2">Set New Password</h1>
            <p className="text-[#555555] mb-6">Enter your new secure password below.</p>

            <form onSubmit={handleUpdate} className="space-y-4">
                <div className="relative">
                    <Lock className="absolute left-4 top-3.5 text-[#777777]" size={20} />
                    <input type="password" placeholder="New Password" required minLength={6} className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full" value={password} onChange={(e) => setPassword(e.target.value)}/>
                </div>

                {msg && <div className={`p-3 rounded-lg text-sm font-medium${msg.includes('Success') ? 'bg-[#eef4fb] text-[#008000]' : 'bg-[#eef4fb] text-red-600'}`}>{msg}</div>}

                <button disabled={loading} className="hs-btn-green w-full flex items-center justify-center gap-2">
                    {loading ? <Loader2 className="animate-spin" /> : 'Update Password'}
                </button>
            </form>
        </div>
    </div>
  );
}