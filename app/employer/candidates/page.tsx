"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import { getActiveWorkspaceId } from '@/lib/workspace';
import { fetchStagesByJob, sortedStages, kindOfStatus, stageByKind, STAGE_COLORS, KIND_COLUMNS, PipelineStage, StageKind } from '@/lib/pipeline';
import { 
  Users, Search, Clock, Globe,Lock, FileText, 
  Mail, Loader2, ChevronDown,CheckCircle, Bookmark,Star,LayoutGrid, List, CheckSquare,AlertCircle,Calendar, ChevronRight, X, Link as LinkIcon, Save,Phone, Linkedin, HelpCircle, Download, History, GitCommit // 👈 Download, History, GitCommit add kiya
} from 'lucide-react';



export default function CandidatesBoard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [candidates, setCandidates] = useState<any[]>([]);
  const [selectedJob, setSelectedJob] = useState("All");
  const [stagesByJob, setStagesByJob] = useState<Record<number, PipelineStage[]>>({});
  const [jobIdByTitle, setJobIdByTitle] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  // 🟢 VIP JADOO: Enterprise Features States
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban'); // Toggle ke liye
  const [selectedIds, setSelectedIds] = useState<string[]>([]); // Bulk actions ke liye
  const [visibleCount, setVisibleCount] = useState(30); // 👈 Load More (Pagination) ke liye taake browser hang na ho
  // 🟢 NAYA JADOO: Selected Candidate for Modal
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
  // 🟢 NAYA JADOO: Manual Interview Date Picker State
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [savingDate, setSavingDate] = useState(false);
  // 👇 YAHAN YE NAYI STATE ADD KARO 👇
  const [showResume, setShowResume] = useState(false);
  // 🟢 VIP JADOO: Private Notes State
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);
// 🟢 Custom Notification State
const [overallRating, setOverallRating] = useState(0);
  const [techRating, setTechRating] = useState(0);
  const [commRating, setCommRating] = useState(0);
  const [savingScorecard, setSavingScorecard] = useState(false);
// 🟢 VIP JADOO: Master Filter Dropdown State
  // 🟢 VIP JADOO: Master Filter Dropdown State (Pooled add kiya)
  const [candidateFilter, setCandidateFilter] = useState<'all' | 'rated' | 'scheduled' | 'unrated' | 'pooled'>('all');
  // Modal khulte hi purani ratings load karne ke liye useEffect ko update karo:
  useEffect(() => {
    if (selectedCandidate) {
      setNoteText(selectedCandidate.employer_notes || "");
      setOverallRating(selectedCandidate.overall_rating || 0);
      setTechRating(selectedCandidate.technical_rating || 0);
      setCommRating(selectedCandidate.communication_rating || 0);
    }
  }, [selectedCandidate]);
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' | 'warning' } | null>(null);

  // Helper function to show notifications that auto-hide after 4 seconds
  const showNotification = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };
  // Jab candidate Modal open ho, uske purane notes load karlo
  useEffect(() => {
    if (selectedCandidate) {
      setNoteText(selectedCandidate.employer_notes || "");
    }
  }, [selectedCandidate]);

  useEffect(() => {
    fetchApplications();
  }, []);

  // 🟢 NAYA STATE: Company Plan check karne ke liye
  const [company, setCompany] = useState<any>(null);

  async function fetchApplications() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // 🟢 NAYA VIP LOGIC: Workspace ID nikalo (Owner aur Team Member dono ke liye)
        const { workspaceId } = await getActiveWorkspaceId(session.user.id);

        const { data: compData } = await supabase
          .from('companies')
          .select('name, plan_tier')
          .eq('employer_id', workspaceId) // 👈 Yahan workspaceId lagaya
          .single();
        setCompany(compData);

        const { data, error } = await supabase
          .from('applications')
          .select(`
            *,
            profiles!candidate_id ( full_name, avatar_url, country ),
            jobs!inner ( title, employer_id ) 
          `)
          .eq('jobs.employer_id', workspaceId) // 👈 Aur yahan bhi workspaceId lagaya!
          .order('applied_at', { ascending: false });

        if (error) throw error;
        setCandidates(data || []);

        // 🟢 Phase 1: har job ki custom pipeline stages + title->id map
        const appsData = data || [];
        const titleToId: Record<string, number> = {};
        appsData.forEach((c: any) => { if (c.jobs?.title && c.job_id) titleToId[c.jobs.title] = c.job_id; });
        setJobIdByTitle(titleToId);
        const stageJobIds = [...new Set(appsData.map((c: any) => c.job_id).filter(Boolean))] as number[];
        setStagesByJob(await fetchStagesByJob(supabase, stageJobIds));
      }
    } catch (error) {
      console.error("Error fetching candidates:", error);
    } finally {
      setLoading(false);
    }
  }
// 🟢 Phase 1: Custom pipeline helpers
  const stagesFor = (jobId: number) => sortedStages(stagesByJob[jobId]);
  const kindFor = (c: any): StageKind => kindOfStatus(stagesByJob[c.job_id], c.status);
  const stageNameForKind = (jobId: number, kind: StageKind) => stageByKind(stagesByJob[jobId], kind)?.name;

  type BoardColumn = { id: string; title: string; kind: StageKind; color: string; bg: string };
  const boardColumns: BoardColumn[] = selectedJob === "All"
    ? KIND_COLUMNS.map(kc => ({ id: `kind:${kc.kind}`, title: kc.title, kind: kc.kind, color: STAGE_COLORS[kc.color].border, bg: STAGE_COLORS[kc.color].bg }))
    : stagesFor(jobIdByTitle[selectedJob] ?? -1).map(s => ({ id: s.name, title: s.name, kind: s.kind, color: (STAGE_COLORS[s.color] || STAGE_COLORS.blue).border, bg: (STAGE_COLORS[s.color] || STAGE_COLORS.blue).bg }));

  const inColumn = (c: any, column: BoardColumn) =>
    selectedJob === "All" ? kindFor(c) === column.kind : c.status === column.id;
  const inSelectedJob = (c: any) => selectedJob === "All" || c.jobs?.title === selectedJob;
  const columnCount = (column: BoardColumn) => candidates.filter(c => inColumn(c, column) && inSelectedJob(c)).length;
  const dropTargetName = (candidate: any, column: BoardColumn) =>
    selectedJob === "All" ? (stageNameForKind(candidate.job_id, column.kind) || candidate.status) : column.id;

// 🟢 VIP JADOO: Smart Country Flag Generator
// 🟢 VIP JADOO: Get Country Code for Universal Image Flags
const getCountryCode = (countryName: string) => {
  if (!countryName) return null; 
  const name = countryName.toLowerCase().trim();
  const codes: Record<string, string> = {
  // Your original list and variations
  'usa': 'us', 'united states': 'us', 'america': 'us', 'united states of america': 'us', 'us': 'us',
  'pakistan': 'pk', 'pk': 'pk',
  'india': 'in', 'in': 'in',
  'uk': 'gb', 'united kingdom': 'gb', 'england': 'gb', 'great britain': 'gb', 'gb': 'gb',
  'canada': 'ca', 'ca': 'ca',
  'australia': 'au', 'au': 'au',
  'uae': 'ae', 'united arab emirates': 'ae', 'dubai': 'ae', 'ae': 'ae',
  'germany': 'de', 'de': 'de', 'deutschland': 'de',
  'saudi arabia': 'sa', 'sa': 'sa', 'ksa': 'sa',
  'bangladesh': 'bd', 'bd': 'bd',

  // Complete World List (Alphabetical)
  'afghanistan': 'af', 'af': 'af',
  'albania': 'al', 'al': 'al',
  'algeria': 'dz', 'dz': 'dz',
  'andorra': 'ad', 'ad': 'ad',
  'angola': 'ao', 'ao': 'ao',
  'antigua and barbuda': 'ag', 'ag': 'ag',
  'argentina': 'ar', 'ar': 'ar',
  'armenia': 'am', 'am': 'am',
  'austria': 'at', 'at': 'at',
  'azerbaijan': 'az', 'az': 'az',
  'bahamas': 'bs', 'bs': 'bs',
  'bahrain': 'bh', 'bh': 'bh',
  'barbados': 'bb', 'bb': 'bb',
  'belarus': 'by', 'by': 'by',
  'belgium': 'be', 'be': 'be',
  'belize': 'bz', 'bz': 'bz',
  'benin': 'bj', 'bj': 'bj',
  'bhutan': 'bt', 'bt': 'bt',
  'bolivia': 'bo', 'bo': 'bo',
  'bosnia and herzegovina': 'ba', 'bosnia': 'ba', 'ba': 'ba',
  'botswana': 'bw', 'bw': 'bw',
  'brazil': 'br', 'br': 'br',
  'brunei': 'bn', 'bn': 'bn',
  'bulgaria': 'bg', 'bg': 'bg',
  'burkina faso': 'bf', 'bf': 'bf',
  'burundi': 'bi', 'bi': 'bi',
  'cabo verde': 'cv', 'cape verde': 'cv', 'cv': 'cv',
  'cambodia': 'kh', 'kh': 'kh',
  'cameroon': 'cm', 'cm': 'cm',
  'central african republic': 'cf', 'car': 'cf', 'cf': 'cf',
  'chad': 'td', 'td': 'td',
  'chile': 'cl', 'cl': 'cl',
  'china': 'cn', 'prc': 'cn', 'cn': 'cn',
  'colombia': 'co', 'co': 'co',
  'comoros': 'km', 'km': 'km',
  'congo': 'cg', 'cg': 'cg',
  'democratic republic of the congo': 'cd', 'drc': 'cd', 'cd': 'cd',
  'costa rica': 'cr', 'cr': 'cr',
  'croatia': 'hr', 'hr': 'hr',
  'cuba': 'cu', 'cu': 'cu',
  'cyprus': 'cy', 'cy': 'cy',
  'czechia': 'cz', 'czech republic': 'cz', 'cz': 'cz',
  'denmark': 'dk', 'dk': 'dk',
  'djibouti': 'dj', 'dj': 'dj',
  'dominica': 'dm', 'dm': 'dm',
  'dominican republic': 'do', 'do': 'do',
  'ecuador': 'ec', 'ec': 'ec',
  'egypt': 'eg', 'eg': 'eg',
  'el salvador': 'sv', 'sv': 'sv',
  'equatorial guinea': 'gq', 'gq': 'gq',
  'eritrea': 'er', 'er': 'er',
  'estonia': 'ee', 'ee': 'ee',
  'eswatini': 'sz', 'swaziland': 'sz', 'sz': 'sz',
  'ethiopia': 'et', 'et': 'et',
  'fiji': 'fj', 'fj': 'fj',
  'finland': 'fi', 'fi': 'fi',
  'france': 'fr', 'fr': 'fr',
  'gabon': 'ga', 'ga': 'ga',
  'gambia': 'gm', 'gm': 'gm',
  'georgia': 'ge', 'ge': 'ge',
  'ghana': 'gh', 'gh': 'gh',
  'greece': 'gr', 'gr': 'gr',
  'grenada': 'gd', 'gd': 'gd',
  'guatemala': 'gt', 'gt': 'gt',
  'guinea': 'gn', 'gn': 'gn',
  'guinea-bissau': 'gw', 'gw': 'gw',
  'guyana': 'gy', 'gy': 'gy',
  'haiti': 'ht', 'ht': 'ht',
  'honduras': 'hn', 'hn': 'hn',
  'hungary': 'hu', 'hu': 'hu',
  'iceland': 'is', 'is': 'is',
  'indonesia': 'id', 'id': 'id',
  'iran': 'ir', 'ir': 'ir',
  'iraq': 'iq', 'iq': 'iq',
  'ireland': 'ie', 'ie': 'ie',
  'israel': 'il', 'il': 'il',
  'italy': 'it', 'it': 'it',
  'jamaica': 'jm', 'jm': 'jm',
  'japan': 'jp', 'jp': 'jp',
  'jordan': 'jo', 'jo': 'jo',
  'kazakhstan': 'kz', 'kz': 'kz',
  'kenya': 'ke', 'ke': 'ke',
  'kiribati': 'ki', 'ki': 'ki',
  'north korea': 'kp', 'korea, north': 'kp', 'kp': 'kp',
  'south korea': 'kr', 'korea, south': 'kr', 'kr': 'kr',
  'kuwait': 'kw', 'kw': 'kw',
  'kyrgyzstan': 'kg', 'kg': 'kg',
  'laos': 'la', 'la': 'la',
  'latvia': 'lv', 'lv': 'lv',
  'lebanon': 'lb', 'lb': 'lb',
  'lesotho': 'ls', 'ls': 'ls',
  'liberia': 'lr', 'lr': 'lr',
  'libya': 'ly', 'ly': 'ly',
  'liechtenstein': 'li', 'li': 'li',
  'lithuania': 'lt', 'lt': 'lt',
  'luxembourg': 'lu', 'lu': 'lu',
  'madagascar': 'mg', 'mg': 'mg',
  'malawi': 'mw', 'mw': 'mw',
  'malaysia': 'my', 'my': 'my',
  'maldives': 'mv', 'mv': 'mv',
  'mali': 'ml', 'ml': 'ml',
  'malta': 'mt', 'mt': 'mt',
  'marshall islands': 'mh', 'mh': 'mh',
  'mauritania': 'mr', 'mr': 'mr',
  'mauritius': 'mu', 'mu': 'mu',
  'mexico': 'mx', 'mx': 'mx',
  'micronesia': 'fm', 'fm': 'fm',
  'moldova': 'md', 'md': 'md',
  'monaco': 'mc', 'mc': 'mc',
  'mongolia': 'mn', 'mn': 'mn',
  'montenegro': 'me', 'me': 'me',
  'morocco': 'ma', 'ma': 'ma',
  'mozambique': 'mz', 'mz': 'mz',
  'myanmar': 'mm', 'burma': 'mm', 'mm': 'mm',
  'namibia': 'na', 'na': 'na',
  'nauru': 'nr', 'nr': 'nr',
  'nepal': 'np', 'np': 'np',
  'netherlands': 'nl', 'holland': 'nl', 'nl': 'nl',
  'new zealand': 'nz', 'nz': 'nz',
  'nicaragua': 'ni', 'ni': 'ni',
  'niger': 'ne', 'ne': 'ne',
  'nigeria': 'ng', 'ng': 'ng',
  'north macedonia': 'mk', 'macedonia': 'mk', 'mk': 'mk',
  'norway': 'no', 'no': 'no',
  'oman': 'om', 'om': 'om',
  'palau': 'pw', 'pw': 'pw',
  'palestine': 'ps', 'palestinian territory': 'ps', 'ps': 'ps',
  'panama': 'pa', 'pa': 'pa',
  'papua new guinea': 'pg', 'pg': 'pg',
  'paraguay': 'py', 'py': 'py',
  'peru': 'pe', 'pe': 'pe',
  'philippines': 'ph', 'ph': 'ph',
  'poland': 'pl', 'pl': 'pl',
  'portugal': 'pt', 'pt': 'pt',
  'qatar': 'qa', 'qa': 'qa',
  'romania': 'ro', 'ro': 'ro',
  'russia': 'ru', 'russian federation': 'ru', 'ru': 'ru',
  'rwanda': 'rw', 'rw': 'rw',
  'saint kitts and nevis': 'kn', 'kn': 'kn',
  'saint lucia': 'lc', 'lc': 'lc',
  'saint vincent and the grenadines': 'vc', 'vc': 'vc',
  'samoa': 'ws', 'ws': 'ws',
  'san marino': 'sm', 'sm': 'sm',
  'sao tome and principe': 'st', 'st': 'st',
  'senegal': 'sn', 'sn': 'sn',
  'serbia': 'rs', 'rs': 'rs',
  'seychelles': 'sc', 'sc': 'sc',
  'sierra leone': 'sl', 'sl': 'sl',
  'singapore': 'sg', 'sg': 'sg',
  'slovakia': 'sk', 'sk': 'sk',
  'slovenia': 'si', 'si': 'si',
  'solomon islands': 'sb', 'sb': 'sb',
  'somalia': 'so', 'so': 'so',
  'south africa': 'za', 'za': 'za',
  'south sudan': 'ss', 'ss': 'ss',
  'spain': 'es', 'es': 'es',
  'sri lanka': 'lk', 'lk': 'lk',
  'sudan': 'sd', 'sd': 'sd',
  'suriname': 'sr', 'sr': 'sr',
  'sweden': 'se', 'se': 'se',
  'switzerland': 'ch', 'ch': 'ch',
  'syria': 'sy', 'sy': 'sy',
  'taiwan': 'tw', 'tw': 'tw',
  'tajikistan': 'tj', 'tj': 'tj',
  'tanzania': 'tz', 'tz': 'tz',
  'thailand': 'th', 'th': 'th',
  'timor-leste': 'tl', 'east timor': 'tl', 'tl': 'tl',
  'togo': 'tg', 'tg': 'tg',
  'tonga': 'to', 'to': 'to',
  'trinidad and tobago': 'tt', 'tt': 'tt',
  'tunisia': 'tn', 'tn': 'tn',
  'turkey': 'tr', 'turkiye': 'tr', 'tr': 'tr',
  'turkmenistan': 'tm', 'tm': 'tm',
  'tuvalu': 'tv', 'tv': 'tv',
  'uganda': 'ug', 'ug': 'ug',
  'ukraine': 'ua', 'ua': 'ua',
  'uruguay': 'uy', 'uy': 'uy',
  'uzbekistan': 'uz', 'uz': 'uz',
  'vanuatu': 'vu', 'vu': 'vu',
  'vatican city': 'va', 'holy see': 'va', 'va': 'va',
  'venezuela': 've', 've': 've',
  'vietnam': 'vn', 'vn': 'vn',
  'yemen': 'ye', 'ye': 'ye',
  'zambia': 'zm', 'zm': 'zm',
  'zimbabwe': 'zw', 'zw': 'zw'
};
  
  for (const key in codes) {
    if (name.includes(key)) return codes[key];
  }
  return null; 
};
// 🟢 VIP JADOO: Smart Tier Hierarchy Logic (Case Insensitive)
  const currentPlan = (company?.plan_tier || 'Free Trial').toLowerCase();
  const hasScalePlan = ['scale', 'urgent', 'bulk 5', 'bulk 10'].some(tier => currentPlan.includes(tier));

// Trigger the Email API
  async function sendInterviewInvite(candidateData: any) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      // 🟢 Yahan bhi Workspace ID nikal lo
      const { workspaceId } = await getActiveWorkspaceId(session.user.id);

      const candidateName = candidateData.profiles?.full_name || candidateData.full_name || 'Candidate';
      const companyName = company?.name || 'Our Company'; 
      const jobTitle = candidateData.jobs?.title || 'the applied role';

      const response = await fetch('/api/email/interview-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify({
          candidateEmail: candidateData.email,
          candidateName: candidateName,
          companyName: companyName,
          jobTitle: jobTitle,
          employerId: workspaceId // 👈 Ab yahan workspaceId jayega
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        if (data.error === "NO_LINK_FOUND") {
           showNotification("Candidate moved to Interview, but no scheduling link was sent. Set up your link in Integrations.", "warning");
        } else {
           showNotification(data.error || "Failed to send interview email.", "error");
        }
      } else {
        showNotification(`Interview invitation successfully sent to ${candidateName}.`, "success");
      }
      
    } catch (error) {
      console.error("Email API trigger failed:", error);
      showNotification("An unexpected error occurred while sending the email.", "error");
    }
  }
  // Update Status in Database and Trigger Email if applicable
  async function updateStatus(applicationId: string, newStatus: string) {
    try {
      const targetCandidate = candidates.find(c => c.id === applicationId);

      // 1. Optimistic UI update (Screen par foran card move ho jayega)
      setCandidates(candidates.map(c => 
        c.id === applicationId ? { ...c, status: newStatus } : c
      ));

      // 2. 🟢 YAHAN NAYA LOGIC: Session aur Workspace ID nikalo
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;
      const { workspaceId } = await getActiveWorkspaceId(session.user.id);

      // 3. 🎯 NAYA JADOO: Client-side DB update ki jagah apni API call karo
      const res = await fetch('/api/applications/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify({
          applicationId: applicationId,
          newStatus: newStatus,
          employerId: workspaceId
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update status");
      }

      // 4. 🚀 Trigger the emails based on stage KIND (Phase 1 custom stages)
      const targetKind = targetCandidate ? kindOfStatus(stagesByJob[targetCandidate.job_id], newStatus) : null;
      if (targetKind === 'interview' && targetCandidate && targetCandidate.status !== newStatus) {
        await sendInterviewInvite(targetCandidate); // Interview wali mail yahan se jayegi
      } else if (targetKind === 'rejected') {
        // Rejection wali mail hamari backend API ne automatically bhej di hai!
        showNotification(`Candidate moved to ${newStatus}. Auto-email sent!`, "success");
      }

    } catch (error: any) {
      console.error("Update error:", error);
      showNotification(`Failed to update status: ${error.message}`, "error");
      fetchApplications(); // Revert UI if API fails
    }
  }
// 🟢 VIP JADOO: Bulk Status Update (Phase 1: kind-based —
// har candidate apni job ke usi-KIND wale stage me jata hai)
  async function handleBulkUpdateKind(kind: StageKind) {
    if (selectedIds.length === 0) return;

    const selected = candidates.filter(c => selectedIds.includes(c.id));
    const groups = new Map<string, string[]>();
    const targetById = new Map<string, string>();
    for (const c of selected) {
      const target = stageNameForKind(c.job_id, kind);
      if (!target || target === c.status) continue;
      targetById.set(c.id, target);
      if (!groups.has(target)) groups.set(target, []);
      groups.get(target)!.push(c.id);
    }

    if (groups.size === 0) {
      showNotification("Selected candidates are already in that stage", "warning");
      return;
    }

    try {
      // 1. Optimistic UI Update
      setCandidates(candidates.map(c =>
        targetById.has(c.id) ? { ...c, status: targetById.get(c.id)! } : c
      ));

      // 2. Database mein group-wise bulk update
      for (const [targetName, ids] of groups) {
        const { error } = await supabase
          .from('applications')
          .update({ status: targetName })
          .in('id', ids);
        if (error) throw error;
      }

      showNotification(`Successfully moved ${targetById.size} candidates`, "success");
      setSelectedIds([]); // Selection clear kardo

    } catch (error: any) {
      showNotification(`Bulk update failed: ${error.message}`, "error");
      fetchApplications(); // Revert UI
    }
  }
// 🟢 VIP JADOO: Add/Remove from Talent Pool
  async function toggleTalentPool(candidateId: string, currentStatus: boolean) {
    const newStatus = !currentStatus;
    
    // Optimistic UI update (Foran screen par change)
    setCandidates(candidates.map(c => 
      c.id === candidateId ? { ...c, is_pooled: newStatus } : c
    ));
    
    if (selectedCandidate && selectedCandidate.id === candidateId) {
      setSelectedCandidate({ ...selectedCandidate, is_pooled: newStatus });
    }

    try {
      const { error } = await supabase
        .from('applications')
        .update({ is_pooled: newStatus })
        .eq('id', candidateId);

      if (error) throw error;
      showNotification(newStatus ? "Added to Talent Pool 📥" : "Removed from Talent Pool", "success");
    } catch (error: any) {
      showNotification(`Failed to update Talent Pool: ${error.message}`, "error");
      fetchApplications(); // Revert UI on failure
    }
  }
  // Checkbox select/deselect toggle
  const toggleSelection = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };
  // Save Private Notes
  async function saveNote() {
    if (!selectedCandidate) return;
    setSavingNote(true);
    try {
      const { error } = await supabase
        .from('applications')
        .update({ employer_notes: noteText })
        .eq('id', selectedCandidate.id);

      if (error) throw error;
      
      setCandidates(candidates.map(c => 
        c.id === selectedCandidate.id ? { ...c, employer_notes: noteText } : c
      ));
      setSelectedCandidate({ ...selectedCandidate, employer_notes: noteText });
      
      showNotification("Private notes saved successfully.", "success");
      
    } catch (error: any) {
      showNotification(`Failed to save notes: ${error.message}`, "error");
    } finally {
      setSavingNote(false);
    }
  }
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-3">
        <Loader2 className="w-8 h-8 text-[#0000cc] animate-spin" />
        <p className="text-[#555555] font-medium animate-pulse">Loading Candidates Pipeline...</p>
      </div>
    );
  }
  // 🟢 VIP JADOO: Save Scorecard
  async function saveScorecardRatings() {
    if (!selectedCandidate) return;
    setSavingScorecard(true);
    try {
      const { error } = await supabase
        .from('applications')
        .update({ 
          overall_rating: overallRating,
          technical_rating: techRating,
          communication_rating: commRating
        })
        .eq('id', selectedCandidate.id);

      if (error) throw error;
      
      // Optimistic Update
      setCandidates(candidates.map(c => 
        c.id === selectedCandidate.id ? { 
          ...c, 
          overall_rating: overallRating, 
          technical_rating: techRating, 
          communication_rating: commRating 
        } : c
      ));
      setSelectedCandidate({ 
        ...selectedCandidate, 
        overall_rating: overallRating, 
        technical_rating: techRating, 
        communication_rating: commRating 
      });
      
      showNotification("Interview Scorecard saved!", "success");
    } catch (error: any) {
      showNotification(`Failed to save scorecard: ${error.message}`, "error");
    } finally {
      setSavingScorecard(false);
    }
  }

  // 🟢 Helper Component for Star Rating (UI ke liye)
  const StarRating = ({ label, value, onChange }: { label: string, value: number, onChange: (val: number) => void }) => (
    <div className="flex items-center justify-between p-3 bg-white rounded border border-[#dddddd]">
      <span className="text-xs font-bold text-[#333333]">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button 
            key={star} 
            onClick={() => onChange(star)}
            className={`p-1 focus:outline-none${value >= star ? 'text-amber-400' : 'text-black'}`}
          >
            <Star size={18} fill={value >= star ? 'currentColor' : 'none'} strokeWidth={value >= star ? 0 : 2} />
          </button>
        ))}
      </div>
    </div>
  );
// 🟢 VIP JADOO: Save Manual Interview Date
  async function saveInterviewDate() {
    if (!selectedCandidate || !selectedDate) return;
    setSavingDate(true);
    
    try {
      // 1. Supabase mein date update karo
      const { error } = await supabase
        .from('applications')
        .update({ interview_date: new Date(selectedDate).toISOString() })
        .eq('id', selectedCandidate.id);

      if (error) throw error;
      
      // 2. Optimistic UI update taake card par foran show ho jaye
      setCandidates(candidates.map(c => 
        c.id === selectedCandidate.id ? { ...c, interview_date: new Date(selectedDate).toISOString() } : c
      ));
      setSelectedCandidate({ ...selectedCandidate, interview_date: new Date(selectedDate).toISOString() });
      
      showNotification("Interview date saved successfully!", "success");
      setShowDatePicker(false);
      
    } catch (error: any) {
      showNotification(`Failed to save date: ${error.message}`, "error");
    } finally {


      setSavingDate(false);
    }
  }
      // 🟢 VIP JADOO: Export to CSV Logic
  const handleExportCSV = () => {
    // Sirf wahi candidates nikalenge jo screen par filter ho kar show ho rahe hain
    const filteredCandidates = candidates
      .filter(c => selectedJob === "All" || c.jobs?.title === selectedJob)
      .filter(c => {
        const name = c.profiles?.full_name || c.full_name || 'Unknown';
        return name.toLowerCase().includes(searchTerm.toLowerCase());
      })
      .filter(c => {
        if (candidateFilter === 'pooled') return c.is_pooled === true;
        if (candidateFilter === 'rated') return (c.overall_rating || 0) > 0;
        if (candidateFilter === 'scheduled') return !!c.interview_date;
        if (candidateFilter === 'unrated') return !(c.overall_rating && c.overall_rating > 0);
        return true;
      });

    if (filteredCandidates.length === 0) {
      showNotification("No candidates to export!", "warning");
      return;
    }

    // CSV Headers
    const headers = ["Name", "Email", "Phone", "Job Role", "Match Score", "Rating", "Status", "Country", "Applied Date"];
    
    // CSV Rows mapping
    const csvRows = filteredCandidates.map(c => {
      const name = c.profiles?.full_name || c.full_name || 'Anonymous';
      return [
        `"${name}"`,
        `"${c.email || ''}"`,
        `"${c.phone || ''}"`,
        `"${c.jobs?.title || ''}"`,
        `"${c.ai_match_score || 0}%"`,
        `"${c.overall_rating || 0}/5"`,
        `"${c.status || ''}"`,
        `"${c.country || c.profiles?.country || 'Remote'}"`,
        `"${new Date(c.applied_at).toLocaleDateString()}"`
      ].join(",");
    });

    // Create and Download Blob
    const csvContent = [headers.join(","), ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `HireSkys_Candidates_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification("Exported successfully to CSV! 📊", "success");
  };
  return (
    <div className="space-y-6 animate-in fade-in h-full flex flex-col relative">
      
      {/* 📌 Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="hs-h1">
            <Users className="text-[#0000cc]" size={28} />
            Candidates Pipeline
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          
          {/* 🟢 VIP JADOO: View Mode Toggle */}
          <div className="hidden md:flex items-center bg-white p-1 rounded border border-[#dddddd]">
            <button 
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded-lg flex items-center gap-2 text-sm font-bold${viewMode === 'kanban' ? 'bg-white text-[#0000cc]' : 'text-[#555555] hover:text-slate-700'}`}
            >
              <LayoutGrid size={16} /> Board
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg flex items-center gap-2 text-sm font-bold${viewMode === 'list' ? 'bg-white text-[#0000cc]' : 'text-[#555555] hover:text-slate-700'}`}
            >
              <List size={16} /> List
            </button>
          </div>

          <div className="relative hidden md:block">
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="border border-[#999999] rounded bg-white text-black py-2 px-3 pr-10 appearance-none font-bold text-[#333333] pl-4 cursor-pointer max-w-[200px] truncate"
            >
              <option value="All">All Jobs</option>
              {/* Yeh line automatically unique jobs nikalegi */}
              {Array.from(new Set(candidates.map(c => c.jobs?.title).filter(Boolean))).map(title => (
                <option key={title as string} value={title as string}>{title as string}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] pointer-events-none" />
          </div>
          <div className="relative hidden md:block">
            <select
              value={candidateFilter}
              onChange={(e) => setCandidateFilter(e.target.value as any)}
              className="border border-[#999999] rounded bg-white text-black py-2 px-3 pr-10 appearance-none font-bold text-[#333333] pl-4 cursor-pointer min-w-[180px]"
            >
              <option value="all">👥 All Candidates</option>
              <option value="rated">🌟 Rated Only</option>
              <option value="scheduled">📅 Interview Scheduled</option>
              <option value="pooled">📥 Talent Pool (Saved)</option>
              <option value="unrated">☆ Unrated Only</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] pointer-events-none" />
          </div>
          {/* Purana Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777777]" size={18} />
            <input 
              type="text" 
              placeholder="Search candidates..." 
              className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-10 pr-4 w-full md:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* 🟢 VIP JADOO: Export CSV Button */}
          <button 
            onClick={handleExportCSV}
            className="hidden md:flex items-center gap-2 bg-[#eef4fb] text-[#008000] hover:bg-emerald-100 hover:text-emerald-700 border border-emerald-200 px-4 py-2.5 rounded text-sm font-bold active:scale-95"
            title="Download Filtered Candidates"
          >
            <Download size={16} /> Export
          </button>
        </div>
      </div>
    {/* 🟢 VIP JADOO: BULK ACTION BAR (Sirf tab dikhegi jab koi select hoga) */}
      {selectedIds.length > 0 && (
        <div className="mb-4 bg-[#5cb85c] text-white p-4 rounded flex items-center justify-between animate-in slide-in-from-top-4 relative z-20">
          <div className="flex items-center gap-3 font-bold text-sm">
            <CheckSquare size={18} /> {selectedIds.length} Candidates Selected
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium opacity-80 mr-2 hidden sm:block">Move to:</span>
            
            {/* Status change karne wale buttons */}
            {KIND_COLUMNS.map(kc => (
              <button
                key={kc.kind}
                onClick={() => handleBulkUpdateKind(kc.kind)}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold"
              >
                {kc.title}
              </button>
            ))}
            
            {/* Clear selection button */}
            <button 
              onClick={() => setSelectedIds([])} 
              className="ml-2 p-1.5 opacity-60 hover:opacity-100 bg-black/10 hover:bg-black/20 rounded-lg"
              title="Clear Selection"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
      {/* 📌 Kanban Board Container */}
      {/* 📌 MAIN VIEWS (Board ya List) + Custom Thin Scrollbar */}
      <div className="flex-1 overflow-x-auto pb-6 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        {viewMode === 'kanban' ? (
          /* ================================== */
          /* 🟢 KANBAN BOARD VIEW               */
          /* ================================== */
          <div className="flex gap-6 min-w-max h-full items-start">
            {boardColumns.map((column) => (
              <div 
                key={column.id} 
                className="w-80 flex flex-col gap-4"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const draggedCandidateId = e.dataTransfer.getData("candidateId");
                  if (draggedCandidateId) {
                    const dragged = candidates.find(c => c.id === draggedCandidateId);
                    if (dragged) updateStatus(draggedCandidateId, dropTargetName(dragged, column));
                  }
                }}
              >
                {/* 🟢 VIP UI: Kanban Column Header with colored border-top */}
                <div className={`flex items-center justify-between p-3 md:p-4 rounded-t-2xl rounded-b-xl border-t-[4px]${column.color}bg-white border-x border-b border-[#dddddd]`}>
                  <h3 className="font-bold text-black">{column.title}</h3>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full${column.bg}`}>
                    {columnCount(column)}
                    
                  </span>
                </div>

                <div className="flex flex-col gap-3 min-h-[200px]">
                  {/* 🟢 VIP UI: Cute Empty State */}
                  {columnCount(column) === 0 && (
                    <div className="flex flex-col items-center justify-center p-8 mt-2 border-2 border-dashed border-[#dddddd] rounded bg-slate-50/50">
                      {/* Ghost/Empty Icon */}
                      <div className="w-12 h-12 mb-3 rounded-full bg-white flex items-center justify-center text-[#777777]">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                          <line x1="9" x2="15" y1="12" y2="12"/>
                        </svg>
                      </div>
                      <p className="text-xs font-bold text-[#777777] uppercase tracking-widest">No Candidates</p>
                    </div>
                  )}

                  {/* 🟢 CANDIDATE CARDS */}
                  {candidates
                    .filter(c => inColumn(c, column))
                    .filter(c => selectedJob === "All" || c.jobs?.title === selectedJob) 
                    .filter(c => {
                      const name = c.profiles?.full_name || 'Unknown';
                      return name.toLowerCase().includes(searchTerm.toLowerCase());
                    })
                    // 🟢 VIP JADOO: Master Dropdown Filtering Logic (Kanban)
                    .filter(c => {
                      if (candidateFilter === 'pooled') return c.is_pooled === true;
                      if (candidateFilter === 'rated') return (c.overall_rating || 0) > 0;
                      if (candidateFilter === 'scheduled') return !!c.interview_date; // Jinki date set hai
                      if (candidateFilter === 'unrated') return !(c.overall_rating && c.overall_rating > 0);
                      return true; // 'all' ke liye sab dikhenge
                    })
                    // VIP JADOO: Sort by AI Match Score (Highest first)
                    .sort((a, b) => (b.ai_match_score || 0) - (a.ai_match_score || 0))
                    .map((candidate) => {
                      const candidateName = candidate.full_name || candidate.profiles?.full_name || 'Anonymous Candidate';
                      const avatar = candidate.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(candidateName)}&background=random&color=fff`;

                      return (
                        <div 
                          key={candidate.id} 
                          draggable 
                          onDragStart={(e) => {
                            e.dataTransfer.setData("candidateId", candidate.id); 
                          }}
                          onClick={() => setSelectedCandidate(candidate)}
                          className="bg-white p-4 rounded border border-[#dddddd] group cursor-grab active:cursor-grabbing"
                        >
                          <div className="flex items-start justify-between mb-3 relative">
                            <div className="flex items-center gap-3">
                              <img src={avatar} alt={candidateName} className="w-10 h-10 rounded-full border-2 border-[#dddddd] object-cover bg-white" />
                              <div>
                                <h4 className="text-sm font-bold text-black group-hover:text-indigo-600 flex items-center gap-2">
                                  {candidateName}
                                  <a href={`mailto:${candidate.email || 'no-email@example.com'}`} onClick={(e) => e.stopPropagation()} className="opacity-0 group-hover:opacity-100 text-[#777777] hover:text-[#0000cc]">
                                    <Mail size={14} />
                                  </a>
                                </h4>
                                <p className="text-[10px] font-semibold text-[#555555] truncate max-w-[120px]">
                                  {candidate.jobs?.title || 'Applied Job'}
                                </p>
                              </div>
                            </div>
                            
                            {/* Locked Kanban Match Score */}
                            <div className="flex flex-col items-end">
                              <span className="text-[10px] font-bold text-[#777777] mb-0.5 uppercase tracking-wider">AI Match</span>
                              {hasScalePlan ? (
                                <span className={`text-xs font-bold px-1.5 py-0.5 rounded flex items-center gap-1${
                                  candidate.ai_match_score >= 90 ? 'bg-[#eef4fb] text-[#008000]' :
                                  candidate.ai_match_score >= 70 ? 'bg-[#eef4fb] text-[#0000cc]' :
                                  'bg-[#eef4fb] text-[#333333]'
                                }`}>
                                  {candidate.ai_match_score || 0}%
                                </span>
                              ) : (
                                <Link 
                                  href="/employer/billing" 
                                  title="Upgrade to Scale to unlock AI Match"
                                  className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-[#777777] flex items-center gap-1 hover:bg-[#eef4fb] hover:text-[#0000cc] border border-[#dddddd]"
                                >
                                  <Lock size={10} /> Hidden
                                </Link>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mb-4 text-[11px] font-medium text-[#555555]">
                            
                            {/* 📍 🟢 VIP JADOO: Location with Universal Image Flag */}
                            <span className="flex items-center gap-1.5 bg-white px-2 py-1 rounded border border-[#dddddd] text-[#555555]">
                              {getCountryCode(candidate.country || candidate.profiles?.country || '') ? (
                                <img 
                                  src={`https://flagcdn.com/w20/${getCountryCode(candidate.country || candidate.profiles?.country || '')}.png`} 
                                  alt="flag" 
                                  className="w-4 h-auto rounded object-cover"
                                />
                              ) : (
                                <Globe size={12} className="text-[#0000cc]" />
                              )}
                              <span className="truncate max-w-[80px]">
                                {candidate.country || candidate.profiles?.country || 'Remote'}
                              </span>
                            </span>

                            {/* ⭐ VIP JADOO: Prominent Star Rating Badge */}
                            {candidate.overall_rating > 0 && (
                              <span className="flex items-center gap-1 bg-[#eef4fb] px-2 py-1 rounded border border-amber-200 text-[#333333] font-bold cursor-help" title={`Tech: ${candidate.technical_rating || 0}/5 | Comm: ${candidate.communication_rating || 0}/5`}>
                                <Star size={12} fill="currentColor" /> {candidate.overall_rating}/5
                              </span>
                            )}

                            {/* 📅 Smart Interview Date Badge / Button */}
                            {kindFor(candidate) === 'interview' && (
                              candidate.interview_date ? (
                                <span className="flex items-center gap-1 bg-[#eef4fb] px-2.5 py-1 rounded border border-[#999999] text-[#0000cc] font-bold">
                                  <Clock size={12} className="text-[#0000cc]" />
                                  {new Date(candidate.interview_date).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                              ) : (
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation(); 
                                    setSelectedCandidate(candidate); 
                                    setShowDatePicker(true); 
                                  }}
                                  className="flex items-center gap-1 bg-white px-2 py-1 rounded border border-dashed border-[#999999] text-[#0000cc] font-bold hover:bg-[#eef4fb]"
                                >
                                  <Calendar size={12} className="text-[#0000cc]" />
                                  Set Interview Date
                                </button>
                              )
                            )}
                          </div>

                          {/* 📥 Status Dropdown & Pooled Tag (New Layout) */}
                          <div className="flex items-center justify-between pt-3 border-t border-[#dddddd] mt-auto">
                            <div className="relative" onClick={(e) => e.stopPropagation()}>
                              <select 
                                value={candidate.status}
                                onChange={(e) => updateStatus(candidate.id, e.target.value)}
                                className="hs-input appearance-none text-xs font-bold text-[#555555] pl-2 pr-6 cursor-pointer"
                              >
                                {stagesFor(candidate.job_id).map(s => (
                                  <option key={s.name} value={s.name}>{s.name}</option>
                                ))}
                                {!stagesFor(candidate.job_id).some(s => s.name === candidate.status) && (
                                  <option value={candidate.status}>{candidate.status}</option>
                                )}
                              </select>
                              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#777777] pointer-events-none" />
                            </div>

                            {/* 🟢 VIP JADOO: Pooled Badge exactly on the right side */}
                            {candidate.is_pooled && (
                              <span className="flex items-center gap-1 bg-[#eef4fb] px-2.5 py-1.5 rounded border border-fuchsia-200 text-[#333333] text-[10px] font-bold uppercase tracking-wider" title="Saved in Talent Pool">
                                <Bookmark size={12} fill="currentColor" /> Pooled
                              </span>
                            )}
                          </div>

                         
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

        ) : (
          /* ================================== */
          /* 🟢 LIST VIEW (ENTERPRISE TABLE)    */
          /* ================================== */
          <div className="bg-white border border-[#dddddd] rounded overflow-hidden min-w-[800px] animate-in fade-in">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-[#dddddd] text-[11px] uppercase font-bold text-[#555555] tracking-wider">
                  <th className="p-4 w-12 text-center">
                    <input 
                      type="checkbox" 
                      className="cursor-pointer appearance-none w-4 h-4 border-2 border-[#dddddd] rounded-md checked:bg-[#5cb85c] checked:border-[#5cb85c]"
                      onChange={(e) => {
                        const filtered = candidates.filter(c => selectedJob === "All" || c.jobs?.title === selectedJob);
                        if (e.target.checked) setSelectedIds(filtered.slice(0, visibleCount).map(c => c.id));
                        else setSelectedIds([]);
                      }}
                      checked={selectedIds.length > 0}
                    />
                  </th>
                  <th className="p-4">Candidate Info</th>
                  <th className="p-4">Applied Date</th>
                  <th className="p-4">Match Score</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dddddd]">
                {candidates
                  .filter(c => selectedJob === "All" || c.jobs?.title === selectedJob)
                  // 🚀 VIP JADOO: Deep Keyword Search Engine
                  .filter(c => {
                    if (!searchTerm) return true; // Agar search khali hai toh sab dikhao
                    const term = searchTerm.toLowerCase().trim();
                    
                    // 1. Basic Info
                    const name = (c.full_name || c.profiles?.full_name || '').toLowerCase();
                    const jobTitle = (c.jobs?.title || '').toLowerCase();
                    const location = `${c.city || ''} ${c.country || c.profiles?.country || ''}`.toLowerCase();
                    
                    // 2. Deep Content
                    const coverLetter = (c.cover_letter || '').toLowerCase();
                    const privateNotes = (c.employer_notes || '').toLowerCase();
                    
                    // 3. Screening Answers (Saare answers ko ek string bana kar search karo)
                    const answers = c.screening_answers 
                      ? Object.values(c.screening_answers).join(' ').toLowerCase() 
                      : '';

                    // Check karo kya search term in mein se kisi mein bhi mojood hai?
                    return name.includes(term) || 
                           jobTitle.includes(term) || 
                           location.includes(term) || 
                           coverLetter.includes(term) || 
                           answers.includes(term) ||
                           privateNotes.includes(term);
                  })
                  .filter(c => {
                    if (candidateFilter === 'pooled') return c.is_pooled === true;
                    if (candidateFilter === 'rated') return (c.overall_rating || 0) > 0;
                    if (candidateFilter === 'scheduled') return !!c.interview_date;
                    if (candidateFilter === 'unrated') return !(c.overall_rating && c.overall_rating > 0);
                    return true;
                  })
                  .sort((a, b) => (b.ai_match_score || 0) - (a.ai_match_score || 0))
                  .slice(0, visibleCount)
                  .map(candidate => {
                    const candidateName = candidate.full_name || candidate.profiles?.full_name || 'Anonymous Candidate';
                    const avatar = candidate.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(candidateName)}&background=random&color=fff`;

                    return (
                      <tr 
                        key={candidate.id} 
                        onClick={() => setSelectedCandidate(candidate)}
                        className="hover:bg-[#eef4fb] cursor-pointer group"
                      >
                        <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <input 
                            type="checkbox" 
                            checked={selectedIds.includes(candidate.id)}
                            onChange={() => toggleSelection(candidate.id)}
                            className="cursor-pointer appearance-none w-4 h-4 border-2 border-[#dddddd] rounded-md checked:bg-[#5cb85c] checked:border-[#5cb85c]"
                          />
                        </td>
                        <td className="p-4 flex items-center gap-3">
                          <img src={avatar} alt={candidateName} className="w-10 h-10 rounded-full border border-[#dddddd] object-cover" />
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-black text-sm group-hover:text-indigo-600">
                                {candidateName}
                              </p>
                              {/* 📥 VIP JADOO: Pooled Indicator in Table */}
                              {candidate.is_pooled && (
                                <span title="Saved in Talent Pool" className="inline-flex">
  <Bookmark size={12} className="text-[#333333]" fill="currentColor" />
</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-[#555555] font-medium mt-0.5">
                              <span className="truncate max-w-[120px]">{candidate.jobs?.title || 'Applied Job'}</span>
                              <span className="w-1 h-1 rounded-full bg-[#eef4fb]"></span>
                              {/* 📍 VIP JADOO: Flag in Table */}
                              <span className="flex items-center gap-1">
                                {getCountryCode(candidate.country || candidate.profiles?.country || '') ? (
                                  <img 
                                    src={`https://flagcdn.com/w20/${getCountryCode(candidate.country || candidate.profiles?.country || '')}.png`} 
                                    alt="flag" 
                                    className="w-3.5 h-auto rounded object-cover"
                                  />
                                ) : (
                                  <Globe size={10} className="text-[#0000cc]" />
                                )}
                                {candidate.country || candidate.profiles?.country || 'Remote'}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-[#555555] font-medium">
                          {new Date(candidate.applied_at).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="p-4">
                          {hasScalePlan ? (
                            <span className={`text-[11px] font-bold px-2 py-1 rounded-md${candidate.ai_match_score >= 70 ? 'bg-[#eef4fb] text-[#008000]' : 'bg-[#eef4fb] text-[#333333]'}`}>
                              {candidate.ai_match_score || 0}%
                            </span>
                          ) : (
                            <Link href="/employer/billing" title="Upgrade to unlock" className="text-[10px] font-bold px-2 py-1 rounded bg-white text-[#777777] flex items-center gap-1 w-max">
                              <Lock size={10} /> Hidden
                            </Link>
                          )}
                        </td>
                        <td className="p-4">
                          {candidate.overall_rating > 0 ? (
                            <div className="flex items-center gap-1 text-[#333333] font-bold text-sm">
                              <Star size={14} fill="currentColor" /> {candidate.overall_rating}
                            </div>
                          ) : (
                            <span className="text-xs text-[#777777] font-medium italic">Unrated</span>
                          )}
                        </td>
                        <td className="p-4" onClick={(e) => e.stopPropagation()}>
                          <select 
                            value={candidate.status}
                            onChange={(e) => updateStatus(candidate.id, e.target.value)}
                            className="hs-input appearance-none text-xs font-bold text-[#333333] cursor-pointer"
                          >
                            {stagesFor(candidate.job_id).map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                            {!stagesFor(candidate.job_id).some(s => s.name === candidate.status) && <option value={candidate.status}>{candidate.status}</option>}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}

        {/* 🟢 VIP JADOO: Load More Button (Optimized Performance) */}
        {viewMode === 'list' && visibleCount < candidates.length && (
          <div className="flex justify-center mt-6">
            <button 
              onClick={() => setVisibleCount(prev => prev + 30)}
              className="px-6 py-2.5 bg-white border border-[#dddddd] rounded text-sm font-bold text-[#0000cc]"
            >
              Load More Candidates
            </button>
          </div>
        )}
      </div>
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-in fade-in">
          <div className="bg-white w-full max-w-2xl rounded border border-[#dddddd] flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-[#dddddd] flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-4">
                <img 
                  // 🟢 VIP JADOO: Avatar Update
                  src={selectedCandidate.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedCandidate.full_name || 'C')}&background=random&color=fff`} 
                  alt="avatar" 
                  className="w-14 h-14 rounded-full border-2 border-white"
                />
                <div>
                  <h2 className="text-xl font-bold text-black">
                    {/* 🟢 VIP JADOO: Modal Name Update */}
                    {selectedCandidate.full_name || selectedCandidate.profiles?.full_name}
                  </h2>
                  <p className="text-sm font-medium text-[#555555]">
                    Applied for: <span className="text-[#0000cc] font-bold">{selectedCandidate.jobs?.title}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
              <button 
                    onClick={() => toggleTalentPool(selectedCandidate.id, selectedCandidate.is_pooled)}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded border${
                      selectedCandidate.is_pooled 
                      ? 'bg-[#eef4fb] text-[#333333] border-fuchsia-200 hover:bg-fuchsia-100' 
                      : 'bg-white text-[#555555] hover:text-fuchsia-600 border-[#dddddd] hover:border-fuchsia-200'
                    }`}
                  >
                    <Bookmark size={16} fill={selectedCandidate.is_pooled ? 'currentColor' : 'none'} />
                    {selectedCandidate.is_pooled ? 'Saved in Pool' : 'Save for Later'}
                  </button>
              <button 
                onClick={() => setSelectedCandidate(null)}
                className="p-2 text-[#777777] hover:text-red-500 hover:bg-red-50 rounded-full"
              >
                <X size={24} />
              </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* 🟢 VIP JADOO: Expanded Info Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                
                {/* Match Score */}
                <div className="p-4 rounded bg-white border border-[#dddddd] relative overflow-hidden group">
                  <div className="text-[10px] font-bold text-[#777777] uppercase tracking-wider mb-1">Match Score</div>
                  {hasScalePlan ? (
                    <div className="text-lg font-bold text-[#008000]">{selectedCandidate.ai_match_score || 0}%</div>
                  ) : (
                    <>
                      <div className="text-lg font-bold text-[#777777] select-none">95%</div>
                      <div className="absolute inset-0 flex items-center justify-center bg-white/50">
                        <Link href="/employer/billing" className="hs-btn-green flex items-center gap-1.5">
                          <Lock size={12} /> Unlock
                        </Link>
                      </div>
                    </>
                  )}
                </div>

                {/* Applied Date */}
                <div className="p-4 rounded bg-white border border-[#dddddd]">
                  <div className="text-[10px] font-bold text-[#777777] uppercase tracking-wider mb-1">Applied Date</div>
                  <div className="text-sm font-bold text-[#333333]">{new Date(selectedCandidate.applied_at).toLocaleDateString()}</div>
                </div>

                {/* Phone Number */}
                <div className="p-4 rounded bg-white border border-[#dddddd]">
                  <div className="text-[10px] font-bold text-[#777777] uppercase tracking-wider mb-1 flex items-center gap-1"><Phone size={10}/> Phone / WhatsApp</div>
                  <div className="text-sm font-bold text-[#333333]">{selectedCandidate.phone || 'N/A'}</div>
                </div>

                {/* Location (City & Country) */}
                <div className="p-4 rounded bg-white border border-[#dddddd]">
                  <div className="text-[10px] font-bold text-[#777777] uppercase tracking-wider mb-1 flex items-center gap-1"><Globe size={10}/> Location</div>
                  <div className="text-sm font-bold text-[#333333] line-clamp-1">
                    {selectedCandidate.city ? `${selectedCandidate.city}, ` : ''}{selectedCandidate.country || selectedCandidate.profiles?.country || 'N/A'}
                  </div>
                </div>

                {/* Legal Work Auth */}
                <div className="p-4 rounded bg-white border border-[#dddddd]">
                  <div className="text-[10px] font-bold text-[#777777] uppercase tracking-wider mb-1">Work Auth</div>
                  <div className="text-sm font-bold text-[#333333]">
                    {selectedCandidate.legal_authorization || 'N/A'}
                    {selectedCandidate.authorized_country && <span className="text-[10px] font-medium text-[#555555] block leading-tight">({selectedCandidate.authorized_country})</span>}
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="p-4 md:px-6 bg-white border-t border-[#dddddd] flex flex-col sm:flex-row items-center justify-between gap-3">
                {/* 🟢 VIP JADOO: Real Email Display with Copy-friendly UI */}
                <a 
                  href={`mailto:${selectedCandidate.email}`} 
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#333333] hover:text-[#0000cc] bg-white hover:bg-[#eef4fb] rounded w-full sm:w-auto justify-center border border-[#dddddd]"
                  title="Click to send email"
                >
                  <Mail size={16} className="text-[#0000cc]" /> 
                  {selectedCandidate.email || 'No Email Provided'}
                </a>
                
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button 
                    onClick={() => { updateStatus(selectedCandidate.id, stageNameForKind(selectedCandidate.job_id, 'rejected') || 'Rejected'); setSelectedCandidate(null); }}
                    className="flex-1 sm:flex-none px-6 py-2.5 bg-[#eef4fb] hover:bg-rose-100 text-[#333333] font-bold text-sm rounded"
                  >
                    Reject
                  </button>
                  <button 
                    onClick={() => { updateStatus(selectedCandidate.id, stageNameForKind(selectedCandidate.job_id, 'interview') || 'Interview'); setSelectedCandidate(null); }}
                    className="hs-btn-green flex-1"
                  >
                    Move to Interview
                  </button>
                </div>
              </div>
              {/* 🟢 VIP JADOO: Manual Interview Date Setter */}
              {kindFor(selectedCandidate) === 'interview' && (
                <div className="p-4 rounded border border-[#999999] bg-[#eef4fb]">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-black">
                        <Calendar size={18} className="text-[#0000cc]" /> Interview Schedule
                      </h3>
                      {selectedCandidate.interview_date ? (
                        <p className="text-sm font-medium text-[#555555] mt-1">
                          Scheduled for: <strong className="text-[#0000cc]">{new Date(selectedCandidate.interview_date).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}</strong>
                        </p>
                      ) : (
                        <p className="text-xs text-[#555555] mt-1">No date set yet. When candidate books via Calendly, select the date here.</p>
                      )}
                    </div>
                    
                    {!showDatePicker && (
                      <button 
                        onClick={() => setShowDatePicker(true)}
                        className="px-4 py-2 bg-white text-[#0000cc] border border-[#999999] rounded-lg text-xs font-bold hover:bg-[#eef4fb]"
                      >
                        {selectedCandidate.interview_date ? 'Change Date' : 'Set Date'}
                      </button>
                    )}
                  </div>

                  {showDatePicker && (
                    <div className="mt-4 flex items-center gap-3 animate-in slide-in-from-top-2">
                      <input 
                        type="datetime-local" 
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="flex-1 px-3 py-2 bg-white border border-[#dddddd] rounded-lg text-sm focus:outline-none focus:border-[#0000cc] text-[#333333]"
                      />
                      <button 
                        onClick={saveInterviewDate}
                        disabled={savingDate || !selectedDate}
                        className="hs-btn-green disabled:bg-purple-400 flex items-center gap-2"
                      >
                        {savingDate ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Save
                      </button>
                      <button 
                        onClick={() => setShowDatePicker(false)}
                        className="p-2 text-[#777777] hover:bg-slate-200 rounded-lg"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}
                </div>
              )}
              {/* 🟢 VIP JADOO: Screening Answers (Agar candidate ne diye hon) */}
              {selectedCandidate.screening_answers && Object.keys(selectedCandidate.screening_answers).length > 0 && (
                <div>
                  <h3 className="font-bold text-black mb-3">
                    <HelpCircle size={18} className="text-[#333333]" /> Screening Answers
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(selectedCandidate.screening_answers).map(([question, answer], idx) => (
                      <div key={idx} className="p-4 rounded bg-white border border-[#dddddd]">
                        <p className="text-xs font-bold text-[#555555] mb-2">{question}</p>
                        <p className="text-sm font-medium text-black whitespace-pre-wrap">{String(answer) || 'No answer provided.'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cover Letter (Agar mojood ho) */}
              {selectedCandidate.cover_letter && (
                <div>
                  <h3 className="font-bold text-black mb-3">
                    <FileText size={18} className="text-[#0000cc]" /> Cover Letter
                  </h3>
                  <div className="p-4 rounded bg-white border border-[#dddddd] text-sm text-[#555555] whitespace-pre-wrap leading-relaxed">
                    {selectedCandidate.cover_letter}
                  </div>
                </div>
              )}

              {/* Links & Attachments */}
              <div className="flex flex-col gap-3">
                <h3 className="font-bold text-black mb-1">
                  <LinkIcon size={18} className="text-[#333333]" /> Attachments & Links
                </h3>
                
                {/* Resume Button */}
  {selectedCandidate.resume_url && (
    <button 
      onClick={() => setShowResume(true)} 
      className="w-full flex items-center justify-between p-4 rounded border border-[#999999] bg-[#eef4fb] hover:bg-[#eef4fb] group"
    >
      <span className="text-sm font-bold text-[#0000cc] flex items-center gap-2"><FileText size={16}/> View Resume / CV</span>
      <ChevronRight size={18} className="text-[#0000cc] group-hover:translate-x-1" />
    </button>
  )}
                
                {/* LinkedIn */}
                {selectedCandidate.linkedin_url && (
                  <a href={selectedCandidate.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 rounded border border-[#dddddd] hover:bg-[#eef4fb] group">
                    <span className="text-sm font-bold text-[#333333] flex items-center gap-2"><Linkedin size={16} className="text-[#0000cc]"/> LinkedIn Profile</span>
                    <ChevronRight size={18} className="text-[#777777] group-hover:translate-x-1" />
                  </a>
                )}

                {/* Portfolio */}
                {selectedCandidate.portfolio_link && (
                  <a href={selectedCandidate.portfolio_link} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 rounded border border-[#dddddd] hover:bg-[#eef4fb] group">
                    <span className="text-sm font-bold text-[#333333] flex items-center gap-2"><LinkIcon size={16}/> Portfolio / Website</span>
                    <ChevronRight size={18} className="text-[#777777] group-hover:translate-x-1" />
                  </a>
                )}
              </div>
{/* 🟢 VIP JADOO: Interview Scorecard Premium UI */}
              <div className="mt-8 bg-amber-50/50 border border-amber-100 rounded p-5 md:p-6">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-amber-100 pb-5">
                  <div>
                    <h3 className="font-bold text-black">
                      <Star size={20} className="text-[#333333]" fill="currentColor" /> Interview Scorecard
                    </h3>
                    <p className="text-[11px] font-bold text-[#555555] mt-1 uppercase tracking-wider">
                      Rate the candidate's performance
                    </p>
                  </div>
                  
                  <button 
                    onClick={saveScorecardRatings}
                    disabled={savingScorecard}
                    className="hs-btn-orange w-full disabled:bg-amber-500/50 disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {savingScorecard ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    Save Scores
                  </button>
                </div>
                
                {/* 🚀 Changed to a sleek Vertical List for breathing room */}
                <div className="flex flex-col gap-3">
                  <div className="w-full p-4 bg-white rounded border border-[#dddddd] hover:border-amber-200">
                    <StarRating label="Overall Rating" value={overallRating} onChange={setOverallRating} />
                  </div>
                  
                  <div className="w-full p-4 bg-white rounded border border-[#dddddd] hover:border-amber-200">
                    <StarRating label="Technical Skills" value={techRating} onChange={setTechRating} />
                  </div>
                  
                  <div className="w-full p-4 bg-white rounded border border-[#dddddd] hover:border-amber-200">
                    <StarRating label="Communication" value={commRating} onChange={setCommRating} />
                  </div>
                </div>
                
              </div>
              {/* Private Notes (This stays EXACTLY as it was) */}
              <div className="mt-6 border-t border-[#dddddd] pt-6">
                <h3 className="font-bold text-black mb-3">
                  <FileText size={18} className="text-[#333333]" /> Private Notes 
                  <span className="text-[9px] font-bold bg-[#eef4fb] text-[#333333] px-2 py-0.5 rounded-full uppercase tracking-wider ml-2">Only visible to you</span>
                </h3>
                <div className="relative">
                  <textarea 
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Type your secret interview notes, salary expectations, etc. here..." 
                    className="border border-[#999999] rounded px-3 py-2 w-full bg-white text-black text-[#333333] resize-none min-h-[120px] custom-scrollbar"
                  ></textarea>
                  <div className="flex justify-end mt-3">
                    <button 
                      onClick={saveNote}
                      disabled={savingNote || noteText === selectedCandidate.employer_notes}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white font-bold text-xs rounded-lg flex items-center gap-2"
                    >
                      {savingNote ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                      {savingNote ? 'Saving...' : 'Save Notes'}
                    </button>
                  </div>
                  {/* 🟢 VIP JADOO: Activity Log / Timeline */}
              <div className="mt-8 border-t border-[#dddddd] pt-6">
                <h3 className="font-bold text-black mb-5">
                  <History size={18} className="text-[#0000cc]" /> Candidate Journey
                </h3>
                
                <div className="relative pl-3 space-y-6 before:absolute before:inset-y-0 before:left-[19px] before:w-[2px] before:bg-slate-100">
                  
                  {/* Timeline Item 1: Application Received */}
                  <div className="relative flex gap-4 items-start group">
                    <div className="absolute left-[-1px] bg-white w-4 h-4 rounded-full border-4 border-[#999999] z-10"></div>
                    <div className="pl-6">
                      <p className="text-sm font-bold text-black leading-none">Application Received</p>
                      <p className="text-[11px] font-medium text-[#777777] mt-1">
                        Applied for {selectedCandidate.jobs?.title}
                      </p>
                      <span className="text-[10px] font-bold text-[#0000cc] mt-1.5 inline-block bg-[#eef4fb] px-2 py-0.5 rounded-md border border-[#999999]">
                        {new Date(selectedCandidate.applied_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </div>
                  </div>

                  {/* Timeline Item 2: AI Screened */}
                  <div className="relative flex gap-4 items-start group">
                    <div className="absolute left-[-1px] bg-white w-4 h-4 rounded-full border-4 border-emerald-500 z-10"></div>
                    <div className="pl-6">
                      <p className="text-sm font-bold text-black leading-none">AI Match Completed</p>
                      <p className="text-[11px] font-medium text-[#777777] mt-1">
                        System generated an AI match score of {selectedCandidate.ai_match_score || 0}%
                      </p>
                    </div>
                  </div>

                  {/* Timeline Item 3: Current Status / Interview (Dynamic) */}
                  <div className="relative flex gap-4 items-start group">
                    <div className="absolute left-[1px] bg-white z-10 text-[#777777] group-hover:text-fuchsia-500">
                      <GitCommit size={14} className="-ml-1" />
                    </div>
                    <div className="pl-6">
                      <p className="text-sm font-bold text-black leading-none">
                        Status Updated: <span className="text-[#333333]">{selectedCandidate.status}</span>
                      </p>
                      {selectedCandidate.interview_date && (
                        <span className="text-[10px] font-bold text-[#0000cc] mt-2 inline-block bg-[#eef4fb] px-2 py-0.5 rounded-md border border-[#999999]">
                          Interview Set: {new Date(selectedCandidate.interview_date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                        </span>
                      )}
                    </div>
                  </div>

                </div>
              </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {showResume && selectedCandidate?.resume_url && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8 bg-slate-900/80 animate-in fade-in">
          <div className="bg-white w-full max-w-5xl h-[90vh] rounded border border-[#dddddd] flex flex-col overflow-hidden animate-in zoom-in-95">
            
            {/* Header */}
            <div className="p-4 border-b border-[#dddddd] flex items-center justify-between bg-white">
              <h3 className="font-bold text-black">
                <FileText size={20} className="text-[#0000cc]" /> Resume: {selectedCandidate.full_name || selectedCandidate.profiles?.full_name}
              </h3>
              <div className="flex items-center gap-2">
                <a 
                  href={selectedCandidate.resume_url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="px-3 py-1.5 text-xs font-bold text-[#0000cc] hover:bg-[#eef4fb] rounded-lg border border-[#999999] hidden sm:block"
                >
                  Open in New Tab
                </a>
                <button 
                  onClick={() => setShowResume(false)} 
                  className="p-1.5 text-[#777777] hover:text-red-500 hover:bg-red-50 rounded-full"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Iframe Viewer */}
            <div className="flex-1 w-full bg-white relative">
              <iframe 
                src={`${selectedCandidate.resume_url}#view=FitH`} 
                className="w-full h-full border-none absolute inset-0"
                title="Resume Viewer"
              />
            </div>

          </div>
        </div>
      )}
{/* 🟢 Custom Notification Popup (Toast) */}
      {notification && (
        <div className="fixed top-6 right-6 z-[100] animate-in slide-in-from-top-5 fade-in">
          <div className={`flex items-center gap-3 px-5 py-4 rounded border${
            notification.type === 'success' ? 'bg-[#eef4fb] border-emerald-200 text-emerald-800' :
            notification.type === 'warning' ? 'bg-[#eef4fb] border-amber-200 text-amber-800' :
            'bg-[#eef4fb] border-rose-200 text-rose-800'
          }`}>
            {notification.type === 'success' ? (
              <CheckCircle size={20} className="text-[#008000]" />
            ) : notification.type === 'warning' ? (
              <AlertCircle size={20} className="text-[#333333]" />
            ) : (
              <AlertCircle size={20} className="text-[#333333]" />
            )}
            <p className="text-sm font-bold">{notification.message}</p>
            <button 
              onClick={() => setNotification(null)}
              className="ml-2 text-[#777777] hover:text-slate-600"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}