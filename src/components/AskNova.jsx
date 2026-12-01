import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  ExternalLink,
  Compass,
  ShieldCheck,
  Terminal,
  Database,
  Copy,
  Check,
  Download,
  Layers,
  Activity,
  FileText,
  Code2,
  GraduationCap,
  Award,
  Zap,
  Target,
  BookOpen,
  Maximize2,
  Minimize2,
  ArrowRight,
  Slash,
  Paperclip,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { HOW_I_THINK } from '../data/projectsData';
import { parseUploadedDocument } from '../utils/documentParser';

const SLASH_COMMANDS = [
  { command: '/project', args: '<name>', desc: 'Architecture spec & live demo of any system', category: 'Projects', icon: Terminal, isRemote: true },
  { command: '/tradeoffs', args: '<project>', desc: 'Deliberate non-goals & counter-metrics', category: 'Projects', icon: ShieldCheck, isRemote: true },
  { command: '/schema', args: '<project>', desc: 'Database tables, RPCs & state transitions', category: 'Projects', icon: Database, isRemote: true },
  { command: '/eli5', args: '<project>', desc: 'Plain-English analogy with zero jargon', category: 'Projects', icon: Sparkles, isRemote: true },

  { command: '/principles', args: '[1-5]', desc: '5 core product principles (How I Think)', category: 'Strategy', icon: Compass, isLocal: true },
  { command: '/decisions', args: '<topic>', desc: 'Deep dive into architectural decision logs', category: 'Strategy', icon: ShieldCheck, isRemote: true },
  { command: '/rules', args: '', desc: 'Product invariant rules across my builds', category: 'Strategy', icon: Zap, isLocal: true },

  { command: '/teardown', args: '<product>', desc: 'System teardowns (ElevenLabs, Adaptive UX, Asana)', category: 'Analysis', icon: Layers, isRemote: true },

  { command: '/research', args: '<topic>', desc: 'Empirical UX research on Adaptive FinTech', category: 'Research', icon: Activity, isRemote: true },
  { command: '/patent', args: '', desc: 'South African Patent & Sandbox architecture', category: 'Research', icon: Award, isLocal: true },

  { command: '/fit', args: '<role, JD, or file>', desc: 'Check fit against a role, pasted JD, or uploaded PDF/DOCX', category: 'Recruiter', icon: Target, isRemote: true },
  { command: '/about', args: '', desc: 'Background (VIIT Pune, 8.97 CGPA, APM track)', category: 'Recruiter', icon: GraduationCap, isLocal: true },
  { command: '/skills', args: '', desc: 'Product strategy, discovery & technical toolkit', category: 'Recruiter', icon: Code2, isLocal: true },
  { command: '/credentials', args: '', desc: 'Hackathon honors (Top 16%, GHCI 25) & certs', category: 'Recruiter', icon: Award, isLocal: true },
  { command: '/resume', args: '', desc: 'Download 1-page APM resume (PDF & DOCX)', category: 'Recruiter', icon: FileText, isLocal: true },

  { command: '/status', args: '', desc: 'Directory of all 8 live apps & 9 Notion PRDs', category: 'Utilities', icon: Activity, isLocal: true },
  { command: '/export', args: '', desc: 'Export conversation brief as Markdown', category: 'Utilities', icon: Download, isLocal: true },
  { command: '/clear', args: '', desc: 'Reset conversation and start fresh', category: 'Utilities', icon: RotateCcw, isLocal: true },
];

const COMMAND_CATEGORIES = ['All', 'Projects', 'Strategy', 'Analysis', 'Research', 'Recruiter', 'Utilities'];

const FIT_ROLE_PRESETS = [
  { id: 'Google APM', label: 'Google APM' },
  { id: 'Anthropic PM', label: 'Anthropic PM' },
  { id: 'Stripe PM', label: 'Stripe PM' },
  { id: 'OpenAI PM', label: 'OpenAI PM' },
  { id: 'Linear PM', label: 'Linear PM' },
];

const PROJECT_KEYS = [
  { id: 'truststate', label: 'TrustState' },
  { id: 'sentinel', label: 'Project Sentinel' },
  { id: 'finmate', label: 'FinMate AI' },
  { id: 'spaces', label: 'Spaces' },
  { id: 'shrh', label: 'SHRH' },
  { id: 'dynamic-forms', label: 'Dynamic Forms' },
  { id: 'giftverse', label: 'GiftVerse' },
  { id: 'causalretention', label: 'CausalRetention' },
  { id: 'flashdrop', label: 'FlashDrop' },
  { id: 'asana-analyst', label: 'Asana Analyst' },
  { id: 'adaptive-ux', label: 'Adaptive UX' },
];

const STARTER_PROMPTS = [
  {
    icon: ShieldCheck,
    text: "Compare FinMate's SQL guardrails with TrustState's MCP leases",
  },
  {
    icon: Target,
    text: '/fit Google APM',
  },
  {
    icon: Terminal,
    text: "Why is Sentinel 'Silent-by-Default' & what are its counter-metrics?",
  },
  {
    icon: Sparkles,
    text: 'Explain your projects in simple words',
  }
];

const QUICK_CHIPS = [
  { label: '/fit Google APM', command: '/fit Google APM', run: true },
  { label: '/status', command: '/status', run: true },
  { label: '/about', command: '/about', run: true },
  { label: '/resume', command: '/resume', run: true },
  { label: '/tradeoffs', command: '/tradeoffs ', run: false },
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content: `Hi! I'm **Nova**, your interactive portfolio companion.\n\nAsk me anything about my shipped systems, PRDs, engineering trade-offs, or role fit — or type \`/\` for shortcuts.`,
  timestamp: new Date(),
  isWelcome: true,
};

function NovaAvatar({ sizeClass = 'w-8 h-8', showOnline = false, onlineBorder = 'border-white', ringClass = 'border-[#D5D5CE]' }) {
  return (
    <div className={`relative ${sizeClass} shrink-0`}>
      <div className={`w-full h-full rounded-full overflow-hidden border ${ringClass} bg-[#E0F2FE]`}>
        <img
          src="/nova-avatar.png"
          alt="Nova"
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            if (e.currentTarget.nextSibling) {
              e.currentTarget.nextSibling.style.display = 'flex';
            }
          }}
        />
        <div className="hidden w-full h-full bg-[#121214] items-center justify-center text-xs font-bold text-white">
          N
        </div>
      </div>
      {showOnline && (
        <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 ${onlineBorder}`} />
      )}
    </div>
  );
}

function FileNameChip({ name }) {
  const dotIdx = String(name || '').lastIndexOf('.');
  const stem = dotIdx > 0 ? name.slice(0, dotIdx) : name;
  const ext = dotIdx > 0 ? name.slice(dotIdx) : '';
  return (
    <span className="flex min-w-0 whitespace-nowrap">
      <span className="truncate">{stem}</span>
      {ext && <span className="shrink-0">{ext}</span>}
    </span>
  );
}

const STREAMING_PLACEHOLDERS = [
  "Ask about TrustState's zero-trust MCP leases...",
  "Compare FinMate's SQL math with Sentinel's memory...",
  'Upload a JD or type /fit Google APM...',
  'Why is Project Sentinel silent by default?',
  "Explain CausalRetention's +752% uplift ROI...",
  'Ask anything or type / for commands...',
];

function StreamingChatInput({
  inputRef,
  value,
  onChange,
  onKeyDown,
  onPaste,
  disabled,
  hasAttachment,
}) {
  const [promptIdx, setPromptIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMqChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMqChange);
    return () => mq.removeEventListener?.('change', onMqChange);
  }, []);

  const shouldAnimate = !reducedMotion && !value && !hasAttachment && !disabled;

  useEffect(() => {
    if (!shouldAnimate) return;
    const target = STREAMING_PLACEHOLDERS[promptIdx];
    let delay = isDeleting ? 20 : 38;

    if (!isDeleting && charIdx >= target.length) {
      delay = 1800;
    } else if (isDeleting && charIdx <= 0) {
      delay = 280;
    }

    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (charIdx < target.length) {
          setCharIdx((c) => c + 1);
        } else {
          setIsDeleting(true);
        }
      } else if (charIdx > 0) {
        setCharIdx((c) => c - 1);
      } else {
        setIsDeleting(false);
        setPromptIdx((idx) => (idx + 1) % STREAMING_PLACEHOLDERS.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [shouldAnimate, promptIdx, charIdx, isDeleting]);

  const activePlaceholder = hasAttachment
    ? 'Add a question or press Enter to check fit...'
    : reducedMotion || disabled
      ? 'Ask anything, upload JD/resume, or type / ...'
      : STREAMING_PLACEHOLDERS[promptIdx].slice(0, charIdx);

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      placeholder={activePlaceholder}
      aria-label="Ask Nova a question"
      disabled={disabled}
      className="flex-1 min-w-0 bg-transparent px-1.5 py-0.5 text-[13.5px] font-sans text-[#121214] placeholder-[#8E8E88] outline-none disabled:opacity-50"
    />
  );
}

export default function AskNova({ externalOpen, onExternalClose }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessageIndex, setStreamingMessageIndex] = useState(null);
  const [streamedText, setStreamedText] = useState('');
  const [loadingStatus, setLoadingStatus] = useState('Searching PRDs & system specs...');

  const [attachment, setAttachment] = useState(null);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [fileError, setFileError] = useState(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [selectedSlashIndex, setSelectedSlashIndex] = useState(0);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('All');
  const [copiedIndex, setCopiedIndex] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const launcherRef = useRef(null);
  const streamTimerRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (externalOpen) {
      setIsOpen(true);
    }
  }, [externalOpen]);

  const handleClose = () => {
    setIsOpen(false);
    if (onExternalClose) onExternalClose();
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      requestAnimationFrame(() => launcherRef.current?.focus());
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && (messages.length > 1 || isLoading)) {
      scrollToBottom();
    }
  }, [isOpen, messages, isLoading, streamedText]);

  // Global shortcuts: Alt+N / Cmd+J to toggle, Escape to close panel
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.altKey && e.key.toLowerCase() === 'n') || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j')) {
        e.preventDefault();
        setIsOpen((prev) => {
          const next = !prev;
          if (!next && onExternalClose) onExternalClose();
          return next;
        });
      } else if (!e.defaultPrevented && e.key === 'Escape' && isOpen && !inputValue.startsWith('/')) {
        e.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isOpen, inputValue, onExternalClose]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    };
  }, []);

  const streamResponse = (fullText, targetIndex) => {
    if (!fullText) return;
    const words = fullText.split(' ');
    let currentIndex = 0;
    setStreamingMessageIndex(targetIndex);
    setStreamedText('');

    if (streamTimerRef.current) clearInterval(streamTimerRef.current);

    streamTimerRef.current = setInterval(() => {
      if (currentIndex < words.length) {
        const nextChunkSize = currentIndex % 3 === 0 ? 2 : 1;
        const nextIndex = Math.min(currentIndex + nextChunkSize, words.length);
        setStreamedText(words.slice(0, nextIndex).join(' '));
        currentIndex = nextIndex;
      } else {
        clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
        setStreamingMessageIndex(null);
        setStreamedText('');
      }
    }, 14);
  };

  const isSlashActive = inputValue.startsWith('/');
  const slashQuery = isSlashActive ? inputValue.slice(1).toLowerCase().trim() : '';

  const filteredSlashCommands = SLASH_COMMANDS.filter((cmd) => {
    const matchesQuery =
      cmd.command.slice(1).includes(slashQuery) ||
      cmd.desc.toLowerCase().includes(slashQuery) ||
      cmd.category.toLowerCase().includes(slashQuery);
    const matchesCat = activeCategoryFilter === 'All' || cmd.category === activeCategoryFilter;
    return matchesQuery && matchesCat;
  });

  const isAwaitingProjectArg =
    isSlashActive &&
    ['/project', '/tradeoffs', '/schema', '/eli5'].some(
      (c) => inputValue.trim() === c || inputValue.trim() === `${c} `
    );
  const isAwaitingFitArg =
    isSlashActive && (inputValue.trim() === '/fit' || inputValue.trim() === '/fit ');

  const handleCopyMessage = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex((prev) => (prev === idx ? null : prev)), 1800);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  const handleClearChat = () => {
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setStreamingMessageIndex(null);
    setStreamedText('');
    setInputValue('');
    setAttachment(null);
    setFileError(null);
    setActiveCategoryFilter('All');
    setMessages([
      {
        ...INITIAL_MESSAGE,
        id: `reset-${Date.now()}`,
        content: `Conversation cleared. What would you like to explore next? Type \`/\` for shortcuts or ask any question.`,
        timestamp: new Date(),
      },
    ]);
  };

  const handleFileSelected = async (file) => {
    if (!file) return;
    setFileError(null);
    setIsParsingFile(true);
    try {
      const parsed = await parseUploadedDocument(file);
      setAttachment(parsed);
      requestAnimationFrame(() => inputRef.current?.focus());
    } catch (err) {
      setFileError(err?.message || 'Could not read that file. Please try a .pdf, .docx, .txt, or screenshot.');
    } finally {
      setIsParsingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerFilePicker = () => {
    setFileError(null);
    fileInputRef.current?.click();
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          handleFileSelected(file);
          break;
        }
      }
    }
  };

  // 100% Client-Side Local Command Execution (0 LLM Tokens)
  const executeLocalCommand = async (commandName, args) => {
    let content = '';

    switch (commandName) {
      case '/rules':
        content = `### 5 Core Product Invariants\n
1. **Deterministic calculation over LLM guessing when money is involved:** In **FinMate AI**, voice and receipt capture extract entities into JSON, while PostgreSQL stored procedures (RPCs) run 100% of financial math.
2. **Silent-by-default — zero unsolicited noise:** In **Project Sentinel**, the agent stays silent until queried, isolates reported updates from confirmed state, and waits for explicit human confirmation.
3. **Cryptographic capability lease over soft prompt guardrails:** In **TrustState**, autonomous agents require short-lived, signed lease tokens (SHA-256) before invoking privileged tools.
4. **Sub-millisecond triage over recursive LLM self-fixing:** In **SHRH**, CI/CD prompt drift is triaged deterministically (0.65ms) to prevent runaway auto-rewrite regressions.
5. **Real-time edge geometry (<40ms) over cloud vision:** In **AI Asana Analyst**, 33 3D landmarks and joint angles run locally on CPU at 25 FPS to protect live posture flow.`;
        break;

      case '/principles':
        if (args && parseInt(args, 10) >= 1 && parseInt(args, 10) <= 5) {
          const p = HOW_I_THINK[parseInt(args, 10) - 1];
          content = `### Principle ${p.number}: ${p.title}\n\n${p.principle}\n\n- **In practice:** ${p.detail}`;
        } else {
          content =
            `### 5 Product Principles (How I Think)\n\n` +
            HOW_I_THINK.map((p) => `**${p.number}. ${p.title}**\n${p.principle}`).join('\n\n');
        }
        break;

      case '/about':
        content = `### Sohan Gadewar — APM Candidate & Systems Builder
- **Education:** Vishwakarma Institute of Information Technology (VIIT), Pune · B.Tech in Information Technology · **CGPA: 8.97 / 10.0**
- **Focus:** Turning ambiguous product friction into validated software through discovery, architectural constraints, and rapid functional prototypes.
- **Portfolio Scope:** **8 live deployed systems**, **9 Notion PRDs**, plus an Adaptive UX Figma Sandbox and FlashDrop ACID Inventory Engine.
- **Problem Solving:** 400+ LeetCode, 210+ GeeksforGeeks.
- **Contact:** [sohangadewar9022@gmail.com](mailto:sohangadewar9022@gmail.com) · [LinkedIn](https://www.linkedin.com/in/sohan-gadewar-9644a530b/)`;
        break;

      case '/skills':
        content = `### Product & Technical Toolkit
- **Product Strategy & Sense:** PRD Writing, Jobs-to-be-Done (JTBD), RICE Prioritization, North Star & Counter-Metrics, Trade-off Analysis.
- **Discovery & UX:** User Interviews, Journey Mapping, Rapid Figma Prototyping, Usability Testing, Behavioral Loops.
- **Technical Fluency:** Java, Spring Boot, Python, SQL & PostgreSQL RPCs, ACID Concurrency, REST APIs, System Architecture.
- **AI Systems & Safety:** Causal ML (T-Learner / CATE), LLM Prompt Engineering, Multimodal Ingestion, MCP Leasing (TrustState), CI/CD Prompt Governance (SHRH).`;
        break;

      case '/credentials':
        content = `### Credentials & Honors
1. **India Innovates Hackathon — National Finalist:** Top ~1,000 of ~6,000+ teams nationwide (Top ~16%).
2. **GHCI 25 GenAI Hackathon — Round 2 Qualifier:** AnitaB.org India & Backbase national AI competition.
3. **Patent Filed — Multimodal AI Matching System:** South African Patent Office (2025) — 5-factor blind scoring engine.
4. **Product Management Masterclass Certified:** GeeksforGeeks certified in product lifecycle, discovery, and metrics.`;
        break;

      case '/resume':
        content = `### Resume — Sohan Gadewar (APM)
Calibrated 1-page Associate Product Manager resume covering system architectures, measurable outcomes, and product leadership.

- [Open PDF Resume](/Sohan_Gadewar_Resume.pdf)
- [Download DOCX Resume](/Sohan_Gadewar_Resume.docx)`;
        break;

      case '/patent':
        content = `### Patent & Adaptive UX Architecture
1. **South African Patent Office (2025):** AI-Powered Lost & Found Matching System using a 5-factor blind multimodal scoring engine (image vectors, text embeddings, geospatial proximity, timestamp decay, and contextual urgency).
2. **Adaptive UX Sandbox Architecture:** Dual-Mode Environment Controller pairing Live Production with a mirrored Practice Sandbox so first-time users build muscle memory with zero financial liability.
- [Open Interactive Figma Prototype](https://www.figma.com/make/PWbUyJaOpqKLsqVlDpJOdG/Refine-UPI-app-frontend?t=aZVJGio9dMWpELlU-1)`;
        break;

      case '/status':
        content = `### Portfolio Systems & PRDs Directory

**8 Live Deployed Systems:**
- **TrustState** (Vercel) · Zero-trust runtime control plane · [Live App](https://trust-state-qnkc9zvwy-sun-6b0b.vercel.app) · [PRD](https://app.notion.com/p/TrustState-3f253f22e2b0806b8cfbfa976db926d1?source=copy_link)
- **Project Sentinel** (Lovable) · Silent-by-default decision memory · [Live App](https://echo-sentinel-08.lovable.app) · [PRD](https://app.notion.com/p/PROJECT-SENTINEL-3d053f22e2b0800d891bd24a7f914c07?source=copy_link)
- **FinMate AI** (Lovable) · Voice expense memory & SQL RPCs · [Live App](https://tell-finmate-ai.lovable.app) · [PRD](https://app.notion.com/p/FINMATE-AI-3d053f22e2b080479a82e50becf237f2?source=copy_link)
- **Spaces** (Lovable) · Contextual personalization firewall · [Live App](https://space-context-switch.lovable.app) · [PRD](https://app.notion.com/p/SPACES-3ce53f22e2b0805db12ef30ed696c7b5?source=copy_link)
- **SHRH** (Vercel) · 2D prompt change triage gate · [Live App](https://sem-hash.vercel.app) · [PRD](https://app.notion.com/p/SHRH-3d553f22e2b08035b164f88ad01b17b2?source=copy_link)
- **Dynamic Forms** (Lovable) · Adaptive narrative form worlds · [Live App](https://dynamic-narrative-forms.lovable.app) · [PRD](https://app.notion.com/p/DYNAMIC-FORMS-3d053f22e2b080ee849ce455ae22c3a8?source=copy_link)
- **GiftVerse AI** (Lovable) · Micro-suspense digital unboxing · [Live App](https://gift-verse-moments.lovable.app) · [PRD](https://app.notion.com/p/GIFTVVERSE-3d053f22e2b0804b8b90cf6da95b931f?source=copy_link)
- **CausalRetention** (Streamlit) · CATE uplift & Knapsack engine · [Live App](https://causal-retention.streamlit.app) · [PRD](https://app.notion.com/p/CausalRetention-3fa53f22e2b0808799fbe22b71014f30?source=copy_link)

**9th Notion PRD + Architecture Engines:**
- **AI Asana Analyst** (Edge CV) · 9th Full Notion PRD · [PRD](https://app.notion.com/p/AI-ASANA-ANALYST-3ed53f22e2b080aebdd9ec74e5845aba?source=copy_link)
- **Adaptive UX Framework** (Figma) · Empirical HCI Sandbox · [Figma Prototype](https://www.figma.com/make/PWbUyJaOpqKLsqVlDpJOdG/Refine-UPI-app-frontend?t=aZVJGio9dMWpELlU-1)
- **FlashDrop** (Spring Boot / MySQL) · ACID inventory reservation engine · [GitHub Repo](https://github.com/Sohan9022/Flash-Drop) · [Notion Notes](https://app.notion.com/p/Flash-Drop-3f353f22e2b08003a2cec7bf2797aa07?source=copy_link)`;
        break;

      case '/export': {
        const transcriptText = messages
          .map((m) => `### ${m.role === 'user' ? 'Interviewer' : 'Nova'}:\n${m.content}\n`)
          .join('\n---\n\n');
        const exportDoc = `# Nova Portfolio Brief — Sohan Gadewar (APM Candidate)
Date: ${new Date().toLocaleDateString()}
Candidate: Sohan Gadewar (VIIT Pune, 8.97 CGPA)
Email: sohangadewar9022@gmail.com

---

${transcriptText}

---
*Exported from Sohan Gadewar's Portfolio*`;

        const blob = new Blob([exportDoc], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Sohan_Gadewar_Nova_Brief_${Date.now()}.md`;
        a.click();
        URL.revokeObjectURL(url);

        content = `Session brief exported! A Markdown summary of this conversation has been downloaded for easy sharing.`;
        break;
      }

      case '/clear':
        handleClearChat();
        return;

      default:
        content = `Command \`${commandName}\` recognized. Type \`/\` to browse all commands.`;
    }

    const newMessages = [
      ...messages,
      { id: `user-${Date.now()}`, role: 'user', content: `${commandName} ${args}`.trim(), timestamp: new Date() },
      { id: `asst-${Date.now() + 1}`, role: 'assistant', content, timestamp: new Date() },
    ];

    setMessages(newMessages);
    setInputValue('');
    streamResponse(content, newMessages.length - 1);
  };

  const handleSendMessage = async (textToSend) => {
    const activeAttachment = attachment;
    const rawInput = (textToSend !== undefined ? textToSend : inputValue).trim();
    const rawQuery = rawInput || (activeAttachment ? `/fit Check fit for ${activeAttachment.name}` : '');
    if ((!rawQuery && !activeAttachment) || isLoading || isParsingFile) return;

    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
      setStreamingMessageIndex(null);
      setStreamedText('');
    }

    if (rawQuery.startsWith('/') && !activeAttachment) {
      const parts = rawQuery.split(' ');
      const cmdName = parts[0].toLowerCase();
      const args = parts.slice(1).join(' ').trim();

      const matchedCmd = SLASH_COMMANDS.find((c) => c.command === cmdName);
      if (matchedCmd && matchedCmd.isLocal) {
        executeLocalCommand(cmdName, args);
        return;
      }
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: rawQuery,
      attachmentMeta: activeAttachment
        ? {
            name: activeAttachment.name,
            kind: activeAttachment.kind,
            wordCount: activeAttachment.wordCount,
            pageCount: activeAttachment.pageCount,
          }
        : null,
      timestamp: new Date(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputValue('');
    setAttachment(null);
    setFileError(null);
    setIsLoading(true);
    setLoadingStatus(
      activeAttachment
        ? `Analyzing ${activeAttachment.name} against portfolio PRDs...`
        : 'Searching PRDs & system specs...'
    );

    try {
      const prunedContext = newMessages.slice(-6);
      const response = await fetch('/api/ask-nova', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({
          messages: prunedContext.map((m) => ({ role: m.role, content: m.content })),
          command: rawQuery.startsWith('/') ? rawQuery.split(' ')[0] : null,
          attachment: activeAttachment
            ? {
                name: activeAttachment.name,
                mimeType: activeAttachment.mimeType,
                extractedText: activeAttachment.extractedText,
                base64Data: activeAttachment.base64Data,
              }
            : null,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let assistantCreated = false;
        const assistantIndex = newMessages.length;
        let accumulatedText = '';
        let metaPayload = { citations: [] };
        let currentEvent = 'message';

        const ensureAssistantBubble = () => {
          if (assistantCreated) return;
          assistantCreated = true;
          setIsLoading(false);
          setStreamingMessageIndex(assistantIndex);
          setMessages((prev) => [
            ...prev,
            {
              id: `asst-${Date.now()}`,
              role: 'assistant',
              content: '',
              timestamp: new Date(),
              citations: metaPayload.citations,
            },
          ]);
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) {
              currentEvent = 'message';
              continue;
            }
            if (line.startsWith('event:')) {
              currentEvent = line.slice(6).trim();
              continue;
            }
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;

            try {
              const payload = JSON.parse(jsonStr);
              if (currentEvent === 'meta') {
                metaPayload = { citations: payload.citations || [] };
                if (payload.retrieval?.chunksSelected) {
                  setLoadingStatus(`Found ${payload.retrieval.chunksSelected} relevant sections...`);
                }
              } else if (currentEvent === 'status') {
                setLoadingStatus('Drafting grounded response...');
              } else if (currentEvent === 'delta') {
                ensureAssistantBubble();
                accumulatedText += payload.text || '';
                setStreamedText(accumulatedText);
              } else if (currentEvent === 'done') {
                const finalContent =
                  payload.content || accumulatedText || "I couldn't process that response. Please try asking again!";
                const finalMessage = {
                  id: `asst-${Date.now()}`,
                  role: 'assistant',
                  content: finalContent,
                  timestamp: new Date(),
                  citations: payload.citations || metaPayload.citations,
                };

                if (!assistantCreated) {
                  assistantCreated = true;
                  setMessages((prev) => [...prev, finalMessage]);
                } else {
                  setMessages((prev) =>
                    prev.map((m, idx) => (idx === assistantIndex ? finalMessage : m))
                  );
                }
                setIsLoading(false);
                setStreamingMessageIndex(null);
                setStreamedText('');
              }
            } catch {
              // Ignore partial SSE JSON chunks
            }
          }
        }

        if (assistantCreated) {
          setStreamingMessageIndex(null);
          setStreamedText('');
        }
        setIsLoading(false);
      } else {
        const data = await response.json();
        const replyContent = data.content || "I couldn't process that response. Please try asking again!";
        const newAssistantIndex = newMessages.length;
        setMessages((prev) => [
          ...prev,
          {
            id: `asst-${Date.now()}`,
            role: 'assistant',
            content: replyContent,
            timestamp: new Date(),
            citations: data.citations || [],
          },
        ]);
        setIsLoading(false);
        streamResponse(replyContent, newAssistantIndex);
      }
    } catch (err) {
      console.error('Nova Query Error:', err);
      setStreamingMessageIndex(null);
      setStreamedText('');
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'I ran into a temporary connection issue. Please check your network or try again in a moment.',
          timestamp: new Date(),
        },
      ]);
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.nativeEvent?.isComposing || e.keyCode === 229) return;
    if (isSlashActive && filteredSlashCommands.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedSlashIndex((prev) => (prev + 1) % filteredSlashCommands.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedSlashIndex((prev) => (prev - 1 + filteredSlashCommands.length) % filteredSlashCommands.length);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const selected = filteredSlashCommands[selectedSlashIndex];
        if (selected) {
          if (selected.isLocal && !selected.args) {
            executeLocalCommand(selected.command, '');
          } else {
            setInputValue(`${selected.command} `);
          }
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setInputValue('');
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    }
  };

  const formatInlineStyles = (text) => {
    const tokenParts = String(text || '').split(
      /(\[[^\]]+\]\((?:https?:\/\/|mailto:|\/)[^\s)]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g
    );
    return tokenParts.map((tp, idx) => {
      const linkMatch = tp.match(/^\[([^\]]+)\]\(((?:https?:\/\/|mailto:|\/)[^\s)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isExternal = href.startsWith('http');
        return (
          <a
            key={idx}
            href={href}
            target={isExternal || href.endsWith('.pdf') ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            download={href.endsWith('.docx') ? true : undefined}
            className="inline-flex items-center gap-0.5 font-medium text-blue-700 hover:text-blue-900 underline decoration-blue-300 underline-offset-2 transition-colors"
          >
            <span>{label}</span>
            {isExternal && <ExternalLink className="w-2.5 h-2.5 inline shrink-0" />}
          </a>
        );
      }
      if (tp.startsWith('**') && tp.endsWith('**')) {
        return <strong key={idx} className="font-semibold text-[#121214]">{tp.slice(2, -2)}</strong>;
      }
      if (tp.startsWith('*') && tp.endsWith('*') && tp.length > 2) {
        return <em key={idx} className="italic text-[#2A2A28]">{tp.slice(1, -1)}</em>;
      }
      if (tp.startsWith('`') && tp.endsWith('`')) {
        return (
          <code key={idx} className="px-1.5 py-0.5 rounded-md bg-[#F0F0EC] text-[#121214] font-mono text-[12px]">
            {tp.slice(1, -1)}
          </code>
        );
      }
      return tp;
    });
  };

  // Semantic Markdown Renderer
  const renderFormattedContent = (content, isStreamingNow = false) => {
    const rawLines = String(content || '').split(/\r?\n/);
    const elements = [];
    let i = 0;

    while (i < rawLines.length) {
      const line = rawLines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      if (trimmed.startsWith('```')) {
        const codeLines = [];
        i++;
        while (i < rawLines.length && !rawLines[i].trim().startsWith('```')) {
          codeLines.push(rawLines[i]);
          i++;
        }
        i++;
        elements.push(
          <pre
            key={`code-${i}`}
            tabIndex={0}
            className="my-2.5 p-3.5 rounded-xl bg-[#121214] text-zinc-100 font-mono text-[12px] leading-relaxed overflow-x-auto border border-zinc-800"
          >
            <code>{codeLines.join('\n')}</code>
          </pre>
        );
        continue;
      }

      if (/^---+$/.test(trimmed)) {
        elements.push(<hr key={`hr-${i}`} className="my-3.5 border-[#EFEFEB]" />);
        i++;
        continue;
      }

      if (
        trimmed.startsWith('|') &&
        i + 1 < rawLines.length &&
        rawLines[i + 1].trim().startsWith('|') &&
        /---/.test(rawLines[i + 1])
      ) {
        const parseRow = (row) =>
          row
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => cell.trim());

        const headers = parseRow(trimmed);
        i += 2;
        const bodyRows = [];
        while (i < rawLines.length && rawLines[i].trim().startsWith('|')) {
          bodyRows.push(parseRow(rawLines[i].trim()));
          i++;
        }

        elements.push(
          <div key={`tbl-${i}`} className="my-3 overflow-x-auto rounded-xl border border-[#E5E5E0] bg-white">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead className="bg-[#F8F8F6] border-b border-[#EAEAE7]">
                <tr>
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} className="px-3 py-2 font-semibold text-[#121214] whitespace-nowrap">
                      {formatInlineStyles(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0EC]">
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[#FBFBFA]">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 text-[#2A2A28] align-top leading-snug">
                        {formatInlineStyles(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const text = headingMatch[2];
        elements.push(
          <h3
            key={`h-${i}`}
            className={`font-semibold text-[#121214] tracking-tight mt-3.5 first:mt-0 mb-1.5 ${
              level <= 2 ? 'text-[14.5px]' : 'text-[13.5px]'
            }`}
          >
            {formatInlineStyles(text)}
          </h3>
        );
        i++;
        continue;
      }

      if (trimmed.startsWith('> ')) {
        const quoteLines = [];
        while (i < rawLines.length && rawLines[i].trim().startsWith('> ')) {
          quoteLines.push(rawLines[i].trim().slice(2));
          i++;
        }
        elements.push(
          <blockquote
            key={`q-${i}`}
            className="my-2.5 pl-3 border-l-2 border-[#121214] text-[#4A4A46] italic space-y-1"
          >
            {quoteLines.map((ql, qIdx) => (
              <p key={qIdx}>{formatInlineStyles(ql)}</p>
            ))}
          </blockquote>
        );
        continue;
      }

      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const listItems = [];
        while (i < rawLines.length && (rawLines[i].trim().startsWith('- ') || rawLines[i].trim().startsWith('* '))) {
          listItems.push(rawLines[i].trim().slice(2));
          i++;
        }
        elements.push(
          <ul key={`ul-${i}`} className="my-2 space-y-1.5 list-none pl-0">
            {listItems.map((item, idx) => (
              <li key={idx} className="relative pl-4 leading-relaxed">
                <span aria-hidden="true" className="absolute left-0 top-[0.6em] w-1.5 h-1.5 rounded-full bg-[#121214]/45" />
                <span>{formatInlineStyles(item)}</span>
              </li>
            ))}
          </ul>
        );
        continue;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const listItems = [];
        while (i < rawLines.length && /^\d+\.\s+/.test(rawLines[i].trim())) {
          const match = rawLines[i].trim().match(/^(\d+\.)\s+(.*)$/);
          if (match) listItems.push({ num: match[1], text: match[2] });
          i++;
        }
        elements.push(
          <ol key={`ol-${i}`} className="my-2 space-y-1.5 list-none pl-0">
            {listItems.map((item, idx) => (
              <li key={idx} className="relative pl-5 leading-relaxed">
                <span className="absolute left-0 font-mono text-[12px] font-semibold text-[#666663] top-[0.05em]">
                  {item.num}
                </span>
                <span>{formatInlineStyles(item.text)}</span>
              </li>
            ))}
          </ol>
        );
        continue;
      }

      const paraLines = [];
      while (
        i < rawLines.length &&
        rawLines[i].trim() !== '' &&
        !/^(#{1,4}\s+|[-*]\s+|\d+\.\s+|>\s+|```|---+$|\|)/.test(rawLines[i].trim())
      ) {
        paraLines.push(rawLines[i].trim());
        i++;
      }
      elements.push(
        <p key={`p-${i}`} className="mb-2.5 last:mb-0 leading-[1.65]">
          {paraLines.map((pl, pIdx) => (
            <React.Fragment key={pIdx}>
              {formatInlineStyles(pl)}
              {pIdx < paraLines.length - 1 && <br />}
            </React.Fragment>
          ))}
        </p>
      );
    }

    return (
      <div>
        {elements}
        {isStreamingNow && (
          <span
            aria-hidden="true"
            className="inline-block w-1.5 h-4 bg-[#121214] ml-1 align-text-bottom animate-pulse rounded-sm"
          />
        )}
      </div>
    );
  };

  const showWelcomeView = messages.length <= 1 && !isLoading;

  return (
    <>
      {/* Floating Launcher Pill */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            ref={launcherRef}
            type="button"
            initial={{ scale: 0.9, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 12 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full bg-[#121214] hover:bg-black text-white shadow-[0_12px_32px_-8px_rgba(18,18,20,0.34)] border border-white/10 transition-all group"
            title="Ask Nova (Alt+N)"
            aria-label="Open Ask Nova"
          >
            <NovaAvatar
              sizeClass="w-8 h-8"
              showOnline
              onlineBorder="border-[#121214]"
              ringClass="border-white/20"
            />
            <div className="flex flex-col text-left">
              <span className="text-[13px] font-semibold tracking-tight text-white leading-tight">
                Ask Nova
              </span>
              <span className="text-[10.5px] text-zinc-400 hidden sm:inline leading-tight">
                Ask anything or press /
              </span>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Nova Assistant Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              aria-hidden="true"
              className="fixed inset-0 bg-black/25 backdrop-blur-sm z-40 sm:hidden"
            />

            <motion.section
              role="dialog"
              aria-modal="false"
              aria-labelledby="nova-dialog-title"
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 14 }}
              transition={{ type: 'spring', stiffness: 440, damping: 34 }}
              onDragOver={(e) => {
                e.preventDefault();
                if (!isDraggingFile) setIsDraggingFile(true);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setIsDraggingFile(false);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingFile(false);
                const droppedFile = e.dataTransfer?.files?.[0];
                if (droppedFile) handleFileSelected(droppedFile);
              }}
              className={`fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-6 sm:right-6 z-50 flex flex-col overflow-hidden rounded-2xl bg-[#FFFFFF] border border-[#E6E6E1] shadow-[0_24px_64px_-16px_rgba(18,18,20,0.2),0_4px_16px_-4px_rgba(18,18,20,0.06)] font-sans transition-[width,height] duration-200 ${
                isExpanded
                  ? 'h-[88dvh] sm:w-[min(700px,calc(100vw-3rem))] sm:h-[min(820px,calc(100dvh-2.5rem))]'
                  : 'h-[86dvh] sm:w-[460px] sm:h-[min(660px,calc(100dvh-3rem))]'
              }`}
            >
              {/* Drag & Drop File Overlay */}
              <AnimatePresence>
                {isDraggingFile && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-30 bg-white/95 backdrop-blur-sm border-2 border-dashed border-[#121214] rounded-2xl flex flex-col items-center justify-center gap-2 p-6 text-center pointer-events-none"
                  >
                    <div className="w-11 h-11 rounded-full bg-[#F5F5F2] border border-[#E2E2DC] flex items-center justify-center text-[#121214]">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-[14px] font-semibold text-[#121214]">
                      Drop your JD or Resume here
                    </p>
                    <p className="text-[12px] text-[#666663]">
                      Supports PDF, DOCX, TXT, MD, or screenshot images
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
              {/* Clean Minimal Header */}
              <header className="px-4 sm:px-5 py-3 border-b border-[#EFEFEB] bg-white flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <NovaAvatar sizeClass="w-8 h-8" showOnline onlineBorder="border-white" />
                  <h2 id="nova-dialog-title" className="text-[14px] font-semibold text-[#121214] tracking-tight truncate">
                    Ask Nova
                  </h2>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsExpanded((prev) => !prev)}
                    className="hidden sm:inline-flex items-center justify-center w-8 h-8 text-[#8E8E88] hover:text-[#121214] hover:bg-[#F5F5F2] rounded-lg transition-colors"
                    title={isExpanded ? 'Compact view' : 'Expand view'}
                    aria-label={isExpanded ? 'Compact Nova panel' : 'Expand Nova panel'}
                  >
                    {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => executeLocalCommand('/export', '')}
                    className="inline-flex items-center justify-center w-8 h-8 text-[#8E8E88] hover:text-[#121214] hover:bg-[#F5F5F2] rounded-lg transition-colors"
                    title="Export conversation brief (/export)"
                    aria-label="Export conversation brief"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleClearChat}
                    className="inline-flex items-center justify-center w-8 h-8 text-[#8E8E88] hover:text-[#121214] hover:bg-[#F5F5F2] rounded-lg transition-colors"
                    title="Reset conversation (/clear)"
                    aria-label="Reset conversation"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex items-center justify-center w-8 h-8 text-[#8E8E88] hover:text-[#121214] hover:bg-[#F5F5F2] rounded-lg transition-colors"
                    title="Close Nova (Esc)"
                    aria-label="Close Nova"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </header>

              {/* Scrollable Conversation Area */}
              <div className="flex-1 overflow-y-auto nova-scroll px-4 sm:px-5 py-5 space-y-5 bg-white">
                {showWelcomeView ? (
                  <div className="h-full flex flex-col justify-between gap-6">
                    {/* Borderless Linear/Claude-Style Editorial Welcome */}
                    <div className="pt-2 space-y-3">
                      <h3 className="font-editorial italic text-[24px] text-[#121214] leading-snug tracking-tight">
                        How can I help you explore my work?
                      </h3>
                      <div className="text-[13.5px] text-[#555552] leading-relaxed">
                        {renderFormattedContent(
                          streamingMessageIndex === 0 ? streamedText : messages[0].content,
                          streamingMessageIndex === 0
                        )}
                      </div>

                      {/* Subtle Inline Command Shortcuts */}
                      <div className="pt-1 flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={triggerFilePicker}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#121214] hover:bg-black text-white text-[11.5px] font-medium transition-colors"
                        >
                          <Paperclip className="w-3 h-3" />
                          <span>Upload JD / Resume</span>
                        </button>
                        {QUICK_CHIPS.map((chip) => (
                          <button
                            key={chip.label}
                            type="button"
                            onClick={() => {
                              if (chip.run) {
                                handleSendMessage(chip.command);
                              } else {
                                setInputValue(chip.command);
                                inputRef.current?.focus();
                              }
                            }}
                            className="px-2.5 py-1 rounded-full bg-[#F5F5F2] hover:bg-[#EAEAE4] text-[11.5px] font-mono text-[#4A4A46] hover:text-[#121214] transition-colors"
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Minimal Borderless Prompt Rows */}
                    <div className="space-y-1 pt-2 border-t border-[#F2F2EE]">
                      <span className="text-[11px] font-medium text-[#9E9E96] block px-2.5 pb-1">
                        Suggested questions
                      </span>
                      <div className="space-y-0.5">
                        {STARTER_PROMPTS.map((prompt, idx) => {
                          const PromptIcon = prompt.icon;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleSendMessage(prompt.text)}
                              className="w-full px-2.5 py-2.5 rounded-xl hover:bg-[#F7F7F4] text-left transition-colors group flex items-center justify-between gap-3"
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <PromptIcon className="w-4 h-4 text-[#8E8E88] group-hover:text-[#121214] shrink-0 transition-colors" />
                                <span className="text-[13px] text-[#2A2A28] group-hover:text-[#121214] leading-snug">
                                  {prompt.text}
                                </span>
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#9E9E96] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isUser = msg.role === 'user';
                    const isStreaming = streamingMessageIndex === index;
                    const textToDisplay = isStreaming ? streamedText : msg.content;
                    const isCommandMsg = isUser && msg.content.trim().startsWith('/');

                    return (
                      <motion.div
                        key={msg.id || index}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16 }}
                        className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start items-start'}`}
                      >
                        {!isUser && <NovaAvatar sizeClass="w-7 h-7 mt-0.5" />}

                        <div
                          className={`min-w-0 ${
                            isUser
                              ? 'max-w-[82%] rounded-2xl rounded-br-sm bg-[#121214] text-white px-4 py-2.5 shadow-sm'
                              : 'flex-1 text-[#1E1E1C] pt-0.5'
                          }`}
                        >
                          {isUser ? (
                            <div className="space-y-1.5">
                              {msg.attachmentMeta && (
                                <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] text-zinc-100 max-w-full">
                                  {msg.attachmentMeta.kind === 'image' ? (
                                    <ImageIcon className="w-3 h-3 shrink-0 text-zinc-300" />
                                  ) : (
                                    <FileText className="w-3 h-3 shrink-0 text-zinc-300" />
                                  )}
                                  <FileNameChip name={msg.attachmentMeta.name} />
                                  {msg.attachmentMeta.wordCount > 0 && (
                                    <span className="text-[10px] text-zinc-400 shrink-0">
                                      · {msg.attachmentMeta.wordCount}w
                                    </span>
                                  )}
                                </div>
                              )}
                              <p
                                className={`leading-relaxed whitespace-pre-wrap break-words ${
                                  isCommandMsg ? 'font-mono text-[12.5px]' : 'font-sans text-[13.5px]'
                                }`}
                              >
                                {msg.content}
                              </p>
                            </div>
                          ) : (
                            <div className="text-[13.5px]">
                              {renderFormattedContent(textToDisplay, isStreaming)}

                              {/* Grounded Source Pills & Copy Button */}
                              {!isStreaming && (!msg.isWelcome || (msg.citations && msg.citations.length > 0)) && (
                                <div className="mt-3 pt-2.5 border-t border-[#F2F2EE] flex flex-col gap-2">
                                  {msg.citations && msg.citations.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#8E8E88] mr-0.5">
                                        <BookOpen className="w-3 h-3" />
                                        <span>Sources:</span>
                                      </span>
                                      {msg.citations.slice(0, 4).map((cit, cIdx) => {
                                        const shortSec = cit.section?.split('›').pop()?.trim() || cit.section;
                                        const pillLabel = `${cit.project} · ${shortSec}`;
                                        const targetHref = cit.url || cit.liveUrl;
                                        const isHttp = targetHref && targetHref.startsWith('http');
                                        return isHttp ? (
                                          <a
                                            key={cit.id || cIdx}
                                            href={targetHref}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F6F6F3] border border-[#E5E5E0] hover:border-[#121214] hover:text-[#121214] text-[11px] font-medium text-[#4A4A46] transition-colors max-w-[220px]"
                                          >
                                            <span className="truncate">{pillLabel}</span>
                                            <ExternalLink className="w-2.5 h-2.5 shrink-0 text-[#8E8E88]" />
                                          </a>
                                        ) : (
                                          <button
                                            key={cit.id || cIdx}
                                            type="button"
                                            onClick={() => {
                                              if (targetHref && targetHref.startsWith('#')) {
                                                document.querySelector(targetHref)?.scrollIntoView({ behavior: 'smooth' });
                                              }
                                            }}
                                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F6F6F3] border border-[#E5E5E0] hover:border-[#121214] text-[11px] font-medium text-[#4A4A46] transition-colors max-w-[220px]"
                                          >
                                            <span className="truncate">{pillLabel}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  )}

                                  {!msg.isWelcome && (
                                    <div className="flex items-center">
                                      <button
                                        type="button"
                                        onClick={() => handleCopyMessage(msg.content, index)}
                                        className="inline-flex items-center gap-1 px-2 py-1 -ml-2 rounded-md text-[11px] text-[#8E8E88] hover:text-[#121214] hover:bg-[#F5F5F2] transition-colors"
                                        aria-label="Copy response"
                                      >
                                        {copiedIndex === index ? (
                                          <>
                                            <Check className="w-3 h-3 text-emerald-600" />
                                            <span className="text-emerald-700 font-medium">Copied</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="w-3 h-3" />
                                            <span>Copy</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })
                )}

                {/* Minimal Thinking Indicator */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3 justify-start items-center"
                  >
                    <NovaAvatar sizeClass="w-7 h-7" />
                    <div className="flex items-center gap-2.5 text-[12.5px] text-[#666663] py-1">
                      <div className="flex items-center gap-1" aria-hidden="true">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#121214]/50 animate-bounce [animation-delay:-0.2s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#121214]/50 animate-bounce [animation-delay:-0.1s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#121214]/50 animate-bounce" />
                      </div>
                      <span>{loadingStatus}</span>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Project Argument Quick-Pick Chips */}
              {isAwaitingProjectArg && (
                <div className="px-4 py-2.5 bg-[#FBFBFA] border-t border-[#EFEFEB] space-y-1.5 shrink-0">
                  <span className="text-[11px] font-medium text-[#666663] block">
                    Select a system
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PROJECT_KEYS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          const baseCmd = inputValue.trim().split(' ')[0];
                          handleSendMessage(`${baseCmd} ${p.id}`);
                        }}
                        className="px-2.5 py-1 rounded-full bg-white border border-[#E2E2DC] hover:border-[#121214] hover:bg-[#121214] hover:text-white text-[11.5px] font-medium text-[#121214] transition-colors"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Role Fit Quick-Pick Chips */}
              {isAwaitingFitArg && (
                <div className="px-4 py-2.5 bg-[#FBFBFA] border-t border-[#EFEFEB] space-y-1.5 shrink-0">
                  <span className="text-[11px] font-medium text-[#666663] block">
                    Choose a role preset, paste a JD, or upload a file
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={triggerFilePicker}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#121214] text-white hover:bg-black text-[11.5px] font-medium transition-colors"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload JD / Resume</span>
                    </button>
                    {FIT_ROLE_PRESETS.map((role) => (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => handleSendMessage(`/fit ${role.id}`)}
                        className="px-2.5 py-1 rounded-full bg-white border border-[#E2E2DC] hover:border-[#121214] hover:bg-[#121214] hover:text-white text-[11.5px] font-medium text-[#121214] transition-colors"
                      >
                        {role.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Floating Slash Command Palette */}
              <AnimatePresence>
                {isSlashActive && filteredSlashCommands.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.14 }}
                    className="mx-3.5 mb-2 rounded-xl bg-white border border-[#E2E2DC] shadow-[0_14px_36px_-10px_rgba(18,18,20,0.16)] overflow-hidden shrink-0 z-10"
                  >
                    <div className="px-3 py-2 bg-[#FBFBFA] border-b border-[#EFEFEB] space-y-2">
                      <div className="flex items-center justify-between text-[10.5px] font-mono text-[#8E8E88]">
                        <span className="font-semibold text-[#121214]">COMMANDS</span>
                        <span>↑↓ navigate · Enter select · Esc close</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {COMMAND_CATEGORIES.map((cat) => {
                          const isCatActive = activeCategoryFilter === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => {
                                setActiveCategoryFilter(cat);
                                setSelectedSlashIndex(0);
                              }}
                              className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium transition-colors ${
                                isCatActive
                                  ? 'bg-[#121214] text-white'
                                  : 'bg-white border border-[#E5E5E0] text-[#666663] hover:text-[#121214]'
                              }`}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="max-h-56 overflow-y-auto nova-scroll p-1.5 space-y-0.5">
                      {filteredSlashCommands.map((cmd, idx) => {
                        const isSelected = idx === selectedSlashIndex;
                        const CmdIcon = cmd.icon;

                        return (
                          <button
                            key={cmd.command}
                            type="button"
                            onClick={() => {
                              if (cmd.isLocal && !cmd.args) {
                                executeLocalCommand(cmd.command, '');
                              } else {
                                setInputValue(`${cmd.command} `);
                                inputRef.current?.focus();
                              }
                            }}
                            onMouseEnter={() => setSelectedSlashIndex(idx)}
                            className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between gap-3 transition-colors ${
                              isSelected ? 'bg-[#121214] text-white' : 'hover:bg-[#F6F6F3] text-[#121214]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <CmdIcon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-zinc-300' : 'text-[#666663]'}`} />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono text-[12px] font-semibold">{cmd.command}</span>
                                  {cmd.args && (
                                    <span className={`text-[10.5px] font-mono truncate ${isSelected ? 'text-zinc-300' : 'text-[#8E8E88]'}`}>
                                      {cmd.args}
                                    </span>
                                  )}
                                </div>
                                <div className={`text-[11px] truncate ${isSelected ? 'text-zinc-300' : 'text-[#666663]'}`}>
                                  {cmd.desc}
                                </div>
                              </div>
                            </div>

                            <span
                              className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                                isSelected ? 'bg-white/15 text-white' : 'bg-[#F0F0EC] text-[#666663]'
                              }`}
                            >
                              {cmd.category}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Clean Composer */}
              <div className="px-4 pt-2 pb-3.5 bg-white shrink-0 space-y-2">
                {/* Hidden Accessible File Input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.markdown,.csv,image/png,image/jpeg,image/webp"
                  className="sr-only"
                  aria-label="Upload job description or resume file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelected(file);
                  }}
                />

                {/* Attachment / Error Status */}
                {(isParsingFile || fileError || attachment) && (
                  <div role="status" aria-live="polite" className="flex items-center justify-between gap-2">
                    {isParsingFile ? (
                      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#F5F5F2] border border-[#E5E5E0] text-[11.5px] text-[#4A4A46]">
                        <span className="w-2 h-2 rounded-full bg-[#121214] animate-pulse" />
                        <span>Reading document...</span>
                      </div>
                    ) : fileError ? (
                      <div className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-[11.5px] text-rose-800">
                        <span className="truncate">{fileError}</span>
                        <button
                          type="button"
                          onClick={() => setFileError(null)}
                          className="p-0.5 text-rose-700 hover:text-rose-950 shrink-0"
                          aria-label="Dismiss file error"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#F5F5F2] border border-[#E2E2DC] text-[11.5px] text-[#121214] max-w-full min-w-0">
                        {attachment.kind === 'image' ? (
                          <ImageIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        ) : (
                          <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        )}
                        <FileNameChip name={attachment.name} />
                        <span className="text-[10.5px] text-[#666663] shrink-0">
                          {attachment.wordCount > 0
                            ? `${attachment.pageCount ? `${attachment.pageCount}p · ` : ''}${attachment.wordCount} words`
                            : 'Image attached'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachment(null)}
                          className="p-0.5 rounded hover:bg-[#E5E5E0] text-[#666663] hover:text-[#121214] shrink-0"
                          aria-label="Remove attached file"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex items-center gap-1.5 bg-[#F7F7F5] focus-within:bg-white border border-[#E5E5E0] focus-within:border-[#121214] focus-within:shadow-[0_2px_12px_rgba(18,18,20,0.06)] rounded-2xl px-2.5 py-2 transition-all"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setInputValue((prev) => (prev.startsWith('/') ? '' : '/'));
                      setSelectedSlashIndex(0);
                      inputRef.current?.focus();
                    }}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isSlashActive
                        ? 'bg-[#121214] text-white'
                        : 'text-[#666663] hover:text-[#121214] hover:bg-[#EAEAE5]'
                    }`}
                    title="Browse slash commands (/)"
                    aria-label="Toggle slash commands"
                  >
                    <Slash className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={triggerFilePicker}
                    disabled={isLoading || isParsingFile}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      attachment
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-[#666663] hover:text-[#121214] hover:bg-[#EAEAE5]'
                    }`}
                    title="Upload JD or Resume (.pdf, .docx, .txt, .md, image)"
                    aria-label="Upload job description or resume"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                  </button>

                  <StreamingChatInput
                    inputRef={inputRef}
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      setSelectedSlashIndex(0);
                    }}
                    onKeyDown={handleKeyDown}
                    onPaste={handlePaste}
                    hasAttachment={Boolean(attachment)}
                    disabled={isLoading}
                  />

                  <button
                    type="submit"
                    disabled={(!inputValue.trim() && !attachment) || isLoading || isParsingFile}
                    className="w-8 h-8 rounded-xl bg-[#121214] text-white hover:bg-black disabled:opacity-25 disabled:hover:bg-[#121214] flex items-center justify-center shrink-0 transition-all active:scale-95"
                    title="Send (Enter)"
                    aria-label="Send message"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

                <div className="flex items-center justify-between text-[10.5px] text-[#9E9E96] px-1 gap-2">
                  <span className="truncate">
                    Supports PDF, DOCX, TXT, or drop a file to check fit.
                  </span>
                  <span className="shrink-0 font-mono text-[#666663]">
                    <code className="bg-[#F2F2EE] px-1.5 py-0.5 rounded text-[10px] text-[#121214]">/</code> commands
                  </span>
                </div>
              </div>
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
