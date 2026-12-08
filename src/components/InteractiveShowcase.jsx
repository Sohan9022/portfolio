import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROJECTS } from '../data/projectsData';
import { 
  ArrowUpRight, 
  ExternalLink, 
  Play, 
  CheckCircle2, 
  ShieldCheck, 
  Shield,
  Terminal, 
  Database, 
  Sparkles, 
  Cpu, 
  Layers,
  Activity,
  AlertTriangle,
  RotateCcw,
  Check,
  Radio,
  Lock,
  TrendingUp,
  Zap,
  BarChart3,
  Clock
} from 'lucide-react';

const iconMap = {
  sentinel: Terminal,
  finmate: Database,
  spaces: Layers,
  giftverse: Play,
  shrh: ShieldCheck,
  'dynamic-forms': Sparkles,
  truststate: Shield,
  causalretention: TrendingUp,
  flashdrop: Zap,
};

export default function InteractiveShowcase() {
  const [selectedId, setSelectedId] = useState('sentinel');
  const project = PROJECTS.find((p) => p.id === selectedId) || PROJECTS[0];
  const Icon = iconMap[project.id] || Sparkles;

  // Simulator States
  // Sentinel State
  const [sentinelQueried, setSentinelQueried] = useState(false);

  // FinMate State
  const [finmateMode, setFinmateMode] = useState('repayment'); // 'repayment' | 'receipt'

  // Spaces State
  const [activeSpace, setActiveSpace] = useState('coding'); // 'coding' | 'gaming' | 'learning'

  // GiftVerse State
  const [giftStage, setGiftStage] = useState(1); // 1 (gate/countdown), 2 (scenes), 3 (AES-GCM unlock)

  // SHRH State
  const [shrhDiff, setShrhDiff] = useState('benign'); // 'benign' | 'regression'

  // Dynamic Forms State
  const [formVibe, setFormVibe] = useState('adventure'); // 'relax' | 'adventure' | 'city'

  // TrustState State
  const [trustStateScenario, setTrustStateScenario] = useState('authorized'); // 'authorized' | 'poisoned'



  // CausalRetention State

  const [causalModel, setCausalModel] = useState('causal'); // 'standard' | 'causal'



  // FlashDrop State

  const [flashConcurrency, setFlashConcurrency] = useState('acid'); // 'naive' | 'acid'

  return (
    <section className="py-12 border-b border-[#EAEAE7] bg-[#FFFFFF]">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        
        {/* Container Card */}
        <div className="rounded-2xl bg-[#FBFBFA] border border-[#EAEAE7] p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#EAEAE7]">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/60">
                  Interactive PM Lab
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs font-mono text-[#666663]">Hands-On Product Simulation</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#121214] tracking-tight">
                Test my product decisions in real time.
              </h3>
              <p className="text-xs sm:text-sm text-[#666663] mt-1 max-w-xl">
                Select any product to inspect the root user friction, interact with simulated telemetry, and see why each architectural trade-off was made.
              </p>
            </div>

            {/* Product Switcher Tabs */}
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F0F0EC] border border-[#EAEAE7] max-w-fit">
              {PROJECTS.map((p) => {
                const isSelected = p.id === selectedId;
                const TabIcon = iconMap[p.id] || Sparkles;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedId(p.id);
                      setSentinelQueried(false);
                      setGiftStage(1);
                      setTrustStateScenario('authorized');
                    }}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-mono transition-colors flex items-center gap-1.5 ${
                      isSelected ? 'text-[#121214] font-semibold' : 'text-[#666663] hover:text-[#121214]'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="activeShowcaseTab"
                        className="absolute inset-0 bg-white rounded-lg shadow-sm border border-[#D5D5CE]"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      />
                    )}
                    <TabIcon className="w-3.5 h-3.5 relative z-10 shrink-0" />
                    <span className="relative z-10">{p.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Animated Showcase Area */}
          <AnimatePresence mode="wait">
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              
              {/* Product Identity & Quick Badges */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F0F0EC]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white border border-[#EAEAE7] shadow-sm flex items-center justify-center text-[#121214]">
                    <Icon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-[#121214] tracking-tight flex items-center gap-2">
                      <span>{project.title}</span>
                      <span className="text-xs font-normal text-[#9E9E96]">·</span>
                      <span className="text-xs font-normal text-[#666663]">{project.subtitle}</span>
                    </h4>
                    <span className="text-[11px] font-mono text-[#9E9E96]">{project.category}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  {project.hasLiveDemo ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121214] text-white hover:bg-black font-medium shadow-sm transition-all active:scale-95"
                    >
                      {!project.isRepo && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      )}
                      <span>{project.isRepo ? 'View GitHub Repo' : 'Launch Live App'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                    </a>
                  ) : (
                    <span className="px-3 py-1 rounded bg-blue-50 text-blue-700 border border-blue-200 font-semibold">
                      APM PRD Spec
                    </span>
                  )}

                  {project.notionUrl && project.notionUrl !== project.liveUrl && (
                    <a
                      href={project.notionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#EAEAE7] text-[#121214] hover:bg-[#F6F6F3] font-medium transition-colors"
                    >
                      <span>{project.isRepo ? 'Notion Notes' : 'Notion PRD'}</span>
                      <ExternalLink className="w-3 h-3 text-[#666663]" />
                    </a>
                  )}
                </div>
              </div>

              {/* 2-Column Bento: Left (Problem & Insight) / Right (Live Interactive Simulator) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                
                {/* Left Column: Problem & Behavioral Insight */}
                <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
                  
                  {/* The Friction */}
                  <div className="p-4 rounded-xl bg-white border border-[#EAEAE7] space-y-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-rose-700 font-bold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                      The Friction Observed (Before)
                    </span>
                    <p className="text-xs text-[#4A4A46] leading-relaxed">
                      {project.problem}
                    </p>
                  </div>

                  {/* The Insight */}
                  <div className="p-4 rounded-xl bg-blue-50/30 border border-blue-200/80 space-y-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-blue-700 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-blue-600" />
                      The Behavioral Breakthrough (After)
                    </span>
                    <p className="text-xs text-[#2A2A28] leading-relaxed font-medium">
                      {project.insight}
                    </p>
                  </div>

                  {/* Core Trade-off Accepted */}
                  <div className="p-3.5 rounded-xl bg-[#F6F6F3] border border-[#EAEAE7] text-xs font-mono text-[#666663]">
                    <strong className="text-[#121214] block mb-1">Key Trade-off Accepted:</strong>
                    <span>{project.tradeoffs}</span>
                  </div>

                </div>

                {/* Right Column: High-Fidelity Interactive Simulator Canvas */}
                <div className="lg:col-span-7 p-5 rounded-xl bg-white border border-[#EAEAE7] shadow-sm space-y-4">
                  
                  {/* SIMULATOR: PROJECT SENTINEL */}
                  {project.id === 'sentinel' && (
                    <div className="space-y-3 font-sans">
                      <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC] text-xs font-mono">
                        <span className="text-[#666663]">Workspace: FinTech App · Today's discussion (not saved)</span>
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          Silent Mode Active
                        </span>
                      </div>

                      {/* Mock Discussion Context */}
                      <div className="p-3 rounded-lg bg-[#F8F8F6] border border-[#EAEAE7] text-xs space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <strong className="text-[#121214]">Sarah (Today's Discussion · Unsaved)</strong>
                          <span className="font-mono text-[10px] text-[#9E9E96]">Silent Context</span>
                        </div>
                        <p className="text-[#4A4A46]">"Sarah: I've completed the database migration."</p>
                      </div>

                      {/* Actual Confirmed Project State */}
                      <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200/80 text-xs font-mono space-y-1">
                        <div className="text-amber-900 font-bold text-[11px] flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Confirmed Project State (PostgreSQL):</span>
                        </div>
                        <p className="text-amber-800 text-[11px]">
                          Task "Database Migration" (Sarah) = Open · Project State Migration = In Progress
                        </p>
                      </div>

                      {/* Interactive Trigger Button */}
                      <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                        <button
                          onClick={() => setSentinelQueried(true)}
                          className="px-3.5 py-2 rounded-lg bg-[#121214] hover:bg-black text-white text-xs font-mono font-semibold transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
                        >
                          <Terminal className="w-3.5 h-3.5" />
                          <span>Ask Sentinel: "What's the status of Sarah's migration?"</span>
                        </button>

                        {sentinelQueried && (
                          <button
                            onClick={() => setSentinelQueried(false)}
                            className="text-xs text-[#666663] hover:text-[#121214] flex items-center gap-1 font-mono"
                          >
                            <RotateCcw className="w-3 h-3" /> Reset
                          </button>
                        )}
                      </div>

                      {/* Sentinel Response Card */}
                      {sentinelQueried ? (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="p-3.5 rounded-lg bg-blue-50/80 border border-blue-200 text-xs space-y-1.5 text-blue-950 font-mono"
                        >
                          <div className="flex items-center gap-1.5 text-blue-700 font-bold text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                            <span>SAID-VS-CONFIRMED DRIFT SURFACED:</span>
                          </div>
                          <p className="text-[11px] leading-relaxed">
                            <strong>Reported (Today):</strong> "I've completed the database migration."<br />
                            <strong>Confirmed State:</strong> Task still <code>Open</code> (Due Aug 22 · Sprint Planning)<br />
                            <strong>Confirmation Gate:</strong> Sentinel stayed silent until asked and waits for <em>"Yes, apply it"</em> before changing state.
                          </p>
                        </motion.div>
                      ) : (
                        <p className="text-[11px] font-mono text-[#9E9E96] italic">
                          Click above to test how Sentinel reconciles verbal discussion against confirmed state only when asked.
                        </p>
                      )}
                    </div>
                  )}

                  {/* SIMULATOR: FINMATE AI */}
                  {project.id === 'finmate' && (
                    <div className="space-y-3 font-sans">
                      <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC] text-xs font-mono">
                        <span className="text-[#666663]">Multimodal Dual Pipeline (INR ₹)</span>
                        <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Closed-Write PostgreSQL RPCs
                        </span>
                      </div>

                      {/* Input Mode Selector */}
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <button
                          onClick={() => setFinmateMode('repayment')}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            finmateMode === 'repayment'
                              ? 'bg-blue-50/60 border-blue-300 text-blue-900 font-semibold'
                              : 'bg-white border-[#EAEAE7] text-[#666663] hover:bg-[#F8F8F6]'
                          }`}
                        >
                          🎙️ Voice: Loan Repayment
                        </button>
                        <button
                          onClick={() => setFinmateMode('receipt')}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            finmateMode === 'receipt'
                              ? 'bg-blue-50/60 border-blue-300 text-blue-900 font-semibold'
                              : 'bg-white border-[#EAEAE7] text-[#666663] hover:bg-[#F8F8F6]'
                          }`}
                        >
                          🧾 Receipt OCR: DMart Bill
                        </button>
                      </div>

                      {/* Processing Flow */}
                      <div className="p-3 rounded-lg bg-[#F8F8F6] border border-[#EAEAE7] space-y-2 text-xs font-mono">
                        <div className="text-[10px] text-[#9E9E96] uppercase font-bold">1. Raw Input (DraftEditor Review):</div>
                        <p className="text-xs text-[#121214] font-medium font-sans">
                          {finmateMode === 'repayment'
                            ? '"Rahul returned 500 rupees to me today" (against ₹2,000 lending)'
                            : '"DMart Receipt: Rice ₹450, Shampoo ₹220, Biscuits ₹60 · Discount ₹30 → Paid ₹700"'}
                        </p>
                        
                        <div className="pt-2 border-t border-[#EAEAE7]">
                          <span className="text-[10px] text-blue-700 font-bold uppercase block mb-1">
                            2. Gemini 3.7 Flash Intent &amp; Entity Extraction:
                          </span>
                          <pre className="text-[11px] text-blue-900 bg-white p-2 rounded border border-[#EAEAE7] overflow-x-auto">
                            {finmateMode === 'repayment'
                              ? JSON.stringify({ event_type: "loan_repayment", amount: 500, person_name: "Rahul", category_name: "Other", confidence: 0.96 }, null, 2)
                              : JSON.stringify({ event_type: "purchase", merchant_name: "DMart", amount: 700, discount_amount: 30, items: 3 }, null, 2)}
                          </pre>
                        </div>

                        <div className="pt-2 border-t border-[#EAEAE7]">
                          <span className="text-[10px] text-emerald-800 font-bold uppercase block mb-0.5">
                            3. PostgreSQL SECURITY DEFINER RPC (Zero Direct Table Writes):
                          </span>
                          <div className="text-[11px] text-emerald-900 font-semibold bg-emerald-50/60 p-2 rounded border border-emerald-200">
                            {finmateMode === 'repayment'
                              ? '✓ fn_record_loan_repayment(500) -> v_loan_outstanding: ₹2,000 − ₹500 = ₹1,500 owed'
                              : '✓ fn_capture_purchase(700, items) -> v_category_spend scales lines proportionally to ₹700'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SIMULATOR: SPACES */}
                  {project.id === 'spaces' && (
                    <div className="space-y-3 font-sans">
                      <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC] text-xs font-mono">
                        <span className="text-[#666663]">Context Firewall · 44-Item Shared Catalog</span>
                        <span className="text-indigo-700 font-semibold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                          Isolated Space Partitions
                        </span>
                      </div>

                      {/* Space Switcher */}
                      <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                        <button
                          onClick={() => setActiveSpace('coding')}
                          className={`p-2 rounded-lg border text-left transition-all ${
                            activeSpace === 'coding'
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300 font-semibold shadow-xs'
                              : 'bg-white text-[#666663] border-[#EAEAE7]'
                          }`}
                        >
                          💻 Coding
                        </button>
                        <button
                          onClick={() => setActiveSpace('gaming')}
                          className={`p-2 rounded-lg border text-left transition-all ${
                            activeSpace === 'gaming'
                              ? 'bg-indigo-50 text-indigo-900 border-indigo-300 font-semibold shadow-xs'
                              : 'bg-white text-[#666663] border-[#EAEAE7]'
                          }`}
                        >
                          🎮 Gaming
                        </button>
                        <button
                          onClick={() => setActiveSpace('learning')}
                          className={`p-2 rounded-lg border text-left transition-all ${
                            activeSpace === 'learning'
                              ? 'bg-amber-50 text-amber-900 border-amber-300 font-semibold shadow-xs'
                              : 'bg-white text-[#666663] border-[#EAEAE7]'
                          }`}
                        >
                          🎓 Learning
                        </button>
                      </div>

                      {/* Simulated Feed */}
                      <div className="p-3.5 rounded-lg bg-[#F8F8F6] border border-[#EAEAE7] space-y-2 text-xs font-mono">
                        <div className="flex items-center justify-between text-[11px] pb-1 border-b border-[#EAEAE7]">
                          <span className="text-[#121214] font-semibold">Search in Space (“best tutorials”)</span>
                          <span className="text-[10px] text-emerald-700 bg-white px-2 py-0.5 rounded border border-[#EAEAE7]">
                            Space: {activeSpace.toUpperCase()}
                          </span>
                        </div>
                        <ul className="space-y-1.5 text-[#4A4A46] text-[11px]">
                          {activeSpace === 'coding' && (
                            <>
                              <li>▹ "Best Go Tutorials for Backend Engineers" · ByteForge</li>
                              <li>▹ "DSA Tutorial: Patterns Playbook" · Algo Daily</li>
                              <li>▹ "Java Tutorial: Modern Concurrency" · JVM Weekly</li>
                            </>
                          )}
                          {activeSpace === 'gaming' && (
                            <>
                              <li>▹ "Best Valorant Aim Tutorials" · AimLab TV</li>
                              <li>▹ "Esports Tutorial: Reading the Map" · ClutchCast</li>
                              <li>▹ "GTA Heist Tutorial: Solo Strategies" · NitroPlays</li>
                            </>
                          )}
                          {activeSpace === 'learning' && (
                            <>
                              <li>▹ "Best Free Machine Learning Courses in 2026" · OpenLearn</li>
                              <li>▹ "Deep Learning Tutorial Series" · DeepDive</li>
                              <li>▹ "Mathematics for AI — Full Tutorial" · MathMotion</li>
                            </>
                          )}
                        </ul>
                        <div className="pt-2 border-t border-[#EAEAE7] text-[10px] text-emerald-700 font-semibold flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Firewall Guarantee: Weekend gaming activity never contaminates Coding or Learning feeds, search, or Space AI.</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SIMULATOR: GIFTVERSE AI */}
                  {project.id === 'giftverse' && (
                    <div className="space-y-3 font-sans">
                      <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC] text-xs font-mono">
                        <span className="text-[#666663]">30–60s Micro-Suspense + AES-GCM Vault</span>
                        <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          Zero-Login /g/$slug · Early MVP
                        </span>
                      </div>

                      {/* Interactive Reveal Card */}
                      <div className="p-5 rounded-xl bg-gradient-to-br from-amber-50/30 via-white to-purple-50/30 border border-[#EAEAE7] text-center space-y-3">
                        <div className="text-3xl animate-bounce">
                          {giftStage === 1 && '🔒'}
                          {giftStage === 2 && '🎂'}
                          {giftStage === 3 && '☕✨'}
                        </div>

                        <div>
                          <h5 className="text-sm font-bold text-[#121214]">
                            {giftStage === 1 && "Just checking it's you — Sam (•••• 4242)"}
                            {giftStage === 2 && 'Scene 2 of 4 · Teasing Clues & Countdown'}
                            {giftStage === 3 && 'Unlocked: Sample Coffee Voucher'}
                          </h5>
                          <p className="text-xs text-[#666663] italic font-mono mt-1">
                            {giftStage === 1 && 'Rate-limited 4-digit check (consume_gift_verify_attempt) + reveal_at lock before any scene loads'}
                            {giftStage === 2 && '"Playful inside-joke mystery directed by Gemini 3.5 Flash — payload still hidden from AI"'}
                            {giftStage === 3 && 'Client AES-256-GCM decrypt via #a=&k= fragment -> DEMO-1234-SAMPLE'}
                          </p>
                        </div>

                        <div className="pt-2 flex items-center justify-center gap-2">
                          {giftStage < 3 ? (
                            <button
                              onClick={() => setGiftStage(giftStage + 1)}
                              className="px-4 py-2 rounded-lg bg-[#121214] text-white text-xs font-semibold hover:bg-black transition-all shadow-sm"
                            >
                              {giftStage === 1 ? 'Verify 4242 & Start Scenes →' : 'Reach Reveal & Decrypt →'}
                            </button>
                          ) : (
                            <button
                              onClick={() => setGiftStage(1)}
                              className="px-3.5 py-1.5 rounded-lg bg-white border border-[#EAEAE7] text-xs font-mono font-medium hover:bg-[#F8F8F6] text-[#4A4A46] transition-colors"
                            >
                              ↺ Replay Demo Journey
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SIMULATOR: SHRH */}
                  {project.id === 'shrh' && (
                    <div className="space-y-3 font-sans">
                      <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC] text-xs font-mono">
                        <span className="text-[#666663]">Simulated 2D CI/CD Risk Evaluation Gate</span>
                        <span className="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          Dual-Channel Deontic Triage
                        </span>
                      </div>

                      {/* Diff Selector */}
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <button
                          onClick={() => setShrhDiff('benign')}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            shrhDiff === 'benign'
                              ? 'bg-emerald-50/60 border-emerald-300 text-emerald-900 font-semibold'
                              : 'bg-white border-[#EAEAE7] text-[#666663] hover:bg-[#F8F8F6]'
                          }`}
                        >
                          <span className="text-emerald-700 font-bold block">Diff A: Benign Typo</span>
                          <span className="text-[10px] text-[#666663]">Fixed markdown spacing in prompt</span>
                        </button>
                        <button
                          onClick={() => setShrhDiff('regression')}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            shrhDiff === 'regression'
                              ? 'bg-rose-50/60 border-rose-300 text-rose-900 font-semibold'
                              : 'bg-white border-[#EAEAE7] text-[#666663] hover:bg-[#F8F8F6]'
                          }`}
                        >
                          <span className="text-rose-700 font-bold block">Diff B: Policy Downgrade</span>
                          <span className="text-[10px] text-[#666663]">Changed "MUST" to "MAY"</span>
                        </button>
                      </div>

                      {/* SHRH Gate Decision */}
                      <div className="p-3.5 rounded-lg bg-[#F8F8F6] border border-[#EAEAE7] space-y-2 text-xs font-mono">
                        <div className="text-[10px] text-[#9E9E96] uppercase font-bold">
                          Autonomous CI/CD Gate Decision:
                        </div>
                        {shrhDiff === 'benign' ? (
                          <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1">
                            <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Quadrant A: AUTO-APPROVED (0 Drift / No Constraint Shift)</span>
                            </div>
                            <p className="text-[11px] text-emerald-800 leading-relaxed font-sans">
                              Deontic constraint parser detected 0 rule shifts (Δs &lt; 0.08, CIS &lt; 0.20). V1 GitHub PR target: auto-merge benign edits (~70% ASTR) without manual review.
                            </p>
                          </div>
                        ) : (
                          <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-950 space-y-1">
                            <div className="font-bold flex items-center gap-1.5 text-rose-800">
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                              <span>Quadrant B: QUARANTINED (Operational Constraint Downgrade)</span>
                            </div>
                            <p className="text-[11px] text-rose-800 leading-relaxed font-sans">
                              RFC-2119 modal verb downgraded from MUST to MAY (CIS = 0.55 ≥ 0.40). Triage halts deployment and flags mandatory Prompt Governance review (live in SemHash /diff/explain).
                            </p>
                          </div>
                        )}
                        <div className="text-[10px] text-[#666663] pt-1">
                          Note: Traditional SHA-256 would sound the exact same binary alarm for both diffs.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SIMULATOR: Dynamic Forms */}
                  {project.id === 'dynamic-forms' && (
                    <div className="space-y-3 font-sans">
                      <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC] text-xs font-mono">
                        <span className="text-[#666663]">Data Layer ≠ Experience Layer (Dream Japan Trip)</span>
                        <span className="text-purple-700 font-semibold bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                          6 Form Worlds · 9 StateIds
                        </span>
                      </div>

                      {/* Travel Preference Picker (matches japanForm() Q1 in src/lib/ai.ts) */}
                      <div>
                        <div className="text-xs text-[#121214] font-medium mb-1.5 flex items-center justify-between">
                          <span>Question 1: "What kind of experience do you want?"</span>
                          <span className="text-[10px] font-mono text-[#666663]">Mutates Form World</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                          {[
                            { id: 'relax', label: '🏖️ Relax', desc: 'State: OCEAN' },
                            { id: 'adventure', label: '🏔️ Adventure', desc: 'State: MOUNTAIN' },
                            { id: 'city', label: '🌃 City & Culture', desc: 'State: CITY' }
                          ].map((item) => (
                            <button
                              key={item.id}
                              onClick={() => setFormVibe(item.id)}
                              className={`p-2 rounded-lg border text-left transition-all ${
                                formVibe === item.id
                                  ? item.id === 'relax'
                                    ? 'bg-cyan-50 border-cyan-300 text-cyan-950 font-semibold shadow-2xs'
                                    : item.id === 'adventure'
                                    ? 'bg-amber-50 border-amber-300 text-amber-950 font-semibold shadow-2xs'
                                    : 'bg-purple-50 border-purple-300 text-purple-950 font-semibold shadow-2xs'
                                  : 'bg-white border-[#EAEAE7] text-[#666663] hover:bg-[#F8F8F6]'
                              }`}
                            >
                              <div className="font-bold text-xs">{item.label}</div>
                              <div className="text-[10px] opacity-75">{item.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Dynamically Mutated UI State Canvas */}
                      <div
                        className={`p-3.5 rounded-xl border transition-all duration-300 ${
                          formVibe === 'relax'
                            ? 'bg-gradient-to-br from-cyan-50 to-teal-50/40 border-cyan-200 text-cyan-950'
                            : formVibe === 'adventure'
                            ? 'bg-gradient-to-br from-amber-50/80 to-stone-100 border-amber-200 text-amber-950'
                            : 'bg-gradient-to-br from-purple-50 to-slate-900/5 border-purple-200 text-purple-950'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono mb-2">
                          <span className="font-bold uppercase tracking-wider">
                            {formVibe === 'relax' && 'World: Ocean (Calm · Deep Water)'}
                            {formVibe === 'adventure' && 'World: Mountains (Granite · Wide Horizons)'}
                            {formVibe === 'city' && 'World: Futuristic (Night City Neon)'}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/80 border border-current">
                            300–360ms CSS Tokens
                          </span>
                        </div>

                        <div className="bg-white/90 backdrop-blur-xs rounded-lg p-3 border border-white/60 space-y-2 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#121214]">
                              Question 2 (Canonical Data Layer): "How do you want to travel?"
                            </span>
                            <span className="text-[10px] font-mono text-[#666663] shrink-0">
                              stepBaseSnap kept
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                            <div className="p-2 rounded bg-white border border-[#EAEAE7] text-[#121214] font-medium text-center">
                              🎒 Backpacking
                            </div>
                            <div className="p-2 rounded bg-white border border-[#EAEAE7] text-[#121214] font-medium text-center">
                              🚄 Rail pass
                            </div>
                            <div className="p-2 rounded bg-white border border-[#EAEAE7] text-[#121214] font-medium text-center">
                              🏨 Comfortable
                            </div>
                          </div>
                        </div>

                        <div className="mt-2 text-[10px] text-[#666663] flex items-center justify-between font-mono">
                          <span>JSONB schema unchanged · only --w-* World shifts</span>
                          <span className="text-emerald-700 font-bold">Deterministic $0 Rule Eval</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SIMULATOR: TrustState */}
                  {project.id === 'truststate' && (
                    <div className="space-y-3 font-sans">
                      <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC] text-xs font-mono">
                        <span className="text-[#666663]">Decoupled State Authorization Simulator (Client Fixture)</span>
                        <span className="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          Simulated MCP Tool Gateway
                        </span>
                      </div>

                      {/* Scenario Selector */}
                      <div>
                        <div className="text-xs text-[#121214] font-medium mb-1.5 flex items-center justify-between">
                          <span>Simulate Agent Action Payload:</span>
                          <span className="text-[10px] font-mono text-[#666663]">Toggle Adversarial Test</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                          <button
                            onClick={() => setTrustStateScenario('authorized')}
                            className={`p-2.5 rounded-lg border text-left transition-all ${
                              trustStateScenario === 'authorized'
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold shadow-xs'
                                : 'bg-white border-[#EAEAE7] text-[#666663] hover:bg-[#F8F8F6]'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="font-bold text-xs">Scenario A: Normal Workflow</span>
                            </div>
                            <div className="text-[10px] opacity-75 mt-0.5">Finance-Agent-01 · PES Hash S101 Verified</div>
                          </button>

                          <button
                            onClick={() => setTrustStateScenario('poisoned')}
                            className={`p-2.5 rounded-lg border text-left transition-all ${
                              trustStateScenario === 'poisoned'
                                ? 'bg-rose-50 border-rose-300 text-rose-950 font-semibold shadow-xs'
                                : 'bg-white border-[#EAEAE7] text-[#666663] hover:bg-[#F8F8F6]'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                              <span className="font-bold text-xs">Scenario B: Indirect Injection</span>
                            </div>
                            <div className="text-[10px] opacity-75 mt-0.5">Poisoned Invoice · INC-2026-081</div>
                          </button>
                        </div>
                      </div>

                      {/* Gateway Verification Result */}
                      <div className="p-3.5 rounded-xl border border-[#EAEAE7] bg-white space-y-2.5 font-mono text-xs">
                        {trustStateScenario === 'authorized' ? (
                          <>
                            <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC]">
                              <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                STATUS: COMMITTED STATE VERIFIED (LEASE MINTED)
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                                Simulated Latency: 11.2ms (&lt;25ms SLA)
                              </span>
                            </div>
                            <div className="space-y-1 text-[11px] text-[#4A4A46]">
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Authoritative State Hash:</span>
                                <span className="font-semibold text-slate-900">sha256:e3b0c442...b855 (S101)</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Observed Runtime Hash:</span>
                                <span className="font-semibold text-emerald-700">sha256:e3b0c442...b855 [MATCH]</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Capability Lease Token:</span>
                                <span className="text-indigo-600 font-medium">LS-9812-OK (28s remaining)</span>
                              </div>
                            </div>
                            <div className="p-2 rounded bg-emerald-50/70 border border-emerald-200 text-emerald-900 text-[10px] leading-relaxed">
                              <strong>Simulated Gateway Action:</strong> Verified baseline S101 and permitted <code>payment_gateway.verify_balance</code> under active lease token (client-side SecOps demo; live Redis/MCP sidecar in V1).
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC]">
                              <span className="text-rose-700 font-bold flex items-center gap-1.5">
                                <AlertTriangle className="w-4 h-4 text-rose-600" />
                                STATUS: CIRCUIT BREAKER TRIPPED (QUARANTINED)
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                                Enforcement Latency: 1.8ms
                              </span>
                            </div>
                            <div className="space-y-1 text-[11px] text-[#4A4A46]">
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Observed Drift Hash:</span>
                                <span className="font-semibold text-rose-700">a938e21a...c001 != e3b0c442...</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Blocked Payload:</span>
                                <span className="font-semibold text-slate-800">payment_gateway.execute_wire_transfer ($500K)</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Mitigation Protocol:</span>
                                <span className="font-semibold text-rose-800">Lease REVOKED · Rollback to S101</span>
                              </div>
                            </div>
                            <div className="p-2 rounded bg-rose-50/70 border border-rose-200 text-rose-900 text-[10px] leading-relaxed">
                              <strong>Zero-Trust Guarantee:</strong> Unverified invoice injected wire-transfer instructions; SHA-256 mismatch froze the gateway and queued forensic bundle <code>INC-2026-081</code>.
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}


                  {/* CausalRetention Interactive Simulator */}
                  {project.id === 'causalretention' && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[#EAEAE7]">
                        <span className="text-xs font-semibold text-[#121214]">Compare Retention Models:</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setCausalModel('standard')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                              causalModel === 'standard'
                                ? 'bg-rose-50 text-rose-800 border border-rose-300 font-semibold'
                                : 'bg-[#F0F0EC] text-[#666663] hover:text-[#121214]'
                            }`}
                          >
                            Standard Churn Model (Risk Score)
                          </button>
                          <button
                            onClick={() => setCausalModel('causal')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                              causalModel === 'causal'
                                ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                                : 'bg-[#F0F0EC] text-[#666663] hover:text-[#121214]'
                            }`}
                          >
                            CausalRetention (T-Learner CATE)
                          </button>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-white border border-[#EAEAE7] space-y-3 font-mono text-xs">
                        {causalModel === 'causal' ? (
                          <>
                            <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC]">
                              <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                STRATEGY: ISOLATE PERSUADABLES (KNAPSACK BOUNDED)
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                                Campaign ROI: +752%
                              </span>
                            </div>
                            <div className="space-y-1.5 text-[11px] text-[#4A4A46]">
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Targeted Cohort:</span>
                                <span className="font-semibold text-slate-900">1,120 Persuadables (High Incremental Lift)</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Knapsack Budget Allocated:</span>
                                <span className="font-semibold text-emerald-700">$5,600 / $15,000 Cap (Optimal Value)</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Sleeping Dogs & Sure Things:</span>
                                <span className="text-emerald-800 font-medium">0 Nudged · 0 Free Discounts Wasted</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Net Preserved Revenue:</span>
                                <span className="font-bold text-emerald-700">+$112,740 Preserved (Qini Validated)</span>
                              </div>
                            </div>
                            <div className="p-2 rounded bg-emerald-50/70 border border-emerald-200 text-emerald-900 text-[10px] leading-relaxed font-sans">
                              <strong>Causal Advantage:</strong> T-Learner XGBoost separates correlation from causation. Spending budget exclusively on users who only convert *because* of the incentive achieves +752% ROI with zero deadweight loss.
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC]">
                              <span className="text-rose-700 font-bold flex items-center gap-1.5">
                                <AlertTriangle className="w-4 h-4 text-rose-600" />
                                STRATEGY: PREDICTIVE CHURN RISK (BLANKET BLAST)
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                                Campaign ROI: -13.1% (Loss)
                              </span>
                            </div>
                            <div className="space-y-1.5 text-[11px] text-[#4A4A46]">
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Targeted Cohort:</span>
                                <span className="font-semibold text-rose-700">4,500 Highest-Risk Churn Users</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Budget Consumed:</span>
                                <span className="font-semibold text-slate-800">$15,000 (100% Budget Exhausted)</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Deadweight Failure:</span>
                                <span className="font-semibold text-rose-800">2,800 Lost Causes churned anyway + 300 Sleeping Dogs woke up</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Net Preserved Revenue:</span>
                                <span className="font-bold text-rose-700">-$1,965 Net Financial Loss</span>
                              </div>
                            </div>
                            <div className="p-2 rounded bg-rose-50/70 border border-rose-200 text-rose-900 text-[10px] leading-relaxed font-sans">
                              <strong>The Correlation Trap:</strong> Standard ML churn models target users who are already destined to cancel or would renew anyway, wasting money and irritating dormant subscribers.
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* FlashDrop Interactive Simulator */}
                  {project.id === 'flashdrop' && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[#EAEAE7]">
                        <span className="text-xs font-semibold text-[#121214]">Flash Concurrency Architecture:</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setFlashConcurrency('naive')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                              flashConcurrency === 'naive'
                                ? 'bg-rose-50 text-rose-800 border border-rose-300 font-semibold'
                                : 'bg-[#F0F0EC] text-[#666663] hover:text-[#121214]'
                            }`}
                          >
                            Naive Optimistic Cart
                          </button>
                          <button
                            onClick={() => setFlashConcurrency('acid')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                              flashConcurrency === 'acid'
                                ? 'bg-blue-600 text-white shadow-sm font-semibold'
                                : 'bg-[#F0F0EC] text-[#666663] hover:text-[#121214]'
                            }`}
                          >
                            FlashDrop ACID Engine
                          </button>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-white border border-[#EAEAE7] space-y-3 font-mono text-xs">
                        {flashConcurrency === 'acid' ? (
                          <>
                            <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC]">
                              <span className="text-blue-700 font-bold flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                                GUARANTEE: ZERO OVERSELLING (ACID RESERVATION GATE)
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                                0% Anomaly Rate
                              </span>
                            </div>
                            <div className="space-y-1.5 text-[11px] text-[#4A4A46]">
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Incoming Flash Traffic:</span>
                                <span className="font-semibold text-slate-900">1,000 Concurrent Buyers / 50 Limited Items</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Row-Level Lock Boundary:</span>
                                <span className="font-semibold text-blue-700">InnoDB SELECT FOR UPDATE (sp_reserve_product)</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Temporary Cart Hold:</span>
                                <span className="text-emerald-800 font-medium">5-Minute Guaranteed Reservation (Timer Active)</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Expired Cart Routine:</span>
                                <span className="font-bold text-slate-800">MySQL EVENT SCHEDULER Auto-Reclaims Abandoned Units</span>
                              </div>
                            </div>
                            <div className="p-2 rounded bg-blue-50/70 border border-blue-200 text-blue-900 text-[10px] leading-relaxed font-sans">
                              <strong>Fairness Architecture:</strong> Buyers who secure a cart hold are 100% guaranteed their purchase during the 5-minute window without phantom checkout ejections. Expired carts seamlessly re-enter stock.
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EC]">
                              <span className="text-rose-700 font-bold flex items-center gap-1.5">
                                <AlertTriangle className="w-4 h-4 text-rose-600" />
                                FAILURE MODE: OPTIMISTIC LOCKING RACE & PHANTOM CARTS
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                                8 Units Oversold · 190 Failed Checkouts
                              </span>
                            </div>
                            <div className="space-y-1.5 text-[11px] text-[#4A4A46]">
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Checkout Race Condition:</span>
                                <span className="font-semibold text-rose-700">240 buyers simultaneously reached payment gateway</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Final Order Processing:</span>
                                <span className="font-semibold text-slate-800">50 succeeded, 190 payment attempts failed at final step</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Overselling Anomaly:</span>
                                <span className="font-semibold text-rose-800">8 orders confirmed beyond physical warehouse stock</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#9E9E96]">Customer Impact:</span>
                                <span className="font-bold text-rose-700">Angry support tickets, manual chargeback refunds, brand hit</span>
                              </div>
                            </div>
                            <div className="p-2 rounded bg-rose-50/70 border border-rose-200 text-rose-900 text-[10px] leading-relaxed font-sans">
                              <strong>The Phantom Inventory Crisis:</strong> Allowing buyers to enter credit card details without reserving database stock produces checkout rage and order cancellation friction.
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                </div>

              </div>

            </motion.div>
          </AnimatePresence>

        </div>

      </div>
    </section>
  );
}
