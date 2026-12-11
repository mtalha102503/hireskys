"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Editor from '@monaco-editor/react';
import { 
  Cloud, CheckCircle, Lock, Loader2, ArrowRight, X, 
  Code, Terminal, FileText, Zap, ChevronRight, ShieldAlert, 
  AlertTriangle, Siren 
} from 'lucide-react';
import Certificate from '@/components/Certificate';
import Navbar from '@/components/Navbar';

export default function SkillTest() {
  const { skill } = useParams();
  const router = useRouter();
  const cleanSkill = decodeURIComponent(String(skill));

  // --- STATES ---
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState<'intro' | 'easy' | 'medium' | 'hard' | 'result' | 'cheat'>('intro');
  const [currentScore, setCurrentScore] = useState(0); 
  const [userName, setUserName] = useState("User"); 

  const [testData, setTestData] = useState<any>(null);
  const [answers, setAnswers] = useState<number[]>([]); 
  const [practicalResponse, setPracticalResponse] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  // 🛡️ SECURITY STATE (Sirf Tab Switching ke liye)
  const [violation, setViolation] = useState<string | null>(null);

  // --- 1. INITIALIZE ---
  useEffect(() => {
    // 🌟 SEO: Browser Tab Name Update
    document.title = `${cleanSkill} Assessment | HireSkys`; // 👈 YE LINE ADD KARO

    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }

      const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user.id).single();
      if (profile) setUserName(profile.full_name);

      const { data: skillData } = await supabase.from('user_skills')
        .select('proficiency_score')
        .match({ user_id: user.id, skill_name: cleanSkill }) 
        .single();

      if (skillData) setCurrentScore(skillData.proficiency_score);
      setLoading(false);
    }
    init();
  }, []);

  // --- 2. ANTI-CHEAT: TAB SWITCHING MONITOR 🕵️‍♂️ ---
  useEffect(() => {
    const handleVisibilityChange = () => {
      // Agar user tab change kare aur test chal raha ho
      if (document.hidden && (stage === 'easy' || stage === 'medium' || stage === 'hard')) {
        if (!violation) {
            setViolation("Tab Switching / Window Minimized");
        }
      }
    };
    
    // Listeners add karo
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleVisibilityChange); // Extra safety check

    return () => {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        window.removeEventListener("blur", handleVisibilityChange);
    };
  }, [stage, violation]);

  // 3. TERMINATE TEST ACTION
  const confirmTermination = () => {
    setViolation(null);
    setStage('cheat'); // User ko Lock Screen par bhej do
  };

  // --- ACTIONS (Start & Submit) ---
  async function startLevel(targetStage: 'easy' | 'medium' | 'hard') {
    setIsSubmitting(true);
    setAnswers([]); 
    setPracticalResponse("");
    setViolation(null);

    try {
        const res = await fetch('/api/generate-test', {
            method: 'POST',
            body: JSON.stringify({ skill: cleanSkill, stage: targetStage })
        });
        const data = await res.json();
        
        if (!data || (!data.questions && !data.practical)) {
            alert("System Busy. Try again.");
            return;
        }

        setTestData(data);
        setStage(targetStage);
    } catch (e) {
        alert("Connection Error.");
    } finally {
        setIsSubmitting(false);
    }
  }

  async function submitLevel() {
    setIsSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();

    try {
        const res = await fetch('/api/evaluate-test', {
            method: 'POST',
            body: JSON.stringify({ 
                stage, 
                testData, 
                userAnswers: answers, 
                userResponse: practicalResponse,
                skill,
                userId: user?.id 
            })
        });
        
        const result = await res.json();
        
        if (result.passed) {
            setCurrentScore(result.newScore);
            setFeedback(result.feedback);
            if (stage === 'hard') setStage('result'); 
            else setStage('intro'); 
        } else {
            alert(`Level Failed. ${result.feedback}`);
            setStage('intro'); 
        }

    } catch (e) {
        alert("Submission failed.");
    } finally {
        setIsSubmitting(false);
    }
  }

  if (loading) return <div className="h-screen flex items-center justify-center bg-white text-black"><Loader2 className="animate-spin text-[#0000cc]" size={40} /></div>;

  return (
    <div className="min-h-screen bg-white text-black font-sans">

      {/* 🚨 TAB SWITCH PUNISHMENT MODAL */}
      {violation && (
        <div className="fixed inset-0 z-[150] bg-red-950/95 flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in">
            <div className="bg-red-900/50 border-2 border-red-500 p-10 rounded max-w-lg w-full text-center">
                <div className="relative inline-block mb-6">
                    <div className="absolute inset-0 bg-red-500 rounded-full opacity-75"></div>
                    <div className="relative bg-red-600 p-6 rounded-full">
                        <Siren size={64} className="text-black"/>
                    </div>
                </div>
                <h2 className="text-xl font-bold text-black mb-2">VIOLATION DETECTED</h2>
                <p className="text-red-200 text-lg font-mono mb-8 border-b border-red-500/30 pb-4">
                    Action: <span className="font-bold text-black">{violation}</span>
                </p>
                <p className="text-red-100/80 mb-8 text-sm">
                    Leaving the test window is strictly prohibited.<br/>
                    Your session must be terminated.
                </p>
                <button 
                    onClick={confirmTermination}
                    className="w-full bg-white text-red-900 font-bold text-xl py-4 rounded"
                >
                    ACKNOWLEDGE & TERMINATE
                </button>
            </div>
        </div>
      )}

      {/* 🛑 FINAL CHEAT SCREEN (Lock) */}
      {stage === 'cheat' && !violation && (
        <div className="fixed inset-0 z-[100] bg-white/90 flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
            <div className="bg-[#eef4fb] p-8 rounded border border-red-200 max-w-md w-full">
                <ShieldAlert size={80} className="mx-auto text-red-600 mb-6" />
                <h2 className="text-xl font-bold text-black mb-2">Test Terminated</h2>
                <p className="text-[#333333] mb-8 leading-relaxed">
                   Security violation detected (Tab Switching). <br/>
                   This attempt has been invalidated.
                </p>
                <button 
                    onClick={() => window.location.reload()} 
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded"
                >
                    Return to Dashboard
                </button>
            </div>
        </div>
      )}
      
      <Navbar />

      <main className="container mx-auto px-4 pt-28 pb-12 min-h-screen flex flex-col items-center justify-center">

        {/* --- STAGE: INTRO --- */}
        {stage === 'intro' && (
             <div className="max-w-5xl w-full animate-in fade-in slide-in-from-bottom-4">
                <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                    <div>
                        <h1 className="hs-h1">
                            {cleanSkill} <span className="text-[#0000cc]">Test</span>
                        </h1>
                        <p className="text-[#555555] mt-2 text-lg">Official Skill Verification</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white border border-[#dddddd] px-6 py-3 rounded">
                        <span className="text-[#555555] text-sm">Your Rating:</span>
                        <div className="flex items-center gap-1 text-[#333333] font-bold text-xl">
                            <Zap size={20} fill="currentColor" /> {currentScore}/10
                        </div>
                    </div>
                </div>

                {/* ⚠️ Warning Box (Sirf Tab Switching ka batayega) */}
                <div className="mb-12 bg-white border-l-4 border-red-500 p-6 rounded-r-xl border-y border-r border-[#dddddd]">
                    <div className="flex items-start gap-4">
                        <AlertTriangle className="text-red-500 shrink-0 mt-1" size={28} />
                        <div>
                            <h3 className="font-bold text-black mb-2">Important Rule</h3>
                            <p className="text-[#555555] mb-2 leading-relaxed">
                                This test is monitored for <b>Window/Tab Switching</b>.
                            </p>
                            <ul className="grid md:grid-cols-1 gap-y-2 text-sm text-red-600/80 font-medium list-disc pl-4">
                                <li>Do not switch tabs or minimize the browser during the test.</li>
                                <li>Doing so will result in <b>immediate termination</b>.</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6 mb-12">
                    <LevelCard title="Fundamentals" desc="3 Basic MCQs" scoreReq={0} targetScore={4} currentScore={currentScore} onClick={() => startLevel('easy')} color="indigo" icon={<Cloud size={24}/>}/>
                    <LevelCard title="Intermediate" desc="5 Logic MCQs" scoreReq={4} targetScore={6} currentScore={currentScore} onClick={() => startLevel('medium')} color="blue" icon={<Code size={24}/>}/>
                    <LevelCard title="Expert" desc="Practical Task" scoreReq={6} targetScore={10} currentScore={currentScore} onClick={() => startLevel('hard')} color="red" icon={<Terminal size={24}/>}/>
                </div>
            </div>
        )}

        {/* --- STAGE: MCQ (Easy/Medium) --- */}
        {(stage === 'easy' || stage === 'medium') && testData && (
             <div className="max-w-3xl w-full flex-1 flex flex-col justify-center animate-in zoom-in-95">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2 text-[#0000cc] font-bold uppercase tracking-wider">
                        {stage === 'easy' ? <Cloud size={18}/> : <Code size={18}/>}
                        {stage} Level
                    </div>
                    <span className="text-[#555555] font-mono text-sm">
                        Q{answers.length + 1} / {testData.questions?.length || 0}
                    </span>
                </div>
                
                {testData.questions && testData.questions.length > 0 ? (
                    <>
                         <div className="w-full h-2 bg-[#eef4fb] rounded-full mb-10 overflow-hidden">
                            <div 
                                className="h-full" 
                                style={{ width: `${((answers.length) / (testData.questions.length || 1)) * 100}%` }}
                            />
                        </div>

                        {answers.length < testData.questions.length ? (
                             <div className="bg-white border border-[#dddddd] p-8 md:p-10 rounded relative">
                                <h2 className="text-xl font-bold text-black mb-10">
                                    {testData.questions[answers.length]?.question}
                                </h2>
                                <div className="grid gap-4 relative z-10">
                                    {testData.questions[answers.length]?.options?.map((opt: string, idx: number) => (
                                        <button key={idx} onClick={() => setAnswers([...answers, idx])} className="group flex items-center justify-between text-left p-6 bg-white hover:bg-[#eef4fb] border border-[#dddddd] rounded">
                                            <div className="flex items-center gap-4">
                                                <div className="w-8 h-8 rounded-full border border-[#dddddd] group-hover:border-indigo-500 flex items-center justify-center text-xs text-[#555555] font-mono">{String.fromCharCode(65 + idx)}</div>
                                                <span className="font-medium text-[#333333] group-hover:text-indigo-700 text-lg">{opt}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                             </div>
                        ) : (
                             <div className="text-center py-12">
                                <div className="bg-[#eef4fb] p-8 rounded-full inline-block mb-8 animate-pulse">
                                    <CheckCircle size={80} className="text-[#0000cc]" />
                                </div>
                                <h2 className="text-xl font-bold text-black mb-4">Answers Recorded</h2>
                                <button onClick={submitLevel} disabled={isSubmitting} className="hs-btn-green">
                                    {isSubmitting ? "Processing..." : "Submit & Continue"}
                                </button>
                             </div>
                        )}
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-center">
                        <AlertTriangle size={50} className="text-red-500 mb-4" />
                        <h2 className="text-xl font-bold text-black mb-2">System Error</h2>
                        <p className="text-[#555555] mb-6">Failed to load questions. Please reload.</p>
                        <button onClick={() => window.location.reload()} className="bg-white text-black px-6 py-2 rounded-lg hover:bg-slate-700">Reload Test</button>
                    </div>
                )}
             </div>
        )}

        {/* --- STAGE: PRACTICAL (Hard) --- */}
        {stage === 'hard' && testData && testData.practical && (
            <div className="w-full max-w-[90rem] h-[80vh] flex flex-col md:flex-row gap-6 animate-in fade-in">
                <div className="w-full md:w-1/3 bg-white border border-[#dddddd] rounded flex flex-col overflow-hidden">
                    <div className="bg-white p-5 border-b border-[#dddddd] flex items-center gap-3">
                        <ShieldAlert className="text-red-500" size={20} />
                        <span className="font-bold text-[#333333]">EXPERT CHALLENGE</span>
                    </div>
                    <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
                        <h2 className="text-xl font-bold text-black mb-6">{testData.practical.title}</h2>
                        <div className="prose prose-slate prose-lg max-w-none">
                            <p className="whitespace-pre-wrap">{testData.practical.description}</p>
                        </div>
                    </div>
                </div>

                <div className="w-full md:w-2/3 bg-[#1e1e1e] rounded border border-slate-700/60 flex flex-col overflow-hidden">
                    <div className="bg-[#252526] px-4 py-3 flex items-center justify-between border-b border-black/40">
                        <div className="flex items-center gap-2 text-xs text-[#777777] bg-[#1e1e1e] px-4 py-1.5 rounded-t-md border-t-2 border-[#999999]">
                            {testData.practical.test_type === 'code' ? <Code size={14}/> : <FileText size={14}/>}
                            <span>Solution</span>
                        </div>
                    </div>
                    <div className="flex-1 relative">
                        {testData.practical.test_type === 'code' ? (
                            <Editor 
                                height="100%" 
                                defaultLanguage="javascript" 
                                theme="vs-dark" 
                                defaultValue={testData.practical.starter_content}
                                onChange={(val) => setPracticalResponse(val || "")}
                                options={{ minimap: { enabled: false }, fontSize: 15, padding: { top: 24 } }}
                            />
                        ) : (
                            <textarea 
                                className="border border-[#999999] rounded px-3 py-2 w-full bg-white text-black text-[#777777] resize-none font-mono"
                                placeholder="Type your strategy here..."
                                onChange={(e) => setPracticalResponse(e.target.value)}
                            ></textarea>
                        )}
                    </div>
                    <div className="bg-[#252526] p-4 border-t border-black/40 flex justify-end gap-4">
                        <button onClick={submitLevel} disabled={isSubmitting} className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2">
                            {isSubmitting ? <Loader2 className="animate-spin" size={18}/> : <Zap size={18} fill="currentColor"/>}
                            Submit Final Project
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* --- STAGE: RESULT --- */}
        {stage === 'result' && (
            <div className="flex flex-col items-center w-full animate-in zoom-in-95">
                <div className="text-center mb-8">
                    <h1 className="hs-h1 mb-6">Certified!</h1>
                    <p>You have officially mastered <span className="font-bold">{cleanSkill}</span>.</p>
                </div>
                <div className="bg-white p-2 rounded-lg scale-[0.6] md:scale-90 origin-top mb-[-100px] md:mb-0 border border-[#dddddd]">
                     <Certificate userName={userName} skill={cleanSkill} date={new Date().toLocaleDateString()} />
                </div>
                <div className="flex gap-4 mt-8">
                    <button onClick={() => router.push('/profile')} className="flex items-center gap-2 bg-[#6366f1] hover:bg-[#4f46e5] text-black px-8 py-4 rounded-full font-bold">
                        <ArrowRight size={20}/> Go to Dashboard
                    </button>
                </div>
            </div>
        )}

      </main>
    </div>
  );
}

// Level Card Component
function LevelCard({ title, desc, scoreReq, targetScore, currentScore, onClick, color, icon }: any) {
    const isLocked = currentScore < scoreReq;
    const isCompleted = currentScore >= targetScore;
    const styles: any = {
        indigo: { border: 'border-[#dddddd]', bg: 'bg-[#5cb85c]', glow: '' },
        blue: { border: 'border-[#dddddd]', bg: 'bg-[#5cb85c]', glow: '' },
        red: { border: 'border-[#dddddd]', bg: 'bg-[#5cb85c]', glow: '' }
    };
    const theme = styles[color];
    const borderClass = isLocked ? 'border-[#dddddd]' : isCompleted ? 'border-green-500/50' : theme.border;
    const bgClass = isLocked ? 'bg-white' : isCompleted ? 'bg-[#eef4fb]' : 'bg-white';

    return (
        <button onClick={onClick} disabled={isLocked || isCompleted} className={`relative p-8 rounded border-2${borderClass} ${bgClass} ${!isLocked && !isCompleted ? theme.glow : ''}text-left disabled:hover:scale-100 disabled:cursor-not-allowed group h-full flex flex-col`}>
            <div className="flex justify-between items-start mb-6">
                <div className={`p-4 rounded border border-[#dddddd] ${isLocked ? 'bg-[#eef4fb] text-[#555555]' : isCompleted ? 'bg-green-500 text-white' : `${theme.bg} text-white`}`}>
                    {isCompleted ? <CheckCircle size={28}/> : icon}
                </div>
                {isLocked && <Lock className="text-[#777777]" size={24} />}
            </div>
            <h3 className={`text-2xl font-bold mb-2${isLocked ? 'text-[#777777]' : 'text-black'}`}>{title}</h3>
            <p className="text-base text-[#555555] mb-8 flex-1 leading-relaxed">{desc}</p>
            <div className="mt-auto pt-6 border-t border-[#dddddd] flex items-center justify-between w-full">
                <span className={`text-xs font-bold uppercase tracking-widest${isCompleted ? 'text-[#008000]' : 'text-[#777777]'}`}>
                    {isCompleted ? 'COMPLETED' : isLocked ? 'LOCKED' : 'AVAILABLE'}
                </span>
                {!isLocked && !isCompleted && <ArrowRight size={20} className={`${theme.text}group-hover:translate-x-2`} />}
            </div>
        </button>
    );

}
