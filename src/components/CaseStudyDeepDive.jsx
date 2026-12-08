import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Terminal, 
  ArrowUpRight, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  ShieldAlert, 
  Zap, 
  Layers, 
  Sparkles, 
  GitCommit, 
  Clock, 
  Database,
  ArrowRight,
  ShieldCheck,
  BellOff
} from 'lucide-react';

const SENTINEL_STEPS = [
  {
    step: '01',
    title: 'Problem Framing',
    subtitle: 'Where conversation diverges from source of truth',
    badge: 'Discovery',
    content: `Project context is distributed across meetings, chat, documents, and work trackers. A verbal update can be mistaken for a completed task, or a new architectural decision can quietly coexist with an obsolete one—leaving teams uncertain which facts are actually current and confirmed.`,
    artifactLabel: 'Core Hypothesis',
    artifact: '“The Said-vs-Confirmed Gap”: Sarah verbally reports “I’ve completed the database migration” in today’s discussion, while the confirmed task status in project memory remains Open.'
  },
  {
    step: '02',
    title: 'Competitive Positioning',
    subtitle: 'Why meeting capture and trackers miss the gap',
    badge: 'Positioning',
    content: `Meeting copilots (e.g., Read AI, Meet Gemini) optimize for passive capture, transcript recall, and unsolicited recaps—not canonical state, decision supersession, or linked architecture specs. Work trackers hold tickets, not cross-meeting rationale. Sentinel sits above both as a project-memory and state layer connecting decisions, task owners, and extracted documents.`,
    artifactLabel: 'Differentiation Thesis',
    artifact: 'Upstream capture tools remember what was said; Sentinel governs what is confirmed—linking decisions, assignees, and docs while leaving GitHub, Jira, and Linear in place.'
  },
  {
    step: '03',
    title: 'Product Principles',
    subtitle: 'The "Silent by Default" trust architecture',
    badge: 'Product Thesis',
    content: `Most AI bots act eagerly and guess. Sentinel enforces the opposite: silent by default—uncommitted discussion stays unsaved context until explicitly queried—and consequential state updates wait for explicit human confirmation rather than mutating canonical records from chatter.`,
    artifactLabel: 'Product Rule #1',
    artifact: 'Zero unprompted notifications and zero silent state changes. Reported claims stay isolated in reported_updates until confirmed.'
  },
  {
    step: '04',
    title: 'Scope & Non-Goals',
    subtitle: 'What we deliberately refused to build in MVP',
    badge: 'Scope & Non-Goals',
    content: `To validate the core behavioral loop without boiling the ocean, I cut multi-tenant auth, live OAuth webhooks, always-on meeting recording, and full Kanban boards. Simulated GitHub actions and document extraction demonstrate boundaries honestly without pretending integrations are live.`,
    artifactLabel: 'Explicit Non-Goals (MVP)',
    artifact: '❌ No always-on listening · ❌ No autonomous writes to source of truth · ❌ No Kanban replacement · ❌ No individual velocity surveillance.'
  },
  {
    step: '05',
    title: 'System & Data Model',
    subtitle: 'Structured relational state + non-destructive history',
    badge: 'System Design',
    content: `Built an 11-table Supabase PostgreSQL ledger separating memories (with Active → Superseded pointers), confirmed tasks, reported_updates, project_state, conflicts, memory_links, and append-only memory_events—paired with Gemini 3.5 Flash structured JSON planning via TanStack Start server functions.`,
    artifactLabel: 'Schema Invariant',
    artifact: 'Changing a decision marks the prior record superseded (superseded_by) and writes a timeline event—nothing is silently overwritten.'
  },
  {
    step: '06',
    title: 'Live Lovable Prototype',
    subtitle: '11-route interactive demo on a seeded FinTech App',
    badge: 'Prototyping',
    content: `Shipped a live working prototype (echo-sentinel-08.lovable.app) spanning Overview, Ask Sentinel (with unsaved Today's Discussion box, document extraction preview & 3 one-click scenarios), Project Memory with entity links, Commitments (assignees + Reported vs. Confirmed), Conflicts, State, Timeline, Documents, Integrations, and /case-study.`,
    artifactLabel: 'Prototype Boundary',
    artifact: 'Seeded FinTech App demo with real Gemini + Supabase persistence; document image OCR and GitHub issue creation are clearly labeled as demo simulations.'
  },
  {
    step: '07',
    title: 'Trust Guardrails & Audit',
    subtitle: 'Psychological safety & prototype gap transparency',
    badge: 'Guardrails',
    content: `To protect team trust, Sentinel audits project-state drift rather than developer velocity. Live prototype auditing also surfaced concrete V1 hardening items—such as enforcing confirmation parity on decision supersession, syncing project_state on supersession, and adding mobile drawer navigation.`,
    artifactLabel: 'Trust Guardrail',
    artifact: 'Reported ≠ Confirmed: verbal updates appear in a reviewable queue and require explicit confirmation ("Yes, apply it") before updating canonical state.'
  },
  {
    step: '08',
    title: 'Pilot Metrics & Next Steps',
    subtitle: 'Validating resolution speed and trust together',
    badge: 'Validation Plan',
    content: `Rather than claiming unmeasured stats from a seeded demo, the V1 validation plan pairs Weekly Verified Project Context Actions (VPCA) and Median Drift Resolution Time with strict trust guardrails (0 unauthorized state changes, false-positive conflict rate) across a 40-case golden eval, concierge pilot, and V1 low-friction ingestion (read-first GitHub/Slack/Linear connectors, push-to-talk capture, and a late-joiner state briefing).`,
    artifactLabel: 'Core APM Takeaway',
    artifact: 'Make trust the feature: knowing when an AI system should stay silent and ask for confirmation is as critical as its reasoning capability.'
  }
];

const DRIFT_SCENARIOS = [
  {
    id: 'migration-report',
    spoken: '“Sarah: I’ve completed the database migration.”',
    speaker: 'Today’s Discussion · Silent Context',
    actualState: 'Confirmed Task "Database Migration" (Sarah) = Open · Project State = In Progress',
    driftDetected: true,
    sentinelAction: 'Stayed silent until queried; surfaced Reported-vs-Confirmed prompt ("Yes, apply it" / "No, leave it").'
  },
  {
    id: 'api-verified',
    spoken: '“John finished the third-party payments API integration.”',
    speaker: 'Sprint Planning · Verified Record',
    actualState: 'Task "API Integration" (John) = Completed (Aug 21) · Linked to commitment memory',
    driftDetected: false,
    sentinelAction: 'Confirmed state aligns with memory. Zero unconfirmed discrepancies or open conflicts.'
  },
  {
    id: 'tomorrow-conflict',
    spoken: '“We’ll start the migration tomorrow.”',
    speaker: 'Today’s Discussion · Conflict Check',
    actualState: 'Confirmed Project State: Migration = Completed (after Sarah confirmation)',
    driftDetected: true,
    sentinelAction: 'Logged Project State Conflict (0.95 confidence) on /conflicts with Keep / Change / Ignore resolution.'
  }
];

export default function CaseStudyDeepDive() {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [activeDriftScenario, setActiveDriftScenario] = useState(DRIFT_SCENARIOS[0]);
  const currentStep = SENTINEL_STEPS[activeStepIndex];

  return (
    <section id="case-study" className="py-24 border-b border-[#EAEAE7] bg-[#FFFFFF]">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14 pb-6 border-b border-[#EAEAE7]">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono tracking-wider uppercase text-blue-700 font-semibold bg-blue-50 border border-blue-200/60 px-2.5 py-0.5 rounded-full">
                02 · CASE STUDY DEEP DIVE
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#121214]">
              The 8-step PM journey behind Project Sentinel.
            </h2>
          </div>
          <div className="flex items-center gap-2.5">
            <a
              href="https://echo-sentinel-08.lovable.app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#121214] text-white text-xs font-semibold hover:bg-black transition-colors shadow-xs"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Launch Live Prototype</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
            </a>
            <a
              href="https://app.notion.com/p/PROJECT-SENTINEL-3d053f22e2b0800d891bd24a7f914c07?source=copy_link"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F6F6F3] text-[#121214] border border-[#EAEAE7] text-xs font-medium hover:bg-[#EAEAE7] transition-colors"
            >
              <span>Notion PRD</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#666663]" />
            </a>
          </div>
        </div>

        {/* Step Progress & Navigation Bar */}
        <div className="space-y-3 mb-10">
          <div className="flex items-center justify-between text-xs font-mono text-[#666663]">
            <span>PM Process Timeline: Discovery → Insight → Architecture → Execution</span>
            <span className="text-blue-700 font-semibold">
              Step {currentStep.step} of 08 ({Math.round(((activeStepIndex + 1) / 8) * 100)}%)
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 p-1.5 rounded-xl bg-[#F6F6F3] border border-[#EAEAE7]">
            {SENTINEL_STEPS.map((s, idx) => {
              const isActive = idx === activeStepIndex;
              return (
                <button
                  key={s.step}
                  onClick={() => setActiveStepIndex(idx)}
                  className={`relative p-2 sm:p-2.5 rounded-lg text-center transition-colors ${
                    isActive
                      ? 'text-[#121214] font-semibold'
                      : 'text-[#666663] hover:text-[#121214]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeSentinelStep"
                      className="absolute inset-0 bg-white rounded-lg shadow-xs border border-[#D5D5CE]"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10 font-mono text-[10px] block text-[#9E9E96]">
                    {s.step}
                  </span>
                  <span className="relative z-10 text-[11px] font-semibold hidden md:inline truncate">
                    {s.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Step Content Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep.step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl bg-[#FBFBFA] border border-[#EAEAE7] p-6 sm:p-9 shadow-[0_2px_12px_rgba(0,0,0,0.02)] mb-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Narrative */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    Step {currentStep.step} of 08
                  </span>
                  <span className="text-xs font-mono text-[#666663]">·</span>
                  <span className="text-xs font-mono uppercase tracking-wider text-[#666663] font-semibold">
                    {currentStep.badge}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold text-[#121214] tracking-tight">
                  {currentStep.title}
                </h3>
                <p className="text-sm font-medium text-[#666663]">
                  {currentStep.subtitle}
                </p>

                <div className="pt-2 text-sm text-[#4A4A46] leading-relaxed">
                  {currentStep.content}
                </div>

                {/* Step Controls */}
                <div className="pt-4 flex items-center gap-3 text-xs">
                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveStepIndex(Math.max(0, activeStepIndex - 1))}
                    disabled={activeStepIndex === 0}
                    className="px-3.5 py-1.5 rounded-lg bg-white border border-[#EAEAE7] text-[#4A4A46] disabled:opacity-40 hover:bg-[#F6F6F3] shadow-xs transition-all"
                  >
                    ← Previous Step
                  </motion.button>
                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveStepIndex(Math.min(SENTINEL_STEPS.length - 1, activeStepIndex + 1))}
                    disabled={activeStepIndex === SENTINEL_STEPS.length - 1}
                    className="px-3.5 py-1.5 rounded-lg bg-[#121214] text-white disabled:opacity-40 hover:bg-black font-medium shadow-xs transition-all"
                  >
                    Next Step →
                  </motion.button>
                </div>
              </div>

              {/* Right Column: PM Artifact Callout */}
              <div className="lg:col-span-5 p-5 sm:p-6 rounded-xl bg-white border border-[#EAEAE7] space-y-3 shadow-xs">
                <span className="font-mono text-[11px] uppercase tracking-wider text-blue-700 font-semibold block pb-2 border-b border-[#F0F0EC]">
                  {currentStep.artifactLabel}
                </span>
                <div className="font-editorial italic text-base text-[#121214] leading-relaxed bg-[#F8F8F6] p-4 rounded-xl border border-[#EAEAE7]">
                  {currentStep.artifact}
                </div>
                <div className="text-[11px] text-[#666663] pt-1 font-mono">
                  From: Project Sentinel Product Requirement Document & Execution Log (2026)
                </div>
              </div>

            </div>
          </motion.div>
        </AnimatePresence>

        {/* Unique PM Idea: Interactive "Said-vs-Confirmed State Drift Simulator" */}
        <div className="rounded-2xl bg-white border border-[#E2E2DC] p-6 sm:p-8 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#F0F0EC]">
            <div className="flex items-center gap-2">
              <BellOff className="w-4 h-4 text-blue-700" />
              <h4 className="text-base font-bold text-[#121214] tracking-tight">
                Interactive PM Feature Simulator: "The Silent-by-Default State Engine"
              </h4>
            </div>
            <span className="text-xs font-mono text-[#666663]">
              Test how Sentinel resolves the Said-vs-Confirmed Gap
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {DRIFT_SCENARIOS.map((sc) => {
              const isSelected = activeDriftScenario.id === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => setActiveDriftScenario(sc)}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-[#FBFBFA] border-[#121214] shadow-xs ring-1 ring-[#121214]'
                      : 'bg-white border-[#EAEAE7] hover:border-[#D5D5CE]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[10px] uppercase font-bold text-[#9E9E96]">
                      {sc.speaker.split('·')[0]}
                    </span>
                    {sc.driftDetected ? (
                      <span className="font-mono text-[10px] text-rose-700 font-bold bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
                        Drift Flagged
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                        Reconciled
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-[#121214] line-clamp-2">
                    {sc.spoken}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Drift Inspection Terminal */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#111115] text-zinc-200 font-mono text-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800 text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5 text-zinc-300">
                <Terminal className="w-3.5 h-3.5 text-blue-400" />
                <span>SENTINEL TELEMETRY AUDIT</span>
              </span>
              <span>EVENT_ID: #{activeDriftScenario.id.toUpperCase()}-2026</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">
                  1. Reported Context (Today’s Discussion):
                </span>
                <p className="text-zinc-100 bg-zinc-900/80 p-2.5 rounded border border-zinc-800">
                  {activeDriftScenario.spoken}
                </p>
                <span className="text-[10px] text-zinc-400 block pt-0.5">
                  Source: {activeDriftScenario.speaker}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">
                  2. Confirmed Project State (PostgreSQL):
                </span>
                <p className="text-zinc-100 bg-zinc-900/80 p-2.5 rounded border border-zinc-800">
                  {activeDriftScenario.actualState}
                </p>
                <span className={`text-[10px] block pt-0.5 font-bold ${activeDriftScenario.driftDetected ? 'text-rose-400' : 'text-emerald-400'}`}>
                  Audit Verdict: {activeDriftScenario.driftDetected ? 'DISCREPANCY DETECTED' : 'STATE MATCH CONFIRMED'}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span className="text-zinc-300 font-semibold">Silent Guardrail:</span>
                <span>{activeDriftScenario.sentinelAction}</span>
              </span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
