"use client";
import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Navbar from '@/components/Navbar';
import { createSlug } from '@/lib/utils';
import CategorySection from "@/components/CategorySection";
import PixFutureLeaderboard from "@/components/PixFutureLeaderboard";
import PixFutureAd from "@/components/PixFutureAd";
import LensaSponsoredJobs from "@/components/LensaSponsoredJobs";
import { typesenseSearchClient } from '@/lib/typesenseClient';
import { CATEGORIES } from '@/lib/categories'; 
import { countryMap, COUNTRIES } from '@/lib/country';

import React from 'react';
import Link from 'next/link';
import { User } from '@supabase/supabase-js';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
// 👇 File ke bilkul top pe, imports ke neeche add karo
const safeStorage = {
  get: <T,>(key: string, defaultValue: T): T => {
    if (typeof window === 'undefined') return defaultValue;
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.warn(`Storage read error for ${key}:`, e);
      return defaultValue;
    }
  },
  set: (key: string, value: unknown): void => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`Storage write error for ${key}:`, e);
    }
  },
  remove: (key: string): void => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn(`Storage remove error for ${key}:`, e);
    }
  }
};
  // Baqi states wese hi rahengi...
const JOBS_PER_PAGE = 20;
// Typesense trim: sirf wohi fields jo job rows render karte hain
// (description/company_logo_url/brand_color/is_verified nahi mangwate).
// app/page.tsx fetchJobFeed mein bhi yehi list hai — dono sync rakho.
const JOB_FIELDS =
  'id,title,source,company,location,category,job_type,salary_range,date_posted,featured_until,tags,platform';


type Job = {
  id: number;
  title: string;
  source: string;
  company?: string;
  category: string;
  date_posted: string;
  tags?: string[];
  platform?: string;
  job_type?: string;
  location?: string;
  featured_until?: string;
  salary_range?: string;
};


// 🟢 1. STRING PARSER (Remote( UK(london), Spain(Madrid) ) ko torey ga)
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

// 🟢 2. UI FORMATTER (Cards aur Title ke liye data ready karega)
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
        
        // City hai toh city, warna country name
        const displayName = item.cities.length > 0 ? item.cities[0] : countryData.name;
        
        uiElements.push({
            flag: countryData.flag,
            code: countryData.code,
            name: displayName === "Worldwide" ? "Global" : displayName,
            isImage: !!countryData.code // Agar code hai toh image banegi
        });
    });

    return {
        matched: uiElements,
        isRemote: locationString.toLowerCase().includes('remote'),
        hasMore: uiElements.length > 1,
        totalCount: uiElements.length
    };
};
export default function Home({
    seoCategory,
    seoLocation,
    serverJobs = [],     // 👈 Server se aane wala data
    serverCount = 0,     // 👈 Server se aane wala count
    serverPage = 0       // 👈 Server se aane wala page number
}: {
    seoCategory?: string;
    seoLocation?: string;
    serverJobs?: any[];   // 👈 TypeScript ko bataya ke ye array hai
    serverCount?: number; // 👈 TypeScript ko bataya ke ye number hai
    serverPage?: number;  // 👈 TypeScript ko bataya ke ye number hai
} = {}) {
  const router = useRouter();
  const searchParams = useSearchParams(); 
  const pathname = usePathname();       

  const [forceExact, setForceExact] = useState(false);
  const [suggestedTerm, setSuggestedTerm] = useState('');

  // 🚀 👇 YAHAN MAGIC HAI: State ko seedha server ke data se initialize kiya
  const [jobs, setJobs] = useState<Job[]>(serverJobs);
  const [totalCount, setTotalCount] = useState(serverCount); 
  const [page, setPage] = useState(serverPage);
  const isInitialMount = useRef(true);
  const [loading, setLoading] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [searchType, setSearchType] = useState<'jobs' | 'talent'>('jobs');
  const [activeCategory, setActiveCategory] = useState(seoCategory || searchParams.get('category') || 'All');
  const [activeSubTag, setActiveSubTag] = useState(searchParams.get('tag') || '');
  const jobsSectionRef = useRef<HTMLDivElement>(null);
  const [isFallback, setIsFallback] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  // 🟢 VIP JADOO: Sort Dropdown State & Ref
  const [hasMore, setHasMore] = useState(true);
  const [savedJobIds, setSavedJobIds] = useState<number[]>([]);
  const [filterJobType, setFilterJobType] = useState(searchParams.get('type') || searchParams.get('job_type') || ''); 
  const [filterExperience, setFilterExperience] = useState(searchParams.get('experience') || '');
  const [filterDate, setFilterDate] = useState('');
  const [sortOrder, setSortOrder] = useState<'new' | 'trending'>('new');
  const categoryEntries = Object.entries(CATEGORIES);
  const subTagsRef = useRef<HTMLDivElement>(null);
  const [filterCountry, setFilterCountry] = useState(seoLocation || searchParams.get('location') || '');
  const [locText, setLocText] = useState('');
  useEffect(() => { setLocText(filterCountry); }, [filterCountry]);
  // Location input commit: sirf exact country / Worldwide / khaali par
  // wahi navigation jo purana country dropdown karta tha (getLocationUrl).
  const commitLocation = (value: string) => {
      const v = value.trim();
      if (v === filterCountry) return;
      if (v === '') {
          setFilterCountry('');
          router.push(getLocationUrl(''), { scroll: false });
      } else if (v === 'Worldwide' || COUNTRIES.some((c) => c.name === v)) {
          setFilterCountry(v);
          trackActivity('filter', { filter_type: 'location', filter_value: v });
          router.push(getLocationUrl(v), { scroll: false });
      } else {
          setLocText(filterCountry);
      }
  };
   const hyrizonUrl = searchQuery.trim() 
    ? `/hyrizon?q=${encodeURIComponent(searchQuery)}` 
    : '/hyrizon';
// 🟢 NAYA: Seen aur Applied Jobs ke states
const pageParam = searchParams.get('page') || '0';
  const [seenJobs, setSeenJobs] = useState<number[]>([]);
  const [appliedJobs, setAppliedJobs] = useState<number[]>([]);
// 🧠 SMART UX: Categories ka state yaad rakhne ke liye
  const [showAll, setShowAll] = useState(() => {
      if (typeof window !== 'undefined') {
          return sessionStorage.getItem('categories_expanded') === 'true';
      }
      return false;
  });

const visibleCategories = showAll ? categoryEntries : categoryEntries.slice(0, 5); 
 

// 1. State for Sponsored Jobs (Ab array hoga)
const [sponsoredJobs, setSponsoredJobs] = useState<any[]>([]);
// Lensa Connect backfill (native "Sponsored jobs" section below organic results)
const [lensaJobs, setLensaJobs] = useState<any[]>([]);
// ⏱️ DWELL TIME TRACKER LOGIC (For Homepage)
  const entryTime = useRef(Date.now());

  useEffect(() => {
      // 🛑 Sirf logged-in users track honge
      if (!currentUser) return;
      
      // Jaise hi user aaye, timer start
      entryTime.current = Date.now();

      const sendDwellTime = () => {
          const timeSpent = Math.floor((Date.now() - entryTime.current) / 1000);
          
          // Agar 5 seconds se kam ruka hai, toh usay 'bounce' maano aur DB ka space bachao
          if (timeSpent >= 5) {
              const payload = {
                  user_id: currentUser.id,
                  event_type: 'dwell_time',
                  metadata: { page: 'homepage', time_spent_seconds: timeSpent }
              };
              
              // sendBeacon tab close hone par bhi perfectly kaam karta hai
              navigator.sendBeacon('/api/track', JSON.stringify(payload));
          }
      };

      // CASE 1: Jab user browser tab switch kare ya close kare
      const handleVisibilityChange = () => {
          if (document.visibilityState === 'hidden') {
              sendDwellTime(); // Tab hide hone par time bhej do
          } else {
              entryTime.current = Date.now(); // Tab wapis aane par timer reset
          }
      };

      window.addEventListener('visibilitychange', handleVisibilityChange);

      // CASE 2: Jab user kisi Job par click kar ke naye page par jaye (Component Unmount)
      return () => {
          window.removeEventListener('visibilitychange', handleVisibilityChange);
          // Check karo ke tab visible tha tabhi bhejo, double entry na ho
          if (document.visibilityState === 'visible') {
              sendDwellTime();
          }
      };
  }, [currentUser]);
// 2. Fetch Logic for Personalized & Filtered Sponsored Jobs
useEffect(() => {
    if (isAuthChecking) return;

    const fetchSponsoredJobs = async () => {
        try {
            let apiUrl = '/api/whatjobs';
            const params = new URLSearchParams();
            
            // 🧠 1. DYNAMIC SEARCH / CATEGORY PRIORITY
            const activeSearchTerm = searchQuery.trim() || activeSubTag || (activeCategory !== 'All' ? activeCategory : '');
            
            if (activeSearchTerm) {
                params.append('query', activeSearchTerm);
            } else if (currentUser && userProfile?.skills?.length > 0) {
                const topSkills = userProfile.skills.slice(0, 2).join(' ');
                params.append('query', topSkills);
            }

            // 🌍 2. DYNAMIC LOCATION PRIORITY
            if (filterCountry && filterCountry !== 'Worldwide') {
                params.append('location', filterCountry);
            } else if (currentUser && userProfile?.country) {
                params.append('location', userProfile.country);
            }

            if (params.toString()) {
                apiUrl += `?${params.toString()}`;
            }

            const res = await fetch(apiUrl);
            const data = await res.json();
            
            if (data.jobs && data.jobs.length > 0) {
                // Shuffle karke feed ke liye save kar lo
                const shuffled = data.jobs.sort(() => 0.5 - Math.random());
                setSponsoredJobs(shuffled.slice(0, 3));
            } else {
                setSponsoredJobs([]); 
            }
        } catch (err) {
            console.error("Sponsored job fetch error:", err);
        }
    };

    const timer = setTimeout(() => {
        fetchSponsoredJobs();
    }, 500);

    return () => clearTimeout(timer);
}, [isAuthChecking, currentUser, userProfile, searchQuery, activeCategory, activeSubTag, filterCountry]);
// Lensa Connect backfill — fetch in parallel with the organic search,
// passing the user's current search query as q. Fail soft: empty on error.
useEffect(() => {
    const fetchLensaJobs = async () => {
        try {
            const activeSearchTerm = searchQuery.trim() || activeSubTag || (activeCategory !== 'All' ? activeCategory : '');
            const params = new URLSearchParams();
            if (activeSearchTerm) params.append('q', activeSearchTerm);
            params.append('limit', '8');
            const res = await fetch(`/api/lensa-jobs?${params.toString()}`);
            const data = await res.json();
            setLensaJobs(Array.isArray(data?.jobs) ? data.jobs.slice(0, 8) : []);
        } catch (err) {
            console.error("Lensa job fetch error:", err);
            setLensaJobs([]);
        }
    };

    const lensaTimer = setTimeout(() => {
        fetchLensaJobs();
    }, 500);

    return () => clearTimeout(lensaTimer);
}, [searchQuery, activeCategory, activeSubTag]);
  useEffect(() => {
      if (typeof window !== 'undefined') {
          sessionStorage.setItem('categories_expanded', showAll.toString());
      }
  }, [showAll]);

  useEffect(() => {
      // 🛡️ Ensure CATEGORIES is loaded and activeCategory is safe to read
      if (activeCategory && activeCategory !== 'All') {
          const top5Categories = Object.keys(CATEGORIES).slice(0, 5);
          if (!top5Categories.includes(activeCategory)) {
              setShowAll(true);
          }
      }
  }, [activeCategory]);
useEffect(() => {
      let newCategory = 'All';
      let newTag = searchParams.get('tag') || '';

      if (seoCategory) {
          const decodedCat = decodeURIComponent(seoCategory || ""); 

          if (decodedCat?.toLowerCase() === 'all' || decodedCat?.toLowerCase() === 'worldwide') { 
              newCategory = 'All';
          } else {
              let found = false;
              const urlSlug = decodedCat?.toLowerCase().replace(/[^a-z0-9]/g, '') || ""; 

              for (const [catName, data] of Object.entries(CATEGORIES)) {
                  const cleanCatName = String(catName).toLowerCase().replace(/[^a-z0-9]/g, '');
                  
                  if (cleanCatName === urlSlug) {
                      newCategory = catName;
                      found = true;
                      break;
                  }
                  
                  const matchedTag = (data as any).sub?.find((t: string) => String(t).toLowerCase().replace(/[^a-z0-9]/g, '') === urlSlug);
                  if (matchedTag) {
                      newCategory = catName; 
                      newTag = matchedTag;   
                      found = true;
                      break;
                  }
              }
              
              // 🚀 SEO MAGIC (Phantom Category Hack)
              if (!found) {
                  newCategory = 'All'; 
                  const extractedWord = decodedCat.replace(/-/g, ' '); 
                  setSearchQuery(extractedWord); 
              }
          } // 🔥 YEH WALI BRACKET MISSING THI TUMHARE CODE MEIN!
      } else {
          newCategory = searchParams.get('category') || 'All';
      }

      // Country ke naam ko URL param se theek text mein badlo
      let finalCountry = '';
      
      if (seoLocation) {
          const decodedLoc = decodeURIComponent(seoLocation).toLowerCase();
          
          if (decodedLoc === 'all') {
              finalCountry = ''; 
          } else if (decodedLoc === 'worldwide') {
              finalCountry = 'Worldwide'; 
          } else {
              finalCountry = decodeURIComponent(seoLocation).replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          }
      } else {
          finalCountry = searchParams.get('location') || '';
      }

      setActiveCategory(newCategory);
      setActiveSubTag(newTag);
      setFilterJobType(searchParams.get('type') || searchParams.get('job_type') || '');
      setFilterCountry(finalCountry); 
      setFilterExperience(searchParams.get('experience') || '');
  }, [searchParams, seoCategory, seoLocation]);

  useEffect(() => {
    setSeenJobs(safeStorage.get<number[]>('seenJobs', []));
    setAppliedJobs(safeStorage.get<number[]>('appliedJobs', []));
}, []);


  useEffect(() => {
    // 🧠 Profile Fetcher: Smart Redirect ke sath
    const fetchProfile = async (userId: string, retryCount = 0) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();
            
            if (data) {
                setUserProfile(data);
                // 🚀 THE MASTER FIX: Check if profile is TRULY complete
                // Agar username, primary_role, ya skills nahi hain, toh redirect maaro!
                if (!data.username || !data.primary_role || !data.skills || data.skills.length === 0) {
                    router.push('/complete-profile');
                    return; // Code yahin rok do
                }
                
            } else if (retryCount < 3) {
                console.log(`Profile syncing... Attempt ${retryCount + 1}`);
                setTimeout(() => fetchProfile(userId, retryCount + 1), 1000);
            }
        } catch (error) {
            console.error("Profile error:", error);
        }
    };

    // 🚀 Session Setup & Listener
    const setupAuth = async () => {
        // A. Page Load Check
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
            setCurrentUser(session.user);
            fetchProfile(session.user.id);
        }
       setIsAuthChecking(false);
        // B. Real-time Listener (Login/Logout detect karega)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (session?.user) {
                setCurrentUser(session.user);
                // 🔥 Login hote hi profile dhoondo
                fetchProfile(session.user.id); 
            } else {
                // Logout hote hi sab safaya
                setCurrentUser(null);
                setUserProfile(null);
                setSavedJobIds([]); 
            }
            router.refresh(); // UI ko taaza karo
        });

        return subscription;
    };

    let authSub: any;
    setupAuth().then(sub => authSub = sub);

    return () => {
        if (authSub) authSub.unsubscribe();
    };
  }, []);

useEffect(() => {
  const fetchDailyCount = async () => {
    const CACHE_KEY = 'hs_jobs_count';
    const CACHE_TIME_KEY = 'hs_jobs_count_time';
    const ONE_DAY = 24 * 60 * 60 * 1000;
    
    const cachedCount = localStorage.getItem(CACHE_KEY);
    const cachedTime = localStorage.getItem(CACHE_TIME_KEY);
    const now = Date.now();
    
    if (cachedCount && cachedTime && (now - parseInt(cachedTime)) < ONE_DAY) {
      setTotalCount(parseInt(cachedCount));
      return;
    }
    
    try {
      const results: any = await typesenseSearchClient.collections('jobs').documents().search({
        q: '*',
        query_by: 'title',
        filter_by: 'approved:=true && active:=true',
        per_page: 1, // sirf count chahiye, docs nahi
        include_fields: 'id',
      });
      
      const count = results.found || 0;
      setTotalCount(count);
      localStorage.setItem(CACHE_KEY, count.toString());
      localStorage.setItem(CACHE_TIME_KEY, now.toString());
    } catch (err) {
      console.error("Typesense count fetch error:", err);
    }
  };
  
  fetchDailyCount();
}, []);
    
  useEffect(() => {
    if (currentUser) {
        fetchSavedJobs();
    }
  }, [currentUser]);

 // 🚀 VIP SCROLL STEP 1: Main Category par click kare toh Sub-Categories par phenko!
  useEffect(() => {
      // Check: Agar Main Category select hui hai (aur 'All' nahi hai) aur koi SubTag nahi hai
      if (activeCategory && activeCategory !== 'All' && !activeSubTag && subTagsRef.current) {
          const timer = setTimeout(() => {
              // block: 'center' lagaya hai taake sub-categories screen ke bilkul center mein aa jayen
              subTagsRef.current?.scrollIntoView({ 
                  behavior: 'smooth', 
                  block: 'center' 
              });
          }, 300); // 300ms delay taake animation complete ho jaye

          return () => clearTimeout(timer);
      }
  }, [activeCategory]); 

  // 🚀 VIP SCROLL STEP 2: Sub-Category (Tag) par click kare toh Jobs par phenko!
  useEffect(() => {
      if (activeSubTag && jobsSectionRef.current) {
          const timer = setTimeout(() => {
              jobsSectionRef.current?.scrollIntoView({ 
                  behavior: 'smooth', 
                  block: 'start' 
              });
          }, 500); // 500ms delay taake jobs load ho jayen

          return () => clearTimeout(timer);
      }
  }, [activeSubTag]);

  // Apne pehle useEffect mein ye update kardo
useEffect(() => {
    if (searchType !== 'jobs') return;

    // 🚀 FIX: Pehli baar mount hone par fetch skip karo — server ne already data de diya hai
    if (isInitialMount.current) {
        isInitialMount.current = false;
        return;
    }

    const timer = setTimeout(() => {
        const urlPage = parseInt(pageParam, 10);
        setPage(urlPage);         
        fetchJobs(urlPage, true); 
    }, 500);
    
    return () => clearTimeout(timer);
}, [searchQuery, activeCategory, activeSubTag, searchType, filterJobType, filterDate, filterCountry, filterExperience, sortOrder, pageParam]);


  // 2. 🚀 THE SMART TYPING SYNC (Yeh sirf tab chalega jab tum text likhoge)
  useEffect(() => {
      const timer = setTimeout(() => {
          if (searchType === 'jobs') {
              // Window se fresh URL lo taake koi current filter delete na ho!
              const params = new URLSearchParams(window.location.search);
              const currentQ = params.get('q') || '';
              const newQ = searchQuery.trim();
              
              // 🚀 CLEAN URL HACK: Agar clean URL mein pehle se hi hamara word mojood hai, toh URL kharab mat karo
const pathWord = pathname.split('/').pop()?.replace(/-/g, ' ').toLowerCase();

if (currentQ !== newQ && pathWord !== newQ.toLowerCase()) {
                  if (newQ) {
                      params.set('q', newQ);
                  } else {
                      params.delete('q');
                  }
                  router.push(`${pathname}?${params.toString()}`, { scroll: false });
              }
          }
      }, 500);
      return () => clearTimeout(timer);
  }, [searchQuery]); // 👈 Notice: Yeh sirf searchQuery par trigger hoga

  // 🚀 THE VERCEL BUILD FIX: Safe URL Generators
  const getCategoryUrl = (catName: string) => {
      const safeCat = catName || 'all';
      const safeLoc = filterCountry || 'all';

      const formattedCat = safeCat === 'All' ? 'all' : String(safeCat).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const formattedLoc = safeLoc === 'all' ? 'all' : String(safeLoc).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

      const params = new URLSearchParams(searchParams?.toString() || '');
      params.delete('category');
      params.delete('location');
      params.delete('tag'); 

      const queryString = params.toString() ? `?${params.toString()}` : '';
      if (formattedLoc === 'all' && formattedCat === 'all') return `/${queryString}`;
      return `/remote-jobs/${formattedLoc}/${formattedCat}${queryString}`;
  };

  const getLocationUrl = (locName: string) => {
      const safeCat = activeCategory || 'all';
      const safeLoc = locName || 'all';

      const formattedCat = safeCat === 'All' ? 'all' : String(safeCat).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const formattedLoc = safeLoc === 'all' ? 'all' : String(safeLoc).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

      const params = new URLSearchParams(searchParams?.toString() || '');
      params.delete('category');
      params.delete('location');
      params.delete('tag'); 

      const queryString = params.toString() ? `?${params.toString()}` : '';
      if (formattedLoc === 'all' && formattedCat === 'all') return `/${queryString}`;
      return `/remote-jobs/${formattedLoc}/${formattedCat}${queryString}`;
  };

  const getTagUrl = (tagName: string) => {
      const safeLoc = filterCountry || 'all';
      const safeCat = activeCategory || 'all';
      const safeTag = tagName || '';
      
      const params = new URLSearchParams(searchParams?.toString() || '');
      params.delete('category');
      params.delete('location');
      params.delete('tag');
      const queryString = params.toString() ? `?${params.toString()}` : '';

      const formattedLoc = safeLoc === 'all' ? 'all' : String(safeLoc).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      
      if (activeSubTag === safeTag) {
          const formattedCat = safeCat === 'All' ? 'all' : String(safeCat).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
          return `/remote-jobs/${formattedLoc}/${formattedCat}${queryString}`;
      } else {
          const formattedTag = String(safeTag).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
          return `/remote-jobs/${formattedLoc}/${formattedTag}${queryString}`;
      }
  };
// 🚀 THE URL MAGIC FUNCTION
  // 🚀 THE URL MAGIC FUNCTION
  const updateURLParams = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (value && value !== 'All') {
      params.set(key, value); 
    } else {
      params.delete(key); 
    }
    
    // 👇 YEH NAYI LINE ADD KAREIN: 
    // Jab bhi koi naya filter lage, page ko reset kar ke 0 par le aao
    params.delete('page'); 
    
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };
 const handleManualSearch = (e: React.FormEvent) => {
      e.preventDefault();
      if (searchType === 'talent') {
          router.push(`/talent?search=${encodeURIComponent(searchQuery)}`);
      } else {
          updateURLParams('q', searchQuery.trim()); 
          fetchJobs(0, true);

          // 👇 YEH LINE ADD KI HAI (Search Tracking)
          if (searchQuery.trim()) {
              trackActivity('search', { query: searchQuery.trim(), type: searchType });
          }

          if (jobsSectionRef.current) {
              setTimeout(() => {
                  jobsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 100);
          }
      }
  }
// 👇 Ye naya function add karo
  const handleAISearch = () => {
    // Agar user ne kuch likha hai, to wo query saath le jao
    if (searchQuery.trim()) {
        router.push(`/hyrizon?q=${encodeURIComponent(searchQuery)}`);
    } else {
        router.push('/hyrizon'); // Khali page kholo
    }
  };
  // 🧠 BEHAVIORAL TRACKING: Fire & Forget
  const trackActivity = async (eventType: string, metadata: any) => {
      // 🛑 STRICT RULE: Sirf logged-in users track honge! Egress bachao.
      if (!currentUser) return; 

      try {
          // Await lagane ki zaroorat nahi hai yahan taake UI bilkul block na ho
          supabase.from('user_activity_logs').insert([{
              user_id: currentUser.id,
              event_type: eventType,
              metadata: metadata
          }]).then(({ error }) => {
              if (error) console.error("Tracking Error:", error);
          });
      } catch (err) {
          // Silently fail taake user experience kharab na ho
      }
  };
  async function fetchSavedJobs() {
      if (!currentUser) return;
      const { data } = await supabase.from('saved_jobs').select('job_id').eq('user_id', currentUser.id);
      if (data) setSavedJobIds(data.map(item => item.job_id));
  }

  async function toggleSave(jobId: number) {
      if (!currentUser) {
          return;
      }
      const isAlreadySaved = savedJobIds.includes(jobId);
      if (isAlreadySaved) {
          setSavedJobIds(prev => prev.filter(id => id !== jobId));
          await supabase.from('saved_jobs').delete().match({ user_id: currentUser.id, job_id: jobId });
      } else {
          setSavedJobIds(prev => [...prev, jobId]);
          await supabase.from('saved_jobs').insert({ user_id: currentUser.id, job_id: jobId });
      }
  }
 async function fetchJobs(pageNumber = 0, reset = false, isExact = false) {
    if (reset) { setLoading(true); setHasMore(true); } else { setLoadingMore(true); }
    
    const filters: string[] = ['approved:=true', 'active:=true'];
console.log("🔍 FETCHING FROM:", "TYPESENSE", { filters, searchQuery });
    if (filterJobType) filters.push(`job_type:=${filterJobType}`);
    if (filterExperience) filters.push(`experience_level:=${filterExperience}`);

    if (filterDate) {
        const now = new Date();
        if (filterDate === '24h') now.setDate(now.getDate() - 1);
        if (filterDate === '7d') now.setDate(now.getDate() - 7);
        if (filterDate === '30d') now.setDate(now.getDate() - 30);
        filters.push(`date_posted_ts:>=${now.getTime()}`);
    }

    if (filterCountry) {
        filters.push(filterCountry === 'Worldwide'
            ? 'country_codes:=WORLDWIDE'
            : `country_codes:=${(countryMap[filterCountry.toUpperCase()]?.code) || filterCountry}`);
    }

    if (activeCategory !== 'All') filters.push(`category:=${activeCategory}`);
    if (activeSubTag) filters.push(`tags:=${activeSubTag}`);

    if (sortOrder === 'trending') {
        const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        filters.push(`date_posted_ts:>=${thirtyDaysAgo.getTime()}`);
    }

    try {
        const results: any = await typesenseSearchClient.collections('jobs').documents().search({
            q: searchQuery.trim() || '*',
            query_by: 'title,category,tags,source',
            filter_by: filters.join(' && '),
            sort_by: sortOrder === 'trending'
                ? 'application_count:desc,date_posted_ts:desc'
                : 'featured_until:desc,date_posted_ts:desc',
            per_page: JOBS_PER_PAGE,
            include_fields: JOB_FIELDS,
            page: pageNumber + 1, // Typesense 1-indexed hota hai
            num_typos: (forceExact || isExact) ? 0 : 2,
        });

        const data = results.hits?.map((h: any) => h.document) || [];
        const count = results.found || 0;

        if (reset) setTotalCount(count);

        if (data.length === 0 && searchQuery && reset) {
            setIsFallback(true);
            const fb: any = await typesenseSearchClient.collections('jobs').documents().search({
                q: '*', query_by: 'title', filter_by: 'approved:=true && active:=true',
                sort_by: 'date_posted_ts:desc', per_page: JOBS_PER_PAGE, page: 1, include_fields: JOB_FIELDS,
            });
            setJobs(fb.hits?.map((h: any) => h.document) || []);
        } else {
            if (reset) setIsFallback(false);
            if (reset) {
                setJobs(data);
                if (searchQuery && data.length > 0) {
                    const topJob = data[0]; const sq = searchQuery.toLowerCase();
                    const isExactMatch = topJob.title?.toLowerCase().includes(sq) || topJob.category?.toLowerCase().includes(sq) || (topJob.tags || []).some((t: string) => t?.toLowerCase().includes(sq));
                    setSuggestedTerm(!isExactMatch ? (topJob.tags?.[0] || topJob.category) : '');
                } else setSuggestedTerm('');
            } else {
                setJobs(prev => {
                    const existingIds = new Set(prev.map(j => j.id));
                    return [...prev, ...data.filter((j: any) => !existingIds.has(j.id))];
                });
            }
            if (data.length < JOBS_PER_PAGE) setHasMore(false);
        }
    } catch (err) {
        console.error("Typesense fetch error:", err);
    }

    setLoading(false);
    setLoadingMore(false);
}

const handleScrollToTop = () => {
      // Fauran page ko wapis "Jobs" list ke shuru mein scroll kar do
      const jobsSection = document.getElementById("jobs");
      if (jobsSection) {
          const y = jobsSection.getBoundingClientRect().top + window.scrollY - 100;
          window.scrollTo({ top: y, behavior: 'smooth' });
      }
  };
// --- 📊 ONBOARDING PROGRESS LOGIC ---
const calculateProgress = () => {
    if (!userProfile) return 1; // Default 1 (Signup done)
    
    const steps = [
        userProfile.experience_level,       // Step 2 part
        userProfile.resume_url,             // Step 3 part
        userProfile.bio,                    // Step 2 part
        userProfile.projects?.length > 0,   // Step 3 part
        userProfile.experience?.length > 0, // Step 4 part
        userProfile.education?.length > 0   // Step 4 part
    ];
    
    // Jitne fields null nahi hain unhe count karo + 1 (for basic signup)
    const completed = steps.filter(Boolean).length + 1;
    return completed > 4 ? 4 : completed;
};

const completedSteps = calculateProgress();
const totalSteps = 4;
const progressPercentage = (completedSteps / totalSteps) * 100;
  
 // --- MASTER TITLE ENGINE (plain text, same H1 wording) ---
  const hasCategory = activeCategory && activeCategory !== 'All';
  const hasTag = !!activeSubTag;
  const hasLocation = !!filterCountry;
  const hasSearch = searchQuery && searchQuery.trim().length > 0;
  const hasFilters = hasCategory || hasTag || hasLocation || hasSearch;

  const DynamicTitle = () => {
      const keyword = searchQuery.trim() || activeSubTag || (hasCategory ? activeCategory : null);
      return (
          <>
              Remote
              {keyword && <> {keyword.replace(/\b\w/g, (char) => char.toUpperCase())}</>}
              {' '}Jobs
              {hasLocation && (
                  <>
                      {filterCountry !== 'Worldwide' && <> in</>}
                      {' '}{filterCountry}
                  </>
              )}
          </>
      );
  };

  const loggedOutTitle = hasFilters ? <DynamicTitle /> : (
      <>Find High-Paying Remote Work</>
  );

  const loggedInTitle = hasFilters ? <DynamicTitle /> : (
      <>Welcome back, {userProfile?.full_name?.split(' ')[0] || 'Creator'}! 👋</>
  );
  // --- END: MASTER TITLE ENGINE ---

  // --- MASTER DESCRIPTION ENGINE (plain text, same wording) ---
  const roleText = activeSubTag || (activeCategory !== 'All' ? activeCategory : 'Remote');
  const locPhrase = filterCountry ? `in ${filterCountry}` : 'worldwide';

  const loggedOutDescription = hasFilters ? (
       <>Browse the best verified <strong>{roleText}</strong> opportunities hiring <strong>{locPhrase}</strong>.</>
  ) : (
      <><strong>HireSkys</strong> is the elite job radar for <strong>Developers, Designers, &amp; Marketers</strong>.</>
  );

  const userHasSkills = userProfile?.skills?.length > 0;
  const topSkill = userHasSkills ? userProfile.skills[0] : 'Remote';

  const loggedInDescription = hasFilters ? (
      <>Browse verified <strong>{roleText}</strong> opportunities hiring <strong>{locPhrase}</strong>.</>
  ) : (
      <>Showing latest job opportunities related to your top skill <strong>{topSkill}</strong>.</>
  );

return (
    <div className="bg-white text-black">
      <Navbar />
      <div className="hs-wrap">
        {currentUser ? (
          <header className="pt-6 pb-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <img
                  src={userProfile?.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(userProfile?.full_name || currentUser?.id || 'HireSkys')}&backgroundColor=e2e8f0`}
                  alt={userProfile?.full_name ? `${userProfile.full_name}'s profile` : 'Default Avatar'}
                  className="w-16 h-16 object-cover flex-shrink-0"
                />
                <div className="min-w-0">
                  <div className="hs-meta text-xs font-bold uppercase">User Dashboard</div>
                  <h1 className="hs-h1 capitalize">{loggedInTitle}</h1>
                  <p className="mt-1">{loggedInDescription}</p>
                </div>
              </div>
              <div className="flex gap-6 text-center">
                <Link href="/profile?tab=saved" className="hs-link">
                  <span className="block text-2xl font-bold text-black">{savedJobIds.length}</span>
                  <span className="text-xs font-bold uppercase">Saved</span>
                </Link>
                <Link href="/profile?tab=details" className="hs-link">
                  <span className="block text-2xl font-bold text-black">{userProfile?.skills?.length || 0}</span>
                  <span className="text-xs font-bold uppercase">Skills</span>
                </Link>
              </div>
            </div>
          </header>
        ) : (
          <header className="pt-8 pb-2 text-center">
            <div className="text-4xl font-bold" aria-hidden="true">
              <span style={{ color: '#0000cc' }}>Hire</span><span style={{ color: '#008000' }}>Skys</span>
            </div>
            <h1 className="hs-h1 mt-4">{loggedOutTitle}</h1>
            <p className="mt-2">{loggedOutDescription}</p>
            <p className="hs-meta mt-2 text-sm">100% Manually Verified Remote Jobs · Trusted by 5,000+ remote workers</p>
          </header>
        )}

        {/* Search block */}
        <div className="mt-4">
          <div className="text-sm mb-1">
            Search for:{' '}
            <button type="button" onClick={() => setSearchType('jobs')} className={searchType === 'jobs' ? 'font-bold underline' : 'hs-link'}>Jobs</button>{' '}
            <button type="button" onClick={() => setSearchType('talent')} className={searchType === 'talent' ? 'font-bold underline' : 'hs-link'}>Talent</button>
            {currentUser && (
              <>
                {' · '}
                <button type="button" onClick={handleAISearch} className="hs-link">AI Search</button>
              </>
            )}
          </div>
          <form onSubmit={handleManualSearch} className="flex flex-col sm:flex-row gap-2 items-start">
            <div className="flex-1 w-full">
              <input
                type="text"
                className="hs-input"
                placeholder={searchType === 'jobs' ? 'Search roles (e.g. React Developer)...' : 'Search talent...'}
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setForceExact(false); }}
              />
              <div className="hs-meta text-xs mt-1">Keywords or title</div>
            </div>
            <div className="flex-1 w-full">
              <input
                type="text"
                className="hs-input"
                placeholder="Country"
                list="hs-country-list"
                value={locText}
                onChange={(e) => setLocText(e.target.value)}
                onBlur={() => commitLocation(locText)}
              />
              <datalist id="hs-country-list">
                <option value="Worldwide" />
                {COUNTRIES.map((c) => <option key={c.name} value={c.name} />)}
              </datalist>
              <div className="hs-meta text-xs mt-1">Country (remote jobs)</div>
            </div>
            <button type="submit" className="hs-btn-green">Search</button>
          </form>
          {!currentUser && (
            <div className="text-center mt-4">
              <p>Looking to hire remote talent?</p>
              <Link href="/post-job" className="hs-btn-orange mt-2">Post a Job</Link>
              {totalCount > 0 && (
                <p className="hs-meta text-sm mt-3">{totalCount.toLocaleString()} remote jobs</p>
              )}
            </div>
          )}
          <div className="mt-2">
            <button type="button" onClick={() => window.dispatchEvent(new Event('open-feedback'))} className="hs-link text-sm">Feedback</button>
          </div>
        </div>

        {/* Category links (plain text) */}
        <div className="mt-5">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Link
              href={getCategoryUrl('All')}
              scroll={false}
              onClick={() => { setActiveCategory('All'); setActiveSubTag(''); }}
              className={activeCategory === 'All' ? 'font-bold text-black' : 'hs-link'}
            >
              All
            </Link>
            {visibleCategories.map(([name]) => (
              <Link
                key={name}
                href={getCategoryUrl(name)}
                scroll={false}
                onClick={() => {
                  setActiveCategory(name);
                  setActiveSubTag('');
                  trackActivity('filter', { filter_type: 'category', filter_value: name });
                }}
                className={activeCategory === name ? 'font-bold text-black' : 'hs-link'}
              >
                {name}
              </Link>
            ))}
          </div>
          {categoryEntries.length > 5 && (
            <button type="button" onClick={() => setShowAll(!showAll)} className="hs-link text-sm mt-1">
              {showAll ? 'Show Less' : 'View All Categories'}
            </button>
          )}
          {activeCategory !== 'All' && CATEGORIES.hasOwnProperty(activeCategory) && (
            <div ref={subTagsRef} className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-sm">
              {(((CATEGORIES as any)[activeCategory]?.sub) || []).map((tag: any) => (
                <Link
                  key={tag}
                  href={getTagUrl(tag)}
                  scroll={false}
                  onClick={() => {
                    const newTag = activeSubTag === tag ? '' : tag;
                    setActiveSubTag(newTag);
                    trackActivity('filter', { filter_type: 'tag', filter_value: newTag || 'cleared' });
                  }}
                  className={activeSubTag === tag ? 'font-bold text-black' : 'hs-link'}
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Onboarding progress (plain) */}
        {currentUser && (!userProfile?.is_onboarded || completedSteps < totalSteps) && (
          <div className="mt-6">
            <hr className="hs-rule" />
            <h3 className="font-bold mt-3">
              {completedSteps === 1 ? 'Start your professional journey!' : 'Almost there, ' + (userProfile?.full_name?.split(' ')[0] || 'User') + '!'}
            </h3>
            <p>
              Profile setup: {completedSteps}/{totalSteps} steps. Complete your profile to <strong>boost your visibility by 5x</strong> and get matched with top remote jobs.
            </p>
            <Link href="/onboarding" className="hs-btn-green mt-2">
              {completedSteps === 1 ? 'Setup Profile' : 'Continue Setup'}
            </Link>
          </div>
        )}

        {/* H-1B Sponsor Database promo */}
        <p className="mt-6 text-center">
          Need <strong>H-1B sponsorship</strong>? Explore the{' '}
          <strong>top 1,000 H-1B sponsors</strong> with real salary data on{' '}
          <a href="https://visatalentusa.com" target="_blank" rel="noopener noreferrer" className="hs-link font-bold">
            VisaTalentUSA →
          </a>
        </p>

        <main id="jobs" ref={jobsSectionRef} className="pt-6 pb-8 scroll-mt-24">
          {isFallback && (
            <div className="mb-4">
              <h3 className="font-bold">No exact matches found</h3>
              <p>
                We couldn&apos;t find verified jobs for <strong>&quot;{searchQuery}&quot;</strong>.{' '}
                Showing you the latest opportunities instead.
              </p>
            </div>
          )}

          {suggestedTerm && searchQuery && !loading && jobs.length > 0 && (
            <div className="mb-4">
              <p>
                Showing results for <strong><em>{suggestedTerm}</em></strong>
              </p>
              <p className="text-sm">
                Search instead for{' '}
                <button
                  type="button"
                  onClick={() => { setForceExact(true); fetchJobs(0, true, true); }}
                  className="hs-link"
                >
                  {searchQuery}
                </button>
              </p>
            </div>
          )}

          <PixFutureLeaderboard />

          {/* Filters + sort + count toolbar */}
          <div className="hs-toolbar mt-4 mb-6 flex flex-wrap items-end gap-x-4 gap-y-2">
            <label className="text-sm">
              Job type{' '}
              <select
                className="hs-input"
                style={{ width: 'auto', height: '32px' }}
                value={filterJobType}
                onChange={(e) => { setFilterJobType(e.target.value); updateURLParams('type', e.target.value); }}
              >
                <option value="">All</option>
                {['Full-time', 'Contract', 'Internship', 'Freelance', 'Part-time'].map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Date posted{' '}
              <select
                className="hs-input"
                style={{ width: 'auto', height: '32px' }}
                value={filterDate}
                onChange={(e) => { setFilterDate(e.target.value); updateURLParams('date', e.target.value); }}
              >
                <option value="">Any time</option>
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last Month</option>
              </select>
            </label>
            <label className="text-sm">
              Location{' '}
              <select
                className="hs-input"
                style={{ width: 'auto', height: '32px' }}
                value={filterCountry}
                onChange={(e) => {
                  const name = e.target.value;
                  setFilterCountry(name);
                  if (name) trackActivity('filter', { filter_type: 'location', filter_value: name });
                  router.push(getLocationUrl(name), { scroll: false });
                }}
              >
                <option value="">All countries</option>
                <option value="Worldwide">Worldwide</option>
                {filterCountry && filterCountry !== 'Worldwide' && !COUNTRIES.some((c) => c.name === filterCountry) && (
                  <option value={filterCountry}>{filterCountry}</option>
                )}
                {COUNTRIES.map((country) => (
                  <option key={country.name} value={country.name}>{country.name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Experience{' '}
              <select
                className="hs-input"
                style={{ width: 'auto', height: '32px' }}
                value={filterExperience}
                onChange={(e) => { setFilterExperience(e.target.value); updateURLParams('experience', e.target.value); }}
              >
                <option value="">All</option>
                {['Entry-Level', 'Mid-Level', 'Senior-Level', 'Lead/Manager'].map((exp) => (
                  <option key={exp} value={exp}>{exp}</option>
                ))}
              </select>
            </label>
            {activeCategory === 'All' && !searchQuery ? (
              <label className="text-sm">
                Sort{' '}
                <select
                  className="hs-input"
                  style={{ width: 'auto', height: '32px' }}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as 'new' | 'trending')}
                >
                  <option value="new">Latest Opportunities</option>
                  <option value="trending">Trending Jobs</option>
                </select>
              </label>
            ) : (
              <h2 className="font-bold text-sm">Search Results</h2>
            )}
            <span className="ml-auto text-sm">
              {jobs.length > 0
                ? `Jobs ${page * JOBS_PER_PAGE + 1} - ${page * JOBS_PER_PAGE + jobs.length} of ${(totalCount > 0 ? totalCount : jobs.length).toLocaleString()}`
                : `${(totalCount > 0 ? totalCount : jobs.length).toLocaleString()} Active`}
            </span>
          </div>

          {/* Lensa Connect backfill — Sponsored jobs ABOVE the organic list */}
          {!loading && jobs.length > 0 && <LensaSponsoredJobs jobs={lensaJobs} />}

          <div>
            {loading ? (
              <p className="hs-meta">Loading jobs…</p>
            ) : jobs.length === 0 ? (
              <>
                <div className="py-10">
                  <h3 className="font-bold">No jobs found</h3>
                  <p>Try adjusting your search filters.</p>
                </div>
                <LensaSponsoredJobs jobs={lensaJobs} />
              </>
            ) : (
              jobs.map((job, index) => {
                const smartLoc = getSmartLocationUI(job.location || '');
                const jobDate = new Date(job.date_posted);
                const now = new Date();
                const diffHrs = Math.floor((now.getTime() - jobDate.getTime()) / (1000 * 60 * 60));
                const diffDays = Math.floor(diffHrs / 24);
                const isJustNow = diffHrs <= 4;
                const isSaved = savedJobIds.includes(job.id);
                const isSeen = seenJobs.includes(job.id);
                const isApplied = appliedJobs.includes(job.id);
                const isFeatured = job.featured_until ? new Date(job.featured_until) > new Date() : false;
                const companyName = job.source || job.company || '';
                const locationText = smartLoc.matched.map((l: any) => l.name).join(', ') + (smartLoc.hasMore && smartLoc.totalCount > smartLoc.matched.length ? ` +${smartLoc.totalCount - smartLoc.matched.length} more` : '');
                const tagText = job.tags && job.tags.length > 0
                  ? (job.platform === 'JobAdder' ? (job.tags.length > 1 ? job.tags[1] : job.tags[0]) : job.tags[0])
                  : '';
                const snippet = [job.category, job.job_type, tagText].filter(Boolean).join(' · ');
                const dateText = diffHrs < 1 ? 'Just now' : diffHrs < 24 ? `${diffHrs}h ago` : `${diffDays}d ago`;
                const jobHref = `/jobs/${createSlug(job.title, job.id)}`;
                const markSeen = () => {
                  if (!isSeen) {
                    const newSeen = [...seenJobs, job.id];
                    setSeenJobs(newSeen);
                    localStorage.setItem('seenJobs', JSON.stringify(newSeen));
                  }
                };

                let currentSponsoredJob = null;
                if (index === 0) currentSponsoredJob = sponsoredJobs[0];
                if (index === 4) currentSponsoredJob = sponsoredJobs[1];
                if (index === 9) currentSponsoredJob = sponsoredJobs[2];

                return (
                  <React.Fragment key={`wrap-${job.id}`}>
                    {currentSponsoredJob && (
                      <div className="mb-7">
                        <h3>
                          <a href={currentSponsoredJob.url} target="_blank" rel="sponsored nofollow" className="hs-job-title">
                            {currentSponsoredJob.title}
                          </a>
                        </h3>
                        <div className="text-sm">
                          <span className="hs-company">{currentSponsoredJob.company ? currentSponsoredJob.company : 'Premium Partner'}</span>
                          {' – '}
                          <span className="hs-location">{currentSponsoredJob.location || 'Remote'}</span>
                          {' '}
                          <span className="hs-meta">Promoted</span>
                        </div>
                        {currentSponsoredJob.salary &&
                          currentSponsoredJob.salary !== '0.000000 - 0.000000' &&
                          currentSponsoredJob.salary !== '0.000000' && (
                            <div className="hs-salary text-sm">
                              {currentSponsoredJob.salary.replace(/\.000000/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            </div>
                          )}
                        <div className="text-sm">
                          Priority Listing{' · '}
                          <a href={currentSponsoredJob.url} target="_blank" rel="sponsored nofollow" className="hs-link">Apply Now</a>
                        </div>
                      </div>
                    )}

                    <div id={`job-card-${index}`} className="mb-7">
                      <h3>
                        <Link href={jobHref} onClick={markSeen} className="hs-job-title">
                          {job.title}
                        </Link>
                      </h3>
                      <div className="text-sm">
                        <span className="hs-company">{companyName}</span>
                        {' – '}
                        <span className="hs-location">{locationText}</span>
                        {isFeatured && <span className="hs-meta"> · Featured</span>}
                        {isJustNow && !isFeatured && <span className="hs-meta"> · NEW</span>}
                        {isApplied ? (
                          <span className="hs-meta"> · Applied</span>
                        ) : isSeen ? (
                          <span className="hs-meta"> · Seen</span>
                        ) : null}
                      </div>
                      {job.salary_range && job.salary_range !== 'Not Disclosed' && job.salary_range !== 'N/A' && job.salary_range.trim() !== '' && (
                        <div className="hs-salary text-sm">{job.salary_range.replace(/\.000000/g, '')}</div>
                      )}
                      <p>
                        {snippet}
                        <span className="hs-meta"> - {dateText}</span>
                      </p>
                      <div className="text-sm">
                        <button
                          type="button"
                          onClick={(e) => { e.preventDefault(); toggleSave(job.id); }}
                          className="hs-link"
                        >
                          {isSaved ? 'Saved' : 'Save'}
                        </button>
                        {' · '}
                        <Link href={jobHref} onClick={markSeen} className="hs-link">
                          View Details
                        </Link>
                      </div>
                    </div>

                    {/* PixFuture in-feed display ad (300x250) — after 4th, 10th, 16th job */}
                    {[3, 9, 15].includes(index) && (
                      <div className="mb-7 text-center">
                        <div className="hs-meta text-xs uppercase">Sponsored</div>
                        <PixFutureAd size="300x250" slot={index === 3 ? 'ADSLOT1' : index === 9 ? 'ADSLOT2' : 'ADSLOT3'} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })
            )}

            {/* SEO friendly pagination links (plain text) */}
            {!loading && jobs.length > 0 && (
              <div className="pt-4 pb-4 text-center">
                {page > 0 ? (
                  <Link
                    href={`${pathname}?${new URLSearchParams({ ...Object.fromEntries(searchParams.entries()), page: (page - 1).toString() }).toString()}`}
                    scroll={false}
                    onClick={() => { handleScrollToTop(); }}
                    className="hs-link"
                  >
                    Previous
                  </Link>
                ) : (
                  <span className="hs-meta">Previous</span>
                )}
                <span className="mx-4">
                  Page {page + 1} of {Math.ceil(totalCount / JOBS_PER_PAGE) > 0 ? Math.ceil(totalCount / JOBS_PER_PAGE) : '...'}
                </span>
                {hasMore ? (
                  <Link
                    href={`${pathname}?${new URLSearchParams({ ...Object.fromEntries(searchParams.entries()), page: (page + 1).toString() }).toString()}`}
                    scroll={false}
                    onClick={() => { handleScrollToTop(); }}
                    className="hs-link"
                  >
                    Next
                  </Link>
                ) : (
                  <span className="hs-meta">Next</span>
                )}
              </div>
            )}

            <CategorySection />
          </div>
        </main>
      </div>
    </div>
  );
}
