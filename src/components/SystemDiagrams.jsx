import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Sparkles, 
  Database, 
  Layers, 
  ArrowRight, 
  Lock, 
  CheckCircle2, 
  AlertTriangle, 
  Eye, 
  EyeOff, 
  Cpu, 
  Radio, 
  GitPullRequest,
  Check,
  Activity
} from 'lucide-react';

function PipelineFlowBeam({ label = 'DATA THROUGHPUT PIPELINE' }) {
  return (
    <div className="relative w-full mb-3 hidden sm:block">
      <div className="flex items-center justify-between text-[9px] font-mono text-[#9E9E96] mb-1">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          {label}
        </span>
        <span className="text-blue-600 font-semibold text-[8px] uppercase tracking-wider">Deterministic Flow</span>
      </div>
      <div className="relative w-full h-[2px] bg-[#EAEAE7] rounded-full overflow-hidden">
        <motion.div
          className="h-full w-28 bg-gradient-to-r from-transparent via-blue-500 to-transparent"
          animate={{ x: ['-100%', '600%'] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
        />
      </div>
    </div>
  );
}

export default function SystemDiagram({ projectId }) {
  const [activeStep, setActiveStep] = useState(null);

  switch (projectId) {
    case 'giftverse':
      return (
        <div className="rounded-xl bg-[#F8F8F6] border border-[#EAEAE7] p-4 text-xs font-mono">
          <div className="flex items-center justify-between text-[11px] text-[#666663] mb-3 pb-2 border-b border-[#EAEAE7]">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-blue-600 animate-pulse" />
              SYSTEM LOGIC: REVEAL PACING & PAYLOAD ISOLATION
            </span>
            <span className="text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
              <Lock className="w-3 h-3" /> Encrypted Vault
            </span>
          </div>

          <PipelineFlowBeam label="30S DYNAMIC REVEAL & DECRYPTION FLOW" />

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 relative">
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">01. PROMPT</span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Sender Intent</div>
              <div className="text-[10px] text-[#666663] mt-0.5">Clues & Ambient Tone</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">02. PACING</span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">30s Suspense</div>
              <div className="text-[10px] text-[#666663] mt-0.5">Dynamic Reveal Journey</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-amber-50/40 border border-amber-300/80 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-amber-700 font-bold">03. CLIMAX</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
              </div>
              <div className="text-[11px] font-semibold text-amber-900">Decryption Gate</div>
              <div className="text-[10px] text-amber-700 mt-0.5">Key Released on Solve</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-emerald-50/40 border border-emerald-300/80 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-emerald-700 font-bold">04. PAYOFF</span>
                <Check className="w-3 h-3 text-emerald-600" />
              </div>
              <div className="text-[11px] font-semibold text-emerald-900">Gift Unboxed</div>
              <div className="text-[10px] text-emerald-700 mt-0.5">1-Click Instant Claim</div>
            </motion.div>
          </div>
        </div>
      );

    case 'spaces':
      return (
        <div className="rounded-xl bg-[#F8F8F6] border border-[#EAEAE7] p-4 text-xs font-mono">
          <div className="flex items-center justify-between text-[11px] text-[#666663] mb-3 pb-2 border-b border-[#EAEAE7]">
            <span className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-blue-600 animate-pulse" />
              SYSTEM LOGIC: CONTEXT FIREWALL &amp; SIGNAL PARTITIONING
            </span>
            <span className="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-200/60">
              1 Account · Isolated Contexts
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-3 rounded-lg bg-white border border-[#EAEAE7] hover:border-amber-300 transition-all"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-[#121214]">🎓 Learning Space</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                  Context Partition A
                </span>
              </div>
              <p className="text-[10px] text-[#666663] leading-relaxed">
                Signals: AI, Machine Learning, Math courses, study plans &amp; Space AI goal
              </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-3 rounded-lg bg-white border border-[#EAEAE7] hover:border-emerald-300 transition-all"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-[#121214]">💻 Coding Space</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                  Context Partition B
                </span>
              </div>
              <p className="text-[10px] text-[#666663] leading-relaxed">
                Signals: Go concurrency, System Design, DSA, Java &amp; Backend architecture
              </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-3 rounded-lg bg-white border border-[#EAEAE7] hover:border-indigo-300 transition-all"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-[#121214]">🎮 Gaming &amp; Music</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 font-semibold">
                  Zero Bleed to Work
                </span>
              </div>
              <p className="text-[10px] text-[#666663] leading-relaxed">
                Signals: Valorant, Esports, Indie &amp; Lo-Fi playlists (isolated from Coding/Learning)
              </p>
            </motion.div>
          </div>

          <div className="mt-3 text-[10px] text-center text-[#666663] pt-2 border-t border-[#EAEAE7] flex items-center justify-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Context Firewall scopes feed ranking, search, Space AI &amp; notifications by Space ID (pre-retrieval partition in V1).</span>
          </div>
        </div>
      );

    case 'finmate':
      return (
        <div className="rounded-xl bg-[#F8F8F6] border border-[#EAEAE7] p-4 text-xs font-mono">
          <div className="flex items-center justify-between text-[11px] text-[#666663] mb-3 pb-2 border-b border-[#EAEAE7]">
            <span className="flex items-center gap-1.5">
              <Database className="w-3 h-3 text-emerald-600 animate-pulse" />
              SYSTEM ARCHITECTURE: DUAL-PIPELINE CONSTRAINTS
            </span>
            <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
              Zero Math Hallucinations
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-3 rounded-lg bg-white border border-[#EAEAE7]"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-blue-700 font-bold uppercase">01. UNSTRUCTURED</span>
                <Radio className="w-3 h-3 text-blue-500 animate-pulse" />
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Voice & OCR Input</div>
              <p className="text-[10px] text-[#666663] mt-1 font-sans italic">"Lent $40 to Sarah for dinner"</p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-3 rounded-lg bg-white border border-[#EAEAE7]"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-purple-700 font-bold uppercase">02. LLM PARSER</span>
                <Cpu className="w-3 h-3 text-purple-500" />
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Entity Extraction (JSON)</div>
              <p className="text-[10px] text-[#666663] mt-1">amount: 40, to: 'Sarah', type: 'loan'</p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-300/80"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-emerald-700 font-bold uppercase">03. DETERMINISTIC SQL</span>
                <Check className="w-3 h-3 text-emerald-600" />
              </div>
              <div className="text-[11px] font-semibold text-emerald-900">PostgreSQL RPC Ledger</div>
              <p className="text-[10px] text-emerald-700 mt-1 font-semibold">100% Citation-backed total</p>
            </motion.div>
          </div>
        </div>
      );

    case 'sentinel':
      return (
        <div className="rounded-xl bg-[#F8F8F6] border border-[#EAEAE7] p-4 text-xs font-mono">
          <div className="flex items-center justify-between text-[11px] text-[#666663] mb-3 pb-2 border-b border-[#EAEAE7]">
            <span className="flex items-center gap-1.5">
              <EyeOff className="w-3 h-3 text-slate-600" />
              INTERACTION ARCHITECTURE: SILENT BY DEFAULT
            </span>
            <span className="text-slate-700 font-semibold bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              Query-Driven Only
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-3 rounded-lg bg-white border border-[#EAEAE7]"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96] font-bold">01. SILENT CONTEXT</span>
                <span className="flex items-center gap-0.5">
                  <span className="w-1 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                  <span className="w-1 h-3 bg-emerald-500 rounded-full animate-pulse delay-75"></span>
                  <span className="w-1 h-1.5 bg-emerald-400 rounded-full animate-pulse delay-150"></span>
                </span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Explicit Input & Notes</div>
              <p className="text-[10px] text-[#666663] mt-1">Holds unsaved discussion with zero unprompted pings</p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-3 rounded-lg bg-white border border-[#EAEAE7]"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96] font-bold">02. RELATIONAL STORE</span>
                <Lock className="w-3 h-3 text-slate-400" />
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">PostgreSQL Memory</div>
              <p className="text-[10px] text-[#666663] mt-1">Separates confirmed state, reported claims & history</p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-3 rounded-lg bg-blue-50/40 border border-blue-300/80"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-blue-700 font-bold">03. ON-DEMAND CHECK</span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
              </div>
              <div className="text-[11px] font-semibold text-blue-900">"Said vs Confirmed"</div>
              <p className="text-[10px] text-blue-700 mt-1 font-medium">Surfaces drift & requests confirmation when asked</p>
            </motion.div>
          </div>
        </div>
      );

    case 'shrh':
      return (
        <div className="rounded-xl bg-[#F8F8F6] border border-[#EAEAE7] p-4 text-xs font-mono">
          <div className="flex items-center justify-between text-[11px] text-[#666663] mb-3 pb-2 border-b border-[#EAEAE7]">
            <span className="flex items-center gap-1.5">
              <GitPullRequest className="w-3 h-3 text-blue-600 animate-pulse" />
              GOVERNANCE ENGINE: 4-QUADRANT TRIAGE GATE
            </span>
            <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
              Autonomous CI/CD Safety Gate
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200 transition-all cursor-default"
            >
              <div className="text-[10px] font-bold text-emerald-800 flex items-center justify-between">
                <span>QUADRANT A</span>
                <Check className="w-3 h-3 text-emerald-600" />
              </div>
              <div className="text-[11px] font-semibold text-emerald-950 mt-0.5">Auto-Approve</div>
              <div className="text-[9px] text-emerald-700 mt-1">Benign formatting & typos (zero review latency)</div>
            </motion.div>

            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200 transition-all cursor-default"
            >
              <div className="text-[10px] font-bold text-amber-800 flex items-center justify-between">
                <span>QUADRANT C</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              </div>
              <div className="text-[11px] font-semibold text-amber-950 mt-0.5">Triage Review</div>
              <div className="text-[9px] text-amber-700 mt-1">Topical semantic drift (prompt owner review)</div>
            </motion.div>

            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-2.5 rounded-lg bg-rose-50/60 border border-rose-200 transition-all cursor-default"
            >
              <div className="text-[10px] font-bold text-rose-800 flex items-center justify-between">
                <span>QUADRANT B</span>
                <AlertTriangle className="w-3 h-3 text-rose-600" />
              </div>
              <div className="text-[11px] font-semibold text-rose-950 mt-0.5">Quarantine</div>
              <div className="text-[9px] text-rose-700 mt-1">Constraint regressions (halt merge)</div>
            </motion.div>

            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-2.5 rounded-lg bg-rose-50/60 border border-rose-200 transition-all cursor-default"
            >
              <div className="text-[10px] font-bold text-rose-800 flex items-center justify-between">
                <span>QUADRANT D</span>
                <AlertTriangle className="w-3 h-3 text-rose-600" />
              </div>
              <div className="text-[11px] font-semibold text-rose-950 mt-0.5">Quarantine</div>
              <div className="text-[9px] text-rose-700 mt-1">High drift + security regressions</div>
            </motion.div>
          </div>
        </div>
      );

    case 'dynamic-forms':
      return (
        <div className="rounded-xl bg-[#F8F8F6] border border-[#EAEAE7] p-4 text-xs font-mono">
          <div className="flex items-center justify-between text-[11px] text-[#666663] mb-3 pb-2 border-b border-[#EAEAE7]">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-purple-600 animate-pulse" />
              SYSTEM LOGIC: REAL-TIME NARRATIVE MUTATION ENGINE
            </span>
            <span className="text-purple-700 font-semibold flex items-center gap-1 bg-purple-50 px-2 py-0.5 rounded border border-purple-200/60">
              <Sparkles className="w-3 h-3" /> Sub-400ms SLA
            </span>
          </div>

          <PipelineFlowBeam label="DYNAMIC FORM THEME &amp; BRANCHING PIPELINE" />

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 relative">
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">01. INPUT STREAM</span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Keystroke Telemetry</div>
              <div className="text-[10px] text-[#666663] mt-0.5">Tone &amp; Response Pacing</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">02. CLASSIFIER</span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Intent Engine</div>
              <div className="text-[10px] text-[#666663] mt-0.5">Persona &amp; Mood Inference</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-purple-50/40 border border-purple-300/80 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-purple-700 font-bold">03. UI MUTATION</span>
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"></span>
              </div>
              <div className="text-[11px] font-semibold text-purple-900">Dynamic Palette</div>
              <div className="text-[10px] text-purple-700 mt-0.5">&lt;400ms CSS Tokens</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-emerald-50/40 border border-emerald-300/80 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-emerald-700 font-bold">04. BRANCHING</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              </div>
              <div className="text-[11px] font-semibold text-emerald-900">Contextual Flow</div>
              <div className="text-[10px] text-emerald-700 mt-0.5">Next-Best Question World</div>
            </motion.div>
          </div>
        </div>
      );

    case 'truststate':
      return (
        <div className="rounded-xl bg-[#F8F8F6] border border-[#EAEAE7] p-4 text-xs font-mono">
          <div className="flex items-center justify-between text-[11px] text-[#666663] mb-3 pb-2 border-b border-[#EAEAE7]">
            <span className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-blue-600 animate-pulse" />
              SYSTEM LOGIC: ZERO-TRUST RUNTIME CONTROL PLANE & LEASE GATEWAY
            </span>
            <span className="text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
              <Lock className="w-3 h-3" /> &lt;25ms P95 SLA
            </span>
          </div>

          <PipelineFlowBeam label="ZERO-TRUST RUNTIME & LEASE VALIDATION FLOW" />

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 relative">
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">01. PROPOSAL</span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Agent Mutation</div>
              <div className="text-[10px] text-[#666663] mt-0.5">S100 → S101 Sandbox</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">02. INVARIANT GATE</span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">RFC 8785 Normalizer</div>
              <div className="text-[10px] text-[#666663] mt-0.5">SHA-256 Commit H101</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">03. LEASE ISSUANCE</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Signed Lease T_lease</div>
              <div className="text-[10px] text-[#666663] mt-0.5">&lt;3ms Local Sidecar Cache</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-emerald-700 font-bold">04. MCP GATEWAY</span>
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              </div>
              <div className="text-[11px] font-semibold text-emerald-950">Verified Tool Call</div>
              <div className="text-[10px] text-emerald-700 mt-0.5">Circuit breaker on drift</div>
            </motion.div>
          </div>
        </div>
      );

    case 'causalretention':
      return (
        <div className="rounded-xl bg-[#F8F8F6] border border-[#EAEAE7] p-4 text-xs font-mono">
          <div className="flex items-center justify-between text-[11px] text-[#666663] mb-3 pb-2 border-b border-[#EAEAE7]">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-blue-600 animate-pulse" />
              PRESCRIPTIVE ML PIPELINE: CATE ESTIMATION & KNAPSACK OPTIMIZATION
            </span>
            <span className="text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
              <CheckCircle2 className="w-3 h-3" /> +752% Campaign ROI
            </span>
          </div>

          <PipelineFlowBeam label="PRESCRIPTIVE CATE UPLIFT & BUDGET FLOW" />

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 relative">
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">01. COHORT INGESTION</span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Observational Stream</div>
              <div className="text-[10px] text-[#666663] mt-0.5">Feature & Treatment Matrix</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">02. T-LEARNER CATE</span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Two-Model XGBoost</div>
              <div className="text-[10px] text-[#666663] mt-0.5">Isolates Persuadables</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-amber-50/40 border border-amber-300/80 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-amber-700 font-bold">03. KNAPSACK SOLVER</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              </div>
              <div className="text-[11px] font-semibold text-amber-900">$15,000 Budget Cap</div>
              <div className="text-[10px] text-amber-700 mt-0.5">Optimal Value Allocation</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-emerald-700 font-bold">04. PRESERVED VALUE</span>
                <Check className="w-3 h-3 text-emerald-600" />
              </div>
              <div className="text-[11px] font-semibold text-emerald-950">+$112.7K Net Revenue</div>
              <div className="text-[10px] text-emerald-700 mt-0.5">Qini-Validated Lift</div>
            </motion.div>
          </div>
        </div>
      );

    case 'flashdrop':
      return (
        <div className="rounded-xl bg-[#F8F8F6] border border-[#EAEAE7] p-4 text-xs font-mono">
          <div className="flex items-center justify-between text-[11px] text-[#666663] mb-3 pb-2 border-b border-[#EAEAE7]">
            <span className="flex items-center gap-1.5">
              <Database className="w-3 h-3 text-blue-600 animate-pulse" />
              CONCURRENCY & CONSISTENCY PIPELINE: 0% OVERSELLING GUARANTEE
            </span>
            <span className="text-blue-700 font-semibold flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded border border-blue-200/60">
              <Lock className="w-3 h-3" /> InnoDB Pessimistic Lock
            </span>
          </div>

          <PipelineFlowBeam label="ACID CONCURRENCY & RESERVATION GATEWAY" />

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 relative">
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">01. TRAFFIC SURGE</span>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">Flash Release Race</div>
              <div className="text-[10px] text-[#666663] mt-0.5">Concurrent Buyer Claims</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-white border border-[#EAEAE7] transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#9E9E96]">02. ROW LOCK</span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              </div>
              <div className="text-[11px] font-semibold text-[#121214]">SELECT FOR UPDATE</div>
              <div className="text-[10px] text-[#666663] mt-0.5">ACID Inventory Gate</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-amber-50/40 border border-amber-300/80 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-amber-700 font-bold">03. 5-MIN CART HOLD</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              </div>
              <div className="text-[11px] font-semibold text-amber-900">sp_reserve_product</div>
              <div className="text-[10px] text-amber-700 mt-0.5">Protected Checkout Window</div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-emerald-700 font-bold">04. AUTO-RECLAIM / ORDER</span>
                <Check className="w-3 h-3 text-emerald-600" />
              </div>
              <div className="text-[11px] font-semibold text-emerald-950">Event Scheduler</div>
              <div className="text-[10px] text-emerald-700 mt-0.5">0% Oversell · Instant Restock</div>
            </motion.div>
          </div>
        </div>
      );

    default:
      return null;
  }
}
