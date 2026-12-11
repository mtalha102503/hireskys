"use client";
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
// Lightweight shim — framer-motion ke ~100KB ke baghair, koi visual toot-phoot nahi
const motion: any = { div: (props: any) => { const { initial, animate, exit, transition, layout, ...rest } = props; return <div {...rest} />; } };
const AnimatePresence = (props: any) => <>{props.children}</>;
// 👇 1. Yahan Loader2 import kiya hai
import { Check, LogOut, Sparkles, Loader2 } from 'lucide-react'; 
import Link from 'next/link';
import Image from 'next/image';

// Import Components
import StepTwoProfessional from '@/components/onboarding/StepTwoProfessional';
import StepThreeProof from '@/components/onboarding/StepThreeProof';
import StepFourHistory from '@/components/onboarding/StepFourHistory';

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(2);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 👇 2. Nayi state add ki hai Sign Out ke liye
  const [isSigningOut, setIsSigningOut] = useState(false); 
  
  // Master State
  const [formData, setFormData] = useState({
    experience_level: '',
    hourly_rate: '',
    bio: '',
    resume: null as File | null,
    resume_url: null as string | null,
    projects: [] as any[],
    experience: [] as any[],
    education: [] as any[],
    social_links: { linkedin: '', website: '' }
  });

  // Data Load Logic
  useEffect(() => {
    const loadExistingData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profile) {
          setFormData((prev) => ({
            ...prev,
            experience_level: profile.experience_level || '',
            hourly_rate: profile.hourly_rate || '',
            bio: profile.bio || '',
            resume_url: profile.resume_url || null,
            projects: profile.projects || [],
            avatar_url: profile.avatar_url || null,
            experience: profile.experience || [],
            education: profile.education || [],
            social_links: profile.custom_links || { linkedin: '', website: '' }
          }));
        }
      }
    };
    loadExistingData();
  }, []);

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 4));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 2));

  // Submit Logic
  const handleSubmitProfile = async () => {
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

      let resumeUrl = formData.resume_url;

      if (formData.resume) {
        const fileExt = formData.resume.name.split('.').pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('resumes').upload(fileName, formData.resume);
        if (uploadError) throw uploadError;
        const { data: publicUrlData } = supabase.storage.from('resumes').getPublicUrl(fileName);
        resumeUrl = publicUrlData.publicUrl;
      }

      const { error: dbError } = await supabase
        .from('profiles')
        .update({
          experience_level: formData.experience_level,
          hourly_rate: formData.hourly_rate,
          bio: formData.bio,
          custom_links: formData.social_links,
          resume_url: resumeUrl,
          projects: formData.projects,
          experience: formData.experience,
          education: formData.education,
          is_onboarded: true
        })
        .eq('id', user.id);

      if (dbError) throw dbError;
      router.push('/profile');

    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper for dynamic headers
  const getStepHeader = () => {
    switch(currentStep) {
        case 2: return { title: "Professional Identity", sub: "Let's define your expertise and rates." };
        case 3: return { title: "Showcase Your Work", sub: "Add projects that prove your skills." };
        case 4: return { title: "History & Education", sub: "Your background tells your story." };
        default: return { title: "Welcome", sub: "Let's get started." };
    }
  };

  const headerInfo = getStepHeader();

  return (
    <div className="min-h-screen bg-white text-black flex flex-col items-center">
      
      {/* 🔵 NAVBAR */}
      <nav className="w-full border-b border-[#dddddd] bg-white/80 sticky top-0 z-50">
        <div className="h-16 flex items-center justify-between hs-wrap">
          
          <Link href="/" className="flex items-center gap-5 md:gap-5 pointer-events-none">
            <Image 
              src="/logo2.png" 
              alt="HireSkys Logo"
              width={0}
              height={0}
              sizes="100vw"
              className="h-9 w-auto md:h-9 object-contain -mr-2 md:-mr-3" 
              priority
            />

            <div className="flex flex-col">
              <span className="text-xl md:text-2xl font-bold tracking-tight text-black leading-none">
                HireSkys
              </span>
              <div className="inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-md bg-[#eef4fb] border border-[#999999] w-fit">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[#5cb85c] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#5cb85c]"></span>
                </span>
                <span className="text-[8px] md:text-[9px] font-bold text-[#0000cc] uppercase tracking-widest leading-none">
                  Onboarding
                </span>
              </div>
            </div>
          </Link>

          {/* 👇 3. Sign Out Button FIX YAHAN HAI */}
          <button 
            onClick={async () => {
              setIsSigningOut(true); // Loading start
              await supabase.auth.signOut();
              router.push('/login');
            }}
            disabled={isSigningOut} // Button ko disable kar do taake double click na ho
            className="group flex items-center gap-2 text-sm font-bold text-[#555555] hover:text-red-600 bg-white hover:bg-red-50 px-4 py-2 rounded-full border border-transparent hover:border-red-200 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSigningOut ? (
              <Loader2 size={16} className="animate-spin text-red-500" />
            ) : (
              <LogOut size={16} className="group-hover:-translate-x-1" /> 
            )}
            <span className="hidden sm:inline">
              {isSigningOut ? 'Signing out...' : 'Sign Out'}
            </span>
          </button>

        </div>
      </nav>

      {/* 🟢 CONTENT SECTION */}
      <main className="w-full flex-1 flex flex-col items-center py-12 px-4 md:px-6 max-w-5xl">
        
        {/* Dynamic Header Text */}
        <div
            key={currentStep}
            className="text-center mb-10 space-y-2"
        >
            <h1 className="hs-h1">
                {headerInfo.title}
            </h1>
            <p className="text-[#555555] text-sm md:text-base max-w-md mx-auto">
                {headerInfo.sub}
            </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full max-w-3xl mb-12">
          <div className="flex items-center justify-between relative px-2">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1.5 bg-[#eef4fb] -z-10 rounded-full mx-2"></div>
            
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full mx-2"
              style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
            ></div>

            {[
              { id: 1, label: 'Basics', completed: true },
              { id: 2, label: 'Identity', completed: currentStep > 2 },
              { id: 3, label: 'Proof', completed: currentStep > 3 },
              { id: 4, label: 'History', completed: false }
            ].map((step) => (
              <div key={step.id} className="flex flex-col items-center gap-3 relative group cursor-default">
                <div
                    className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center font-bold border-4 z-10 text-sm md:text-base relative${(step.completed || step.id === 1) 
                        ? 'border-green-500 bg-green-500 text-white' 
                        : currentStep === step.id 
                          ? 'border-[#999999] bg-[#5cb85c] scale-[1.15] text-white'
                          : 'bg-white border-[#dddddd] text-[#777777]'
                    }`}
                >
                  {(step.completed || step.id === 1) ? <Check size={20} strokeWidth={3} /> : step.id}
                  
                  {currentStep === step.id && (
                    <span className="absolute inset-0 rounded-full bg-[#5cb85c] opacity-20"></span>
                  )}
                </div>

                <span className={`text-[10px] md:text-xs font-bold tracking-wider uppercase${currentStep >= step.id ? 'text-[#0000cc]' : 'text-[#777777]'}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full max-w-3xl relative">
            <div
                className="relative w-full"
            >
                <AnimatePresence mode='wait'>
                    <div
                        key={currentStep}
                        className="relative z-10"
                    >
                        {currentStep === 2 && (
                            <StepTwoProfessional key="step2" data={formData} update={setFormData} onNext={nextStep} />
                        )}
                        {currentStep === 3 && (
                            <StepThreeProof key="step3" data={formData} update={setFormData} onNext={nextStep} onBack={prevStep} />
                        )}
                        {currentStep === 4 && (
                            <StepFourHistory key="step4" data={formData} update={setFormData} onSubmit={handleSubmitProfile} onBack={prevStep} loading={isSubmitting} />
                        )}
                    </div>
                </AnimatePresence>
            </div>
        </div>

      </main>
    </div>
  );
}
