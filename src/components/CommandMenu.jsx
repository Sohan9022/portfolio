import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  ExternalLink, 
  ArrowUpRight, 
  FileText, 
  Mail, 
  Check, 
  Layers, 
  Terminal, 
  Database, 
  Sparkles, 
  Play, 
  ShieldCheck, 
  BookOpen, 
  Scale, 
  Compass, 
  X,
  Command,
  TrendingUp,
  Zap
} from 'lucide-react';
import { PROJECTS } from '../data/projectsData';

export default function CommandMenu({ isOpen, onClose, onOpenNova }) {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const email = 'sohangadewar9022@gmail.com';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onClose(!isOpen);
      } else if (e.key === 'Escape' && isOpen) {
        onClose(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      onClose(false);
    }, 1200);
  };

  const actions = [
    {
      group: 'Interactive AI Companion',
      items: [
        { 
          label: 'Ask Nova', 
          desc: 'Portfolio AI grounded in 8 live systems, 9 PRDs, trade-offs & role fit', 
          action: () => {
            onClose(false);
            if (onOpenNova) onOpenNova();
          }, 
          icon: Sparkles 
        }
      ]
    },
    {
      group: 'Live Systems, Prototypes & Engines',
      items: [
        { label: 'TrustState Control Plane', desc: 'Client-side 5-screen SecOps simulation: 3-Tier PES, Sandbox §11 & INC-2026-081 rollback (Stage 0 c0a727d on GitHub)', url: 'https://trust-state-qnkc9zvwy-sun-6b0b.vercel.app', icon: ShieldCheck, isExternal: true },
        { label: 'SHRH Triage Gate', desc: '11-view SemHash v4.1 console: SHA-256, 50d LSA + 2D constraint triage & 416-d image hash', url: 'https://sem-hash.vercel.app', icon: ShieldCheck, isExternal: true },
        { label: 'Project Sentinel', desc: 'Silent-by-default decision & drift detection agent', url: 'https://echo-sentinel-08.lovable.app', icon: Terminal, isExternal: true },
        { label: 'FinMate AI Voice Memory', desc: 'INR multimodal capture, 17 PostgreSQL RPCs, monthly budgets & zero-login /demo', url: 'https://tell-finmate-ai.lovable.app', icon: Database, isExternal: true },
        { label: 'Spaces Context Switch', desc: 'Context Firewall across Learning, Coding, Gaming & Music (9-route app + Content Player)', url: 'https://space-context-switch.lovable.app', icon: Layers, isExternal: true },
        { label: 'Dynamic Narrative Forms', desc: '6 Form Worlds, 9 States, 8 inputs & Supabase RLS (deterministic mockProvider MVP + /demo)', url: 'https://dynamic-narrative-forms.lovable.app', icon: Sparkles, isExternal: true },
        { label: 'GiftVerse Moments', desc: 'Gemini 3.5 Flash Director, AES-256-GCM #a=&k= links, 4-digit gate, /demo & OAuth /mcp', url: 'https://gift-verse-moments.lovable.app', icon: Play, isExternal: true },
        { label: 'Adaptive UX Framework Prototype', desc: 'Refine UPI app frontend interactive Figma sandbox', url: 'https://www.figma.com/make/PWbUyJaOpqKLsqVlDpJOdG/Refine-UPI-app-frontend?t=aZVJGio9dMWpELlU-1', icon: Play, isExternal: true },
        { label: 'CausalRetention Decision Engine', desc: 'Prescriptive uplift (CATE) & Knapsack budget optimization (+752% ROI)', url: 'https://causal-retention.streamlit.app', icon: TrendingUp, isExternal: true },
        { label: 'FlashDrop ACID Engine', desc: 'High-concurrency inventory platform with 0% overselling guarantee', url: 'https://github.com/Sohan9022/Flash-Drop', icon: Zap, isExternal: true },
      ]
    },
    {
      group: 'Notion PRDs & Specifications',
      items: [
        { label: 'TrustState PRD & Architecture', desc: 'v2.0 PRD: VPTE North Star, RFC 8785, client-side fixture scope & V1 LangGraph/MCP roadmap', url: 'https://app.notion.com/p/TrustState-3f253f22e2b0806b8cfbfa976db926d1?source=copy_link', icon: FileText, isExternal: true },
        { label: 'SHRH PRD', desc: 'Dual-channel 2D triage (Δs, CIS), exact thresholds (Δs ≥ 0.55 / CIS ≥ 0.40) & V1 CI/CD spec', url: 'https://app.notion.com/p/SHRH-3d553f22e2b08035b164f88ad01b17b2?source=copy_link', icon: FileText, isExternal: true },
        { label: 'Project Sentinel PRD', desc: 'Full Product Requirements & Decision Log', url: 'https://app.notion.com/p/PROJECT-SENTINEL-3d053f22e2b0800d891bd24a7f914c07?source=copy_link', icon: FileText, isExternal: true },
        { label: 'FinMate AI PRD', desc: 'Gemini 3.7 Flash parser, 17 PostgreSQL RPCs, budgets & provenance schema', url: 'https://app.notion.com/p/FINMATE-AI-3d053f22e2b080479a82e50becf237f2?source=copy_link', icon: FileText, isExternal: true },
        { label: 'Spaces PRD', desc: 'Contextual Personalization, WRCS Metrics & Context Firewall Spec', url: 'https://app.notion.com/p/SPACES-3ce53f22e2b0805db12ef30ed696c7b5?source=copy_link', icon: FileText, isExternal: true },
        { label: 'Dynamic Forms PRD', desc: 'Data vs. Experience Layer, 6 Form Worlds, QCR NSM & live audit', url: 'https://app.notion.com/p/DYNAMIC-FORMS-3d053f22e2b080ee849ce455ae22c3a8?source=copy_link', icon: FileText, isExternal: true },
        { label: 'GiftVerse PRD', desc: 'AI Director, AES-256-GCM fragment isolation, CGE metric & MCP spec', url: 'https://app.notion.com/p/GIFTVVERSE-3d053f22e2b0804b8b90cf6da95b931f?source=copy_link', icon: FileText, isExternal: true },
        { label: 'AI Asana Analyst PRD', desc: 'Edge CV vs. Asynchronous GenAI for posture analytics', url: 'https://app.notion.com/p/AI-ASANA-ANALYST-3ed53f22e2b080aebdd9ec74e5845aba?source=copy_link', icon: FileText, isExternal: true },
        { label: 'CausalRetention Notion PRD', desc: 'Prescriptive uplift (CATE), T-Learner XGBoost & Knapsack budget solver', url: 'https://app.notion.com/p/CausalRetention-3fa53f22e2b0808799fbe22b71014f30?source=copy_link', icon: FileText, isExternal: true },
        { label: 'FlashDrop Architecture Notes', desc: 'Database blueprint, InnoDB row locking, 3NF ACID schema & MySQL events', url: 'https://app.notion.com/p/Flash-Drop-3f353f22e2b08003a2cec7bf2797aa07?source=copy_link', icon: FileText, isExternal: true }
      ]
    },
    {
      group: 'Portfolio Deep Dives',
      items: [
        { label: 'Sentinel 8-Step PM Journey', desc: 'Step-by-step discovery to V1 execution breakdown', url: '#case-study', icon: Terminal, isExternal: false },
        { label: 'ElevenLabs Teardown', desc: 'Why async dubbing fails in conversational turn-taking', url: '#teardowns', icon: Sparkles, isExternal: false },
        { label: 'Adaptive UX Framework', desc: 'Zero-risk practice sandbox & vernacular visual affordances', url: '#research', icon: BookOpen, isExternal: false },
        { label: 'Decision Log & Trade-offs', desc: 'Why I chose what I chose across all products', url: '#decisions', icon: Scale, isExternal: false },
        { label: 'Product Thinking Principles', desc: '01 Problem to 05 Evidence-driven shipping', url: '#thinking', icon: Compass, isExternal: false }
      ]
    },
    {
      group: 'Resume & Contact',
      items: [
        { label: 'View / Download Resume (PDF)', desc: 'Calibrated 1-page APM resume (PDF format)', url: '/Sohan_Gadewar_Resume.pdf', icon: FileText, isExternal: true },
        { label: 'Download Resume (.docx)', desc: 'Calibrated 1-page APM resume (Word format)', url: '/Sohan_Gadewar_Resume.docx', icon: FileText, isDownload: true },
        { label: 'Copy Direct Email', desc: email, action: handleCopyEmail, icon: copied ? Check : Mail }
      ]
    }
  ];

  const filteredGroups = actions.map(group => ({
    ...group,
    items: group.items.filter(item => 
      item.label.toLowerCase().includes(query.toLowerCase()) || 
      item.desc.toLowerCase().includes(query.toLowerCase())
    )
  })).filter(group => group.items.length > 0);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-start justify-center pt-20 px-4 sm:px-6">
        
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onClose(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -10 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="relative w-full max-w-2xl bg-white border border-[#EAEAE7] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden z-10"
        >
          {/* Search Header */}
          <div className="flex items-center gap-3 px-5 py-3.5 border-b border-[#F0F0EC] bg-[#FBFBFA]">
            <Search className="w-4 h-4 text-[#9E9E96] shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder="Jump to prototype, PRD, case study, or research..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-sm text-[#121214] placeholder-[#9E9E96] focus:outline-none"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[10px] text-[#9E9E96] bg-[#F1F1EE] border border-[#E5E5E0] px-1.5 py-0.5 rounded">
                ESC to close
              </span>
              <button 
                onClick={() => onClose(false)}
                className="p-1 rounded-md text-[#9E9E96] hover:text-[#121214] hover:bg-[#F1F1EE] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Results List */}
          <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
            {filteredGroups.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#9E9E96] font-mono">
                No matching product artifacts found for "{query}"
              </div>
            ) : (
              filteredGroups.map((group, gIdx) => (
                <div key={gIdx} className="space-y-1">
                  <div className="px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#9E9E96] font-semibold">
                    {group.group}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((item, iIdx) => {
                      const Icon = item.icon;

                      if (item.action) {
                        return (
                          <button
                            key={iIdx}
                            onClick={item.action}
                            className="w-full text-left flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F6F6F3] transition-colors group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-7 h-7 rounded-lg bg-[#F8F8F6] border border-[#EAEAE7] flex items-center justify-center text-[#4A4A46] group-hover:text-blue-700 group-hover:bg-blue-50 transition-colors">
                                <Icon className="w-3.5 h-3.5" />
                              </div>
                              <div>
                                <div className="text-xs font-semibold text-[#121214]">
                                  {item.label}
                                </div>
                                <div className="text-[11px] text-[#666663]">
                                  {item.desc}
                                </div>
                              </div>
                            </div>
                            <span className="font-mono text-[10px] text-blue-700 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                              {copied ? 'Copied!' : 'Click to copy'}
                            </span>
                          </button>
                        );
                      }

                      return (
                        <a
                          key={iIdx}
                          href={item.url}
                          target={item.isExternal ? '_blank' : undefined}
                          rel={item.isExternal ? 'noopener noreferrer' : undefined}
                          download={item.isDownload ? true : undefined}
                          onClick={() => {
                            if (!item.isExternal && !item.isDownload) {
                              onClose(false);
                            }
                          }}
                          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F6F6F3] transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-lg bg-[#F8F8F6] border border-[#EAEAE7] flex items-center justify-center text-[#4A4A46] group-hover:text-blue-700 group-hover:bg-blue-50 transition-colors">
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="text-xs font-semibold text-[#121214] flex items-center gap-1.5">
                                <span>{item.label}</span>
                                {item.isExternal && (
                                  <ArrowUpRight className="w-3 h-3 text-[#9E9E96] group-hover:text-[#121214] transition-colors" />
                                )}
                              </div>
                              <div className="text-[11px] text-[#666663]">
                                {item.desc}
                              </div>
                            </div>
                          </div>
                          <span className="font-mono text-[10px] text-[#9E9E96] group-hover:text-[#121214] transition-colors">
                            Jump →
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Bar */}
          <div className="px-5 py-2.5 bg-[#FBFBFA] border-t border-[#F0F0EC] flex items-center justify-between text-[11px] font-mono text-[#9E9E96]">
            <span>Sohan Gadewar · Product Dossier</span>
            <div className="flex items-center gap-3">
              <span>Press <kbd className="px-1 py-0.5 rounded bg-[#F1F1EE] border border-[#E5E5E0] text-[10px] text-[#666663]">⌘K</kbd> anywhere</span>
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
