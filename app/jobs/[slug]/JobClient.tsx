"use client"; // FIX 1: Removed extra quote here
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useParams, useRouter } from 'next/navigation';
import { createSlug } from '@/lib/utils'; // 👈 Ye zaroori hai
import { formatSalary } from '@/lib/salary';
import Navbar from '@/components/Navbar';
import ReportJob from '@/components/ReportJob';
import SkillGapAnalyzer from '@/components/SkillGapAnalyzer';
import { countryMap, COUNTRIES } from '@/lib/country';
import GuestSkillAnalyzer from '@/components/GuestSkillAnalyzer';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import PixFutureLeaderboard from '@/components/PixFutureLeaderboard';
import PixFutureAd from '@/components/PixFutureAd';
import LensaSponsoredJobs from '@/components/LensaSponsoredJobs';
// 📝 CATEGORY CONTEXT BLURBS (HireSkys original editorial, per category)
const CATEGORY_BLURBS: Record<string, string> = {
  "Development": "Remote development roles on HireSkys cover frontend, backend, full-stack, DevOps, and QA work. Employers here usually name their exact stack in the description — compare the required tools against your own experience before applying.",
  "Mobile App": "Remote mobile roles on HireSkys cover native iOS and Android as well as cross-platform work with React Native and Flutter. Check whether the listing asks for store deployments or a specific framework, and compare it with your own shipped apps before applying.",
  "AI & Machine Learning": "Remote AI and machine learning roles on HireSkys range from AI engineering and NLP to computer vision and prompt engineering. Listings usually name their frameworks and models — match them against your own hands-on work before applying.",
  "Design & Creative": "Remote design roles on HireSkys cover UI/UX, graphic design, branding, and illustration. Most listings link a portfolio expectation — a small set of relevant pieces beats a large generic portfolio.",
  "Video & Animation": "Remote video roles on HireSkys cover editing, motion graphics, 3D animation, and short-form content. Check the listed tools (Premiere Pro, After Effects, and similar) and the content format before applying.",
  "Audio & Voice": "Remote audio roles on HireSkys cover voice-over, podcast editing, music production, and sound design. Listings usually describe the deliverable format — confirm it matches your setup before applying.",
  "Writing & Translation": "Remote writing roles on HireSkys cover content writing, copywriting, technical writing, and translation. Most listings describe the niche and volume — check both against your own background before applying.",
  "Marketing & Sales": "Remote marketing and sales roles on HireSkys cover SEO, paid ads, social media, email marketing, and lead generation. Listings usually name their channels and tools — compare them with your own results before applying.",
  "Admin & Support": "Remote admin and support roles on HireSkys cover virtual assistance, data entry, executive assistance, research, and project coordination. Reliability and clear communication matter as much as tools in these roles.",
  "Customer Service": "Remote customer service roles on HireSkys cover support, technical support, chat support, and community management. Check the listed hours, languages, and support tools before applying.",
  "Finance & Accounting": "Remote finance and accounting roles on HireSkys range from bookkeeping and tax preparation to financial analysis and CFO-level work. Employers usually name their accounting software (QuickBooks, Xero, NetSuite) in the description — check it against your own toolkit before applying.",
  "Legal & HR": "Remote legal and HR roles on HireSkys cover legal consulting, contract work, recruiting, and talent acquisition. Listings usually describe the jurisdiction or hiring volume — confirm both fit before applying.",
  "Education & Coaching": "Remote education and coaching roles on HireSkys cover teaching, tutoring, course creation, and coaching. Check the subject, audience, and delivery format described in the listing before applying.",
};

// 🟢 1. STRING PARSER
const parseComplexLocation = (locationString: string) => {
    if (!locationString) return [];
    
    let cleanStr = locationString.replace(/Remote\s*/i, '').trim();
    if (cleanStr.startsWith('(') && cleanStr.endsWith(')')) {
        cleanStr = cleanStr.slice(1, -1).trim();
    }

    const parsedLocations: any[] = [];
    const regex = /([a-zA-Z\s]+)(?:\(([^)]+)\))?/g;
    let match;

    while ((match = regex.exec(cleanStr)) !== null) {
        const countryName = match[1].trim().replace(/^,|,$/g, '').trim(); 
        if (!countryName || countryName.toLowerCase() === 'and') continue;

        const cities = match[2] ? match[2].split(',').map(c => c.trim()) : [];
        parsedLocations.push({ country: countryName, cities: cities });
    }

    return parsedLocations;
};

// 🟢 2. UI FORMATTER
const getSmartLocationUI = (locationString: string) => {
    if (!locationString) return { matched: [{ name: "Global", flag: "🌍", code: null }], isRemote: true, hasMore: false, totalCount: 1 };

    const parsedData = parseComplexLocation(locationString);
    if (parsedData.length === 0) {
        return { matched: [{ name: locationString, flag: "🌍", code: null }], isRemote: true, hasMore: false, totalCount: 1 };
    }
    
    const uiElements: any[] = [];
    
    parsedData.forEach(item => {
        const cKey = item.country.toUpperCase();
const countryData = countryMap[cKey] || { code: null, flag: "🌍", name: item.country };
        
        const displayName = item.cities.length > 0 ? item.cities[0] : countryData.name;
        
        uiElements.push({
            flag: countryData.flag,
            code: countryData.code,
            name: displayName === "Worldwide" ? "Global" : displayName,
            isImage: !!countryData.code
        });
    });

    return {
        matched: uiElements,
        isRemote: locationString.toLowerCase().includes('remote'),
        hasMore: uiElements.length > 1,
        totalCount: uiElements.length
    };
};
export default function JobClient({ 
  initialJob, 
  initialCompanyDetails,
  initialRelatedJobs
}: { 
  initialJob: any; 
  initialCompanyDetails?: any;
  initialRelatedJobs?: any[];
}) {
  const params = useParams();
  const router = useRouter();
  
  // States
  const [job, setJob] = useState<any>(initialJob);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [relatedJobs, setRelatedJobs] = useState<any[]>(initialRelatedJobs || []);
  // Lensa Connect backfill — Sponsored jobs below the job header
  const [lensaJobs, setLensaJobs] = useState<any[]>([]); 
  const [companyDetails, setCompanyDetails] = useState<any>(initialCompanyDetails || null);
  const [userProfile, setUserProfile] = useState<any>(null);
const [applyCount, setApplyCount] = useState(job.application_count || 0);
const [isReporting, setIsReporting] = useState(false);
  const [hasReported, setHasReported] = useState(false);
// 🌍 GEO-LOCATION STATES
  const [userCountry, setUserCountry] = useState<string | null>(null);
  const [showGeoWarning, setShowGeoWarning] = useState(false);
  // 👇 LOCATION DETECTION LOGIC (Auto Run)
useEffect(() => {
    const detectLocation = async () => {
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('country').eq('id', user.id).single();
        if (profile?.country) {
          setUserCountry(profile.country);
          return;
        }
      }
      try {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        if (data.country_name) setUserCountry(data.country_name);
      } catch (e) { setUserCountry("Unknown"); }
    };
    if (authLoaded) detectLocation();  // 👈 authLoaded hone ka wait karo
}, [authLoaded, user]);  // 👈 Ye dependency add karo
// Lensa Connect backfill — fetch partner jobs matching this job's title.
// Same pattern as the homepage (500ms debounce, fail soft: empty on error).
useEffect(() => {
    const fetchLensaJobs = async () => {
        try {
            const params = new URLSearchParams();
            if (job?.title) params.append('q', job.title);
            params.append('limit', '2');
            const res = await fetch(`/api/lensa-jobs?${params.toString()}`);
            const data = await res.json();
            setLensaJobs(Array.isArray(data?.jobs) ? data.jobs.slice(0, 2) : []);
        } catch (err) {
            console.error("Lensa job fetch error:", err);
            setLensaJobs([]);
        }
    };

    const lensaTimer = setTimeout(() => {
        fetchLensaJobs();
    }, 500);

    return () => clearTimeout(lensaTimer);
}, [job?.title]);
// ⏱️ THE SMART DWELL TIME TRACKER (For Job Details Page)
  // ⏱️ THE SMART DWELL TIME & SCROLL DEPTH TRACKER (For Job Details Page)
  const entryTime = useRef(Date.now());
  const maxScrollDepth = useRef(0); // 👈 NAYA: Scroll limit track karne ke liye ref

  useEffect(() => {
      // 🛑 Sirf logged-in users track honge, aur jab job load ho jaye
      if (!user || !job?.id) return;
      
      // Jaise hi user job page par aaye, timer aur scroll reset karo
      entryTime.current = Date.now();
      maxScrollDepth.current = 0; 

      // 📜 NAYA: Scroll Tracking Logic
      const handleScroll = () => {
          const scrollTop = window.scrollY; // Kitna neechay scroll kiya
          const windowHeight = window.innerHeight; // Screen ki height
          const docHeight = document.documentElement.scrollHeight; // Poore page ki height
          
          // Percentage calculate karo (0 to 100)
          const scrollPercent = Math.round(((scrollTop + windowHeight) / docHeight) * 100);
          
          // Sirf highest percentage save karo (agar user wapis oopar jaye toh percentage kam na ho)
          if (scrollPercent > maxScrollDepth.current) {
              maxScrollDepth.current = Math.min(scrollPercent, 100); // 100 se oopar nahi jana chahiye
          }
      };

      // Scroll listener attach karo (passive: true rakha hai taake scrolling smooth rahay aur UI lag na ho)
      window.addEventListener('scroll', handleScroll, { passive: true });

      // 📤 Payload Sending Logic
      const sendDwellTime = () => {
          const timeSpent = Math.floor((Date.now() - entryTime.current) / 1000);
          
          // Agar 5 seconds se kam ruka hai, toh bounce maano (track mat karo)
          if (timeSpent >= 5) {
              const payload = {
                  user_id: user.id,
                  job_id: job.id, 
                  event_type: 'dwell_time',
                  metadata: { 
                      page: 'job_details', 
                      time_spent_seconds: timeSpent,
                      category: job.category,
                      max_scroll_depth: maxScrollDepth.current // 👈 YAHAN SCROLL DEPTH ATTACH KI HAI
                  }
              };
              
              // sendBeacon tab close hone par bhi safely data bhejta hai
              navigator.sendBeacon('/api/track', JSON.stringify(payload));
          }
      };

      // CASE 1: Jab user browser tab switch kare ya close kare
      const handleVisibilityChange = () => {
          if (document.visibilityState === 'hidden') {
              sendDwellTime(); 
          } else {
              entryTime.current = Date.now(); // Tab wapis aaye toh naye siray se count karo
          }
      };

      window.addEventListener('visibilitychange', handleVisibilityChange);

      // CASE 2: Jab user kisi link par click kar ke naye page par jaye (Component Unmount)
      return () => {
          window.removeEventListener('scroll', handleScroll); // 👈 Memory leak se bachne ke liye listener remove karo
          window.removeEventListener('visibilitychange', handleVisibilityChange);
          
          if (document.visibilityState === 'visible') {
              sendDwellTime();
          }
      };
  }, [user, job?.id, job?.category]);
  useEffect(() => {
    fetchJobDetails();
  }, []);
  const mobileFooterRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  const el = mobileFooterRef.current;
  if (!el) return;

  const setHeight = () => {
    document.documentElement.style.setProperty('--job-bar-h', `${el.offsetHeight}px`);
  };

  setHeight();
  const ro = new ResizeObserver(setHeight);
  ro.observe(el);

  return () => {
    ro.disconnect();
    document.documentElement.style.setProperty('--job-bar-h', '0px');
  };
}, []);
// 🟢 NAYA: Job page khulte hi isko 'Seen' mark kar do
  useEffect(() => {
    // Check karo ke job load ho chuki hai
    if (job && job.id) {
       const seen = JSON.parse(localStorage.getItem('seenJobs') || '[]');
       // Agar is job ki ID pehle se list mein nahi hai, to add kar do
       if (!seen.includes(job.id)) {
           localStorage.setItem('seenJobs', JSON.stringify([...seen, job.id]));
       }
    }
  }, [job]);
  // 👇 Helper functions ko yahan define kiya taake wo fetchJobDetails ke andar bhi milein
  // 👇 UPDATED: Super clean slug generator (Double dashes handle karega)
const getCompanySlug = (name: string) => {
    if (!name) return '#';
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-') // Special chars ko dash banao
        .replace(/-+/g, '-')         // 🔥 NAYA: Agar 2 ya 3 dashes sath aa gaye hain, toh unhe 1 dash bana do
        .replace(/^-+|-+$/g, '');    // Start/End se dash hata do
};

  async function fetchJobDetails() {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    setAuthLoaded(true);

    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, bio, skills, projects, experience')
        .eq('id', user.id)
        .maybeSingle();
      if (profile) setUserProfile(profile);

      const { data: savedJob } = await supabase
        .from('saved_jobs')
        .select('id')
        .match({ user_id: user.id, job_id: initialJob.id })
        .single();
      if (savedJob) setSaved(true);
    }
  }

  function getRelativeTime(dateString: string) {
    const jobDate = new Date(dateString);
    const now = new Date();
    const diffHrs = Math.floor((now.getTime() - jobDate.getTime()) / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHrs / 24);
    if (diffHrs < 1) return 'Just now';
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return `${diffDays}d ago`;
  }
// 🧠 BEHAVIORAL TRACKING: Fire & Forget for Clicks
  const trackActivity = async (eventType: string, metadata: any) => {
      // 🛑 Sirf logged-in users track honge
      if (!user) return; 

      try {
          supabase.from('user_activity_logs').insert([{
              user_id: user.id,
              job_id: job.id, // Yahan specific job id jayegi
              event_type: eventType,
              metadata: metadata
          }]).then(({ error }) => {
              if (error) console.error("Tracking Error:", error);
          });
      } catch (err) {
          // Silently fail
      }
  };
  const toggleSave = async () => {
    if (!user) { router.push('/login'); return; }
    if (saved) {
        await supabase.from('saved_jobs').delete().match({ user_id: user.id, job_id: job.id });
        setSaved(false);
    } else {
        await supabase.from('saved_jobs').insert({ user_id: user.id, job_id: job.id });
        setSaved(true);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: job.title,
      text: `Check out this job: ${job.title} at ${job.company || 'Remote'}`,
      url: window.location.href,
    };
    // Agar browser support karta hai (mostly mobile browsers)
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log("Share cancelled or failed", err);
      }
    } else {
      // Desktop Fallback: Copy to clipboard with a better UI logic
      navigator.clipboard.writeText(window.location.href);
      // Yahan alert ki jagah tum koi Toast use kar sakte ho
      alert("✨ Link copied! Share it with your friends.");
    }
  };
  const ApplicantStatus = ({ count }: { count: number }) => {
    if (count === 0) {
      return <p className="hs-meta" style={{ fontSize: 14, marginTop: 8 }}>Be the first applicant!</p>;
    }
    return (
      <p className="hs-meta" style={{ fontSize: 14, marginTop: 8 }}>
        <strong style={{ color: '#000' }}>{count} people</strong> applied
      </p>
    );
  };
const handleApply = async () => {
    // 🚀 SMART APPLY LOGIC
  
    // --- 1. USER CHECK (Logic: Agar login hai to duplicate roko) ---
    if (user) {
        // Database se pucho: "Kya is user ne is job id par pehle apply kiya?"
        const { data: existingApplication } = await supabase
            .from('application_history')
            .select('id')
            .eq('user_id', user.id)
            .eq('job_id', job.id)
            .single();

        // Agar Entry mil gayi, to yahi se wapis bhag jao!
        // Na counter badhega, na history duplicate hogi.
        if (existingApplication) {
            console.log("Already applied! Skipping counter increment.");
            return; 
        }
    }

    // --- 2. COUNT INCREMENT (Ye ab sirf tab chalega agar User naya hai ya Guest hai) ---
    
    // UI Update (Foran number badha do)
    setApplyCount((prev: number) => prev + 1);

    // Database Counter Update
    const { error: countError } = await supabase
      .rpc('increment_job_applications', { job_id_input: job.id.toString() });

    if (countError) console.error("Counter Error:", countError);

    // --- 3. HISTORY SAVE (Sirf Logged-in Users ke liye) ---
    if (user) {
        await supabase.from('application_history').insert({
            user_id: user.id,
            job_id: job.id,
            job_title: job.title,
            // Source Logic wahi purani wali
            company_name: job.company || companyDetails?.name || job.source || 'Unknown Company'
        });
        console.log("User History Saved!");
    }
  };
  const handleReportExpired = async () => {
      // 1. Check from LocalStorage if already reported
      const expiredReports = JSON.parse(localStorage.getItem('expiredReports') || '[]');
      if (expiredReports.includes(job.id)) {
          setHasReported(true);
          toast.success("You've already reported this job. Thanks!");
          return;
      }

      setIsReporting(true);

      // 2. Insert into your EXISTING 'job_reports' table
      const { error } = await supabase
          .from('job_reports')
          .insert([
              { 
                  job_id: job.id, 
                  reason: 'Expired / Closed',  // Tumhara existing column
                  details: 'Quick Action: User flagged this job as expired via the one-click button.' // Tumhara existing column
              }
          ]);

      setIsReporting(false);

      if (error) {
          console.error("Report Error:", error);
          toast.error("Something went wrong.");
      } else {
          // 3. Save to LocalStorage to prevent spamming
          localStorage.setItem('expiredReports', JSON.stringify([...expiredReports, job.id]));
          setHasReported(true);
          toast.success("Flagged as expired! Our team will review it.");
      }
  };
  const handleCheckAndApply = (e: any) => {
    e.preventDefault(); 

  // 🟢 Sirf DB flag: active=false par apply block
  if (job.active === false) return;

    // 🟢 NEW LOGIC: GUEST BYPASS
    // Agar User login nahi hai -> To Geo-Check mat karo, seedha jane do.
    if (!user) {
        proceedToApply();
        return; 
    }

    // --- 🌍 GEO LOGIC START (Sirf Logged-in Users ke liye) ---
    
    // Sab kuch lowercase mein convert karo
    const jobLoc = job.location ? job.location.toLowerCase().trim() : "";
    const userLoc = userCountry ? userCountry.toLowerCase().trim() : "";

    // CASE 1: Direct Country Match
    if (userLoc && jobLoc.includes(userLoc)) {
        proceedToApply();
        return;
    }

    // CASE 2: Truly Global Keywords
    const globalKeywords = ["worldwide", "global", "anywhere", "distributed", "everywhere"];
    const isTrulyGlobal = globalKeywords.some(w => jobLoc.includes(w));

    // CASE 3: Pure "Remote"
    const isPureRemote = jobLoc === "remote" || jobLoc === "remote only";

    // 🛑 DECISION TIME
    if (isTrulyGlobal || isPureRemote || !userCountry || userCountry === "Unknown") {
       proceedToApply();
    } else {
       // Match Fail hua -> Popup dikhao
       console.log("⚠️ Geo Mismatch detected for Logged-in User!");
       setShowGeoWarning(true); 
    }
  };
  // Asli Apply Function (Jo link kholega aur Count badhayega)
  // Asli Apply Function (Jo link kholega aur Count badhayega)
  const proceedToApply = () => {
     // 🟢 NAYA: Button dabte hi isko 'Applied' mark kar do
     const applied = JSON.parse(localStorage.getItem('appliedJobs') || '[]');
     if (!applied.includes(job.id)) {
         localStorage.setItem('appliedJobs', JSON.stringify([...applied, job.id]));
     }

     handleApply(); // Database count badhao (Yeh background mein chalta rahega)
     setShowGeoWarning(false); // Popup band
     
     // 🚀 SMART ROUTING FOR REDIRECT PAGE
     const isEmail = job.link.includes('@');
     
     if (isEmail) {
         // Agar email hai, toh usay open karo
         const mailLink = job.link.startsWith('mailto:') ? job.link : `mailto:${job.link}`;
         window.open(mailLink, '_self');
     } else {
         // 🚀 THE FIX: Naye tab mein foran kholo!
         // Maine title bhi encode kar diya hai taake tumhare redirect page par Google Analytics (gtag) sahi track kare
         const redirectUrl = `/redirect?url=${encodeURIComponent(job.link)}&title=${encodeURIComponent(job.title)}`;
         
         // window.open browser ko foran naya tab kholne ka order deta hai, bina Next.js ke slow loading ka wait kiye!
         window.open(redirectUrl, '_blank', 'noopener,noreferrer'); 
     }
  };

  const getSourceStyle = (source: string) => {
      const s = source?.toLowerCase() || "";
      if (s.includes('reddit')) return { name: 'Reddit' };
      if (s.includes('hacker') || s.includes('yc')) return { name: 'Y Combinator' };
      if (s.includes('upwork')) return { name: 'Upwork' };
      return { name: source };
  };

  const getCleanHTML = (html: string) => {
    if (!html) return "No description provided.";
    
    // Agar DB mein encoded hai to usay wapis normal HTML banao
    return html
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/&amp;/g, '&')
        .replace(/&nbsp;/g, ' ');
  };

  const renderAuthorSection = () => {
      const source = job.source?.toLowerCase() || "";

      // CASE A: REDDIT
      if (source.includes('reddit') && job.author_id) {
          return (
            <div style={{ marginTop: 32 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Reddit Poster</h3>
                <p className="hs-meta" style={{ fontSize: 14 }}>Username</p>
                <p>
                    <a href={`https://www.reddit.com/user/${job.author_id}`} target="_blank" className="hs-link" style={{ fontWeight: 700 }}>
                        u/{job.author_id}
                    </a>
                </p>
            </div>
          );
      }

      // CASE B: HACKER NEWS
      if (source.includes('hacker') || source.includes('yc')) {
          return (
            <div style={{ marginTop: 32 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Startup Details</h3>
                <p className="hs-meta" style={{ fontSize: 14 }}>Company Type</p>
                <p style={{ fontWeight: 700 }}>YC Backed Startup</p>
                {(job.company || companyDetails) && (
                    <p style={{ marginTop: 8 }}>
                        <Link
                            href={`/companies/${getCompanySlug(job.company || companyDetails?.name)}`}
                            onClick={() => trackActivity('company_click', { section: 'header_badge', company_name: job.company || companyDetails?.name })}
                            className="hs-company"
                            style={{ fontWeight: 700 }}
                        >
                            {job.company || companyDetails?.name}
                        </Link>
                    </p>
                )}
            </div>
          );
      }

      // CASE C: UPWORK
      if (source.includes('upwork')) {
        return (
            <div style={{ marginTop: 32 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Client Info</h3>
                <p className="hs-meta" style={{ fontSize: 14 }}>Verification Status</p>
                <p style={{ fontWeight: 700 }}>Payment Verified</p>
            </div>
        );
      }

      // CASE D: DEFAULT
      if (job.contact_info && job.contact_info !== "Reddit DM" && job.contact_info !== "See Link") {
        return (
            <div style={{ marginTop: 32 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Direct Contact</h3>
                <p style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{job.contact_info}</p>
            </div>
        );
      }

      return null;
  };

  if (loading) return <div className="hs-wrap" style={{ paddingTop: 40, paddingBottom: 40 }}>Loading details...</div>;
  if (!job) return <div className="hs-wrap" style={{ paddingTop: 40, paddingBottom: 40 }}>Job not found.</div>;

  // 🟢 Sirf DB flag: active=false matlab expired (60-din wala rule hataya gaya)
  const isExpired = job.active === false;

  const sourceStyle = getSourceStyle(job.source);

  // 🟢 NEW SMART LOCATION ENGINE
  const smartLoc = getSmartLocationUI(job.location);

  const applyLabel = isExpired ? "Applications Closed" : (job.link.includes('@') ? "Apply via Email" : "Apply Now");
  const salaryHidden = !job.salary_range || job.salary_range === "N/A" || job.salary_range.toLowerCase() === "not disclosed";
  const reportLabel = isReporting ? 'Reporting...' : hasReported ? 'Marked Expired' : 'Flag as Expired';

  const textButtonStyle = {
    background: 'none',
    border: 0,
    padding: 0,
    font: 'inherit',
    fontSize: 14,
    cursor: 'pointer',
  } as const;

  const applyButton = (
    <button
      onClick={handleCheckAndApply}
      disabled={isExpired}
      className="hs-btn-green"
      style={isExpired ? { background: '#cccccc', cursor: 'not-allowed' } : undefined}
    >
      {applyLabel}
    </button>
  );

  const reportButton = !isExpired ? (
    <button
      onClick={handleReportExpired}
      disabled={hasReported || isReporting}
      className="hs-link"
      style={{ ...textButtonStyle, color: hasReported ? '#008000' : '#990000', cursor: hasReported || isReporting ? 'not-allowed' : 'pointer' }}
    >
      {reportLabel}
    </button>
  ) : null;

  return (
    <div className="min-h-screen bg-white text-black pb-24 md:pb-0">
      <Navbar />

      {/* 🛑 GEO-WARNING POPUP */}
      {showGeoWarning && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'rgba(0,0,0,0.5)' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: 448, border: '1px solid #dddddd', padding: 24, position: 'relative' }}>
            <button
              onClick={() => setShowGeoWarning(false)}
              aria-label="Close"
              style={{ ...textButtonStyle, position: 'absolute', top: 8, right: 12, fontSize: 20, color: '#777777' }}
            >
              ×
            </button>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Location Mismatch</h3>
            <p style={{ fontSize: 14, marginBottom: 16 }}>
              You are in <strong>{userCountry}</strong>, but this job is in <strong>{job.location}</strong>.
              <br /> Employers often reject applications from outside their target region.
            </p>
            <p style={{ marginBottom: 12 }}>
              <button
                onClick={() => setShowGeoWarning(false)}
                style={{ ...textButtonStyle, border: '1px solid #999999', borderRadius: 4, padding: '9px 22px', fontSize: 16, fontWeight: 700, width: '100%' }}
              >
                Cancel &amp; Find Local Jobs
              </button>
            </p>
            <p style={{ textAlign: 'center' }}>
              <button
                onClick={proceedToApply}
                className="hs-link"
                style={{ ...textButtonStyle, color: '#990000', fontWeight: 700 }}
              >
                I understand, Apply Anyway
              </button>
            </p>
          </div>
        </div>
      )}

      <main className="hs-wrap" style={{ paddingTop: 24, paddingBottom: 48 }}>
        <p style={{ marginBottom: 16 }}>
          <Link href="/" className="hs-link" style={{ fontSize: 14 }}>← Back to Jobs</Link>
        </p>

        {/* Source / category / posted time — plain text */}
        <p className="hs-meta" style={{ fontSize: 14, marginBottom: 8 }}>
          {['reddit', 'upwork', 'hacker', 'yc'].some(s => job.source?.toLowerCase().includes(s)) && (
            <span>{sourceStyle.name} · </span>
          )}
          {job.category && <span>{job.category} · </span>}
          <span>{getRelativeTime(job.date_posted)}</span>
        </p>

        {isExpired && (
          <p style={{ color: '#990000', marginBottom: 16 }}>
            <strong>Applications Closed</strong>
            <br />
            <span style={{ fontSize: 14 }}>This job is no longer accepting applications.</span>
          </p>
        )}

        <h1 className="hs-h1" style={{ marginBottom: 8, overflowWrap: 'anywhere' }}>{job.title}</h1>

        {/* Company – location */}
        <p style={{ fontSize: 15, marginBottom: 4 }}>
          {(job.company || companyDetails) && (
            <Link
              href={`/companies/${getCompanySlug(job.company || companyDetails?.name)}`}
              className="hs-company"
              style={{ fontWeight: 700 }}
            >
              {job.company || companyDetails?.name}
            </Link>
          )}
          {(job.company || companyDetails) && job.location && <span> – </span>}
          {job.location && (
            <span className="hs-location">
              {smartLoc.matched.map((locItem: any) => locItem.name).join(', ')}
            </span>
          )}
        </p>

        {job.job_type && <p style={{ fontSize: 14, marginBottom: 2 }}>{job.job_type}</p>}
        <p style={{ fontSize: 14, marginBottom: 2 }} className={salaryHidden ? 'hs-meta' : 'hs-salary'}>
          {salaryHidden ? 'Not Disclosed' : formatSalary(job.salary_range)}
        </p>
        {job.experience_level && <p style={{ fontSize: 14, marginBottom: 2 }}>{job.experience_level}</p>}

        {/* Apply + counter + save/share/report */}
        <div style={{ marginTop: 16, marginBottom: 8 }}>{applyButton}</div>
        {isExpired && relatedJobs.length > 0 ? (
          <p style={{ marginTop: 8 }}>
            <button
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('similar-jobs')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hs-link"
              style={{ ...textButtonStyle, fontWeight: 700 }}
            >
              View Active {job.category} Jobs →
            </button>
          </p>
        ) : (
          <ApplicantStatus count={applyCount} />
        )}
        <p style={{ marginTop: 12, fontSize: 14 }}>
          <button onClick={toggleSave} className="hs-link" style={{ ...textButtonStyle, color: saved ? '#990000' : undefined }}>
            {saved ? 'Saved' : 'Save job'}
          </button>
          <span className="hs-meta"> · </span>
          <button onClick={handleShare} className="hs-link" style={textButtonStyle}>Share</button>
          {reportButton && (
            <>
              <span className="hs-meta"> · </span>
              {reportButton}
            </>
          )}
        </p>

        <hr className="hs-rule" style={{ margin: '24px 0' }} />

        {/* Lensa Connect backfill — Sponsored jobs right below the job header */}
        <LensaSponsoredJobs jobs={lensaJobs} />
        <div style={{ margin: '24px 0', textAlign: 'center' }}>
          <PixFutureLeaderboard />
        </div>

        <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 12 }}>Job Description</h2>

        {/* 📝 CATEGORY CONTEXT (HireSkys original) */}
        {job.category && (
          <p style={{ marginBottom: 16 }}>
            {CATEGORY_BLURBS[job.category] || `Remote ${job.category} roles on HireSkys span a wide range of skills and seniority levels. Browse similar openings below to compare employers, requirements, and work arrangements before you apply.`}
          </p>
        )}

        {/* 🚀 AI SKILL-GAP ANALYZER (Smart Routing: Logged-in vs Guest) */}
        <div style={{ marginBottom: 16 }}>
          {(() => {
            const rawJobSkills = job.skills || [];

            const filteredJobSkills = rawJobSkills.filter((tag: string) => {
                const upperTag = tag.trim().toUpperCase();
                if (upperTag === "IT") return true;
                const isCountry = !!countryMap[upperTag];
                const isGenericWord = ["GLOBAL", "WORLDWIDE", "ANYWHERE", "REMOTE"].includes(upperTag);
                return !isCountry && !isGenericWord;
            });

            if (filteredJobSkills.length === 0) return null;

            if (userProfile) {
              return (
                <SkillGapAnalyzer
                  jobSkills={filteredJobSkills}
                  userSkills={userProfile.skills || []}
                />
              );
            } else {
              return (
                <GuestSkillAnalyzer
                  jobSkills={filteredJobSkills}
                />
              );
            }
          })()}
        </div>

        {/* 👇 Original Description Text */}
        <div
          className="job-content"
          dangerouslySetInnerHTML={{ __html: getCleanHTML(job.description) }}
        />

        {/* Second Apply button after the description */}
        <div style={{ marginTop: 24, marginBottom: 8 }}>{applyButton}</div>
        {!isExpired && <ApplicantStatus count={applyCount} />}

        <div style={{ marginTop: 24 }}>
          <ReportJob jobId={job.id} />
        </div>

        {/* 📝 HOW APPLYING WORKS ON HIRESKYS */}
        <hr className="hs-rule" style={{ margin: '32px 0 24px' }} />
        <h3 style={{ fontSize: 19, fontWeight: 700, marginBottom: 12 }}>How applying works on HireSkys</h3>
        <ol style={{ listStyleType: 'decimal', paddingLeft: 24 }}>
          <li style={{ marginBottom: 8 }}><strong>Click Apply.</strong> You go to the application — the employer&apos;s own page or form, or the HireSkys apply flow — and submit your profile as the employer asks.</li>
          <li style={{ marginBottom: 8 }}><strong>The employer reviews.</strong> Shortlisting is done by the employer, not by HireSkys, so the timeline and next steps come from them.</li>
          <li style={{ marginBottom: 8 }}><strong>Hear back directly.</strong> If shortlisted, the employer contacts you directly. Applying through HireSkys is free for jobseekers — never pay for a job application.</li>
        </ol>

        {/* 🌟 SIMILAR OPPORTUNITIES — plain job rows */}
        {relatedJobs.length > 0 && (
          <div id="similar-jobs" style={{ marginTop: 32, scrollMarginTop: 32 }}>
            <hr className="hs-rule" style={{ marginBottom: 24 }} />
            <h3 style={{ fontSize: 19, fontWeight: 700, marginBottom: 16 }}>Similar Opportunities</h3>
            {relatedJobs.map((rJob) => {
              const rSmartLoc = getSmartLocationUI(rJob.location || "");
              return (
                <div key={rJob.id} style={{ marginBottom: 28 }}>
                  <Link href={`/jobs/${createSlug(rJob.title, rJob.id)}`} className="hs-job-title">
                    {rJob.title}
                  </Link>
                  <p style={{ fontSize: 14, marginTop: 2 }}>
                    <span className="hs-company">{rJob.company || rJob.source || "Company"}</span>
                    {rJob.location && (
                      <>
                        <span> – </span>
                        <span className="hs-location">
                          {rSmartLoc.matched.slice(0, 2).map((locItem: any) => locItem.name).join(', ')}
                          {rSmartLoc.hasMore && rSmartLoc.totalCount > 2 ? ` +${rSmartLoc.totalCount - 2}` : ''}
                        </span>
                      </>
                    )}
                    <span className="hs-meta"> · {getRelativeTime(rJob.date_posted)}</span>
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* 📢 PIXFUTURE DISPLAY AD (300x250) — in-flow, centred */}
        <div style={{ marginTop: 32, textAlign: 'center' }}>
          <span className="hs-meta" style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Sponsored</span>
          <PixFutureAd size="300x250" slot="ADSLOT1" />
        </div>

        {/* SMART AUTHOR SECTION */}
        {renderAuthorSection()}

        {/* 🏢 COMPANY PROFILE — plain text section */}
        {(job.company || companyDetails) && (
          <div style={{ marginTop: 32 }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>
              {companyDetails?.name || job.company}
            </h3>
            <p style={{ marginBottom: 8 }}>
              {companyDetails?.description || `Explore remote openings from ${companyDetails?.name || job.company || job.source} on HireSkys.`}
            </p>
            <p>
              <Link href={`/companies/${getCompanySlug(job.company || companyDetails?.name)}`} className="hs-link" style={{ fontSize: 14 }}>
                View Company Profile →
              </Link>
            </p>
          </div>
        )}

        {/* Safety First — plain text section */}
        <div style={{ marginTop: 32 }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>Safety First</h3>
          <ul style={{ listStyleType: 'disc', paddingLeft: 24 }}>
            <li style={{ marginBottom: 4 }}>Never pay for a job application.</li>
            <li style={{ marginBottom: 4 }}>Do not share sensitive bank info.</li>
            <li style={{ marginBottom: 4 }}>Verify the client before starting work.</li>
          </ul>
          <p style={{ marginTop: 12 }}>
            <Link href="/blog/ultimate-guide-remote-job-safety-2026" className="hs-link" style={{ fontSize: 14 }}>
              Learn More →
            </Link>
          </p>
        </div>
      </main>

      {/* 📱 STICKY MOBILE APPLY FOOTER (Sirf Mobile par dikhega) */}
      <div
        ref={mobileFooterRef}
        className="md:hidden"
        style={{ position: 'fixed', bottom: 0, left: 0, width: '100%', background: '#ffffff', borderTop: '1px solid #dddddd', padding: '10px 16px', zIndex: 300 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, maxWidth: 448, margin: '0 auto' }}>
          <button onClick={toggleSave} className="hs-link" style={{ ...textButtonStyle, color: saved ? '#990000' : undefined, whiteSpace: 'nowrap' }}>
            {saved ? 'Saved' : 'Save'}
          </button>
          <button onClick={handleShare} className="hs-link" style={{ ...textButtonStyle, whiteSpace: 'nowrap' }}>
            Share
          </button>
          <button
            onClick={handleCheckAndApply}
            disabled={isExpired}
            className="hs-btn-green"
            style={{ flex: 1, ...(isExpired ? { background: '#cccccc', cursor: 'not-allowed' } : {}) }}
          >
            {isExpired ? "Closed" : applyLabel}
          </button>
        </div>
        {reportButton && (
          <p style={{ textAlign: 'center', marginTop: 6 }}>{reportButton}</p>
        )}
      </div>
    </div>
  );
}
