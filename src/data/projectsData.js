export const PROJECTS = [
  {
    id: 'giftverse',
    number: '01',
    title: 'GiftVerse AI',
    subtitle: 'Digital Gifting Reveal Experiences',
    category: 'Consumer AI · Interactive UX',
    badges: ['Live Working App', 'Notion PRD'],
    status: 'Live Working App',
    hasLiveDemo: true,
    liveUrl: 'https://gift-verse-moments.lovable.app',
    notionUrl: 'https://app.notion.com/p/GIFTVVERSE-3d053f22e2b0804b8b90cf6da95b931f?source=copy_link',
    summary: 'Restores the emotional joy of unboxing by turning transactional gift card codes into 30–60 second interactive reveal journeys—keeping gift payloads isolated from AI and sealed client-side.',
    thesis: 'Digital gifting has become completely transactional—a code sent over chat lacks emotional anticipation. A short, interactive suspense reveal restores the visceral delight of physical unboxing without user fatigue.',
    problem: 'Digital gift cards are friction-free to send, but sterile to receive. Recipients simply copy an alphanumeric string, stripping away the emotional connection, surprise, and delight of gift-giving.',
    insight: '30–60 second time-boxed suspense journeys maximize emotional payoff. Long games cause recipient impatience; instant codes cause indifference. The sweet spot is micro-suspense choreographed from creative metadata while the actual gift code stays strictly isolated from AI prompts.',
    architecture: [
      'AI Experience Director (Gemini 3.5 Flash): Single-sentence brief inference (<=3 clarifying questions), 3 structural concepts with ConceptTrailer previews, 5 Director Dials, Scene Wands & 6-check Experience Review',
      'Client-Side AES-256-GCM & Recipient Gate: Gift codes/files (<=2 MB) never hit AI prompts; encrypted in-browser with #a=&k= fragment keys, SHA-256 gift_link_token_hash, rate-limited 4-digit check (consume_gift_verify_attempt) & reveal_at countdowns (Early MVP prototype)',
      '16-Route Full-Stack App + OAuth /mcp Server: AI Create, From Scratch, 8 Occasion Templates, zero-login /demo & /g/$slug viewer, Google/Lovable auth auto-claim, and read-only MCP tools exposing scene outlines without private payloads',
    ],
    tradeoffs: 'Excluded physical logistics, third-party vendor checkouts, and automated SMS/email delivery in MVP to focus 100% on the 30–60s reveal experience; keeps payloads inline in PostgreSQL with explicit Early MVP sample-file warnings instead of audited KMS/object storage.',
    specDetails: '16-route full-stack Lovable app (AI Create, 5 Director Dials, Scene Wands, 8 Templates, AES-256-GCM #a=&k= links, 4-digit check, reveal_at lock, zero-login /demo, OAuth /mcp server) + Notion PRD with CGE North Star & V1 validation plan.',
    diagramType: 'reveal-flow',
    diagramData: {
      steps: [
        { label: 'Brief -> 3 Arcs', desc: 'Gemini 3.5 Flash Director' },
        { label: '4-Digit + Timer', desc: 'Rate-Limited Countdown' },
        { label: 'Interactive Scenes', desc: '30–60s Micro-Suspense' },
        { label: 'AES-GCM Unlock', desc: '#a=&k= Fragment Decrypt' }
      ]
    }
  },
  {
    id: 'spaces',
    number: '02',
    title: 'Spaces',
    subtitle: 'Contextual Personalization Framework',
    category: 'Social Systems · AI Personalization',
    badges: ['Live Working App', 'Notion PRD'],
    status: 'Live Working App',
    hasLiveDemo: true,
    liveUrl: 'https://space-context-switch.lovable.app',
    notionUrl: 'https://app.notion.com/p/SPACES-3ce53f22e2b0805db12ef30ed696c7b5?source=copy_link',
    summary: 'Solves algorithmic context collapse by isolating feeds, search, Space AI, and memory across independent intent worlds (Learning, Coding, Gaming, Music) inside a single user account.',
    thesis: 'User intent is contextual, yet recommendation systems model users as a single global profile—turning weekend entertainment into weekday feed noise. Shifting the primitive from User → Interest Graph to User → Context → Interest Graph eliminates burner-account friction without losing personalization.',
    problem: 'Modern social platforms collapse every watch, search, and click into one monolithic interest graph. Watching gaming clips on Friday night pollutes Monday engineering and study feeds, forcing users into burner accounts or incognito mode.',
    insight: 'Users don’t want separate logins; they want reversible context partitions under one identity. Mocking recommender ML upfront via deterministic multi-signal scoring over a shared 44-item catalog validates behavioral comprehension before investing in V1 Space-scoped vector namespaces.',
    architecture: [
      'Context Partition Model: Active Space ID scopes feed ranking, search, Space AI, notifications, and memory (Learning, Coding, Gaming, Music + custom Spaces)',
      'Deterministic Multi-Signal Engine (MVP): Ranks a shared 44-item catalog in browser localStorage with explainable "Why am I seeing this?" provenance—no premature ML or vector DB',
      'V1/V2 Context Firewall & SDK Path: Enforces pre-retrieval space_id filtering across event pipelines and Space-scoped vector namespaces before exposing a reusable Context API',
    ],
    tradeoffs: 'Mocked production ML/vector infra in MVP ("make the contextual state real") and enforced zero cross-Space behavioral bleed by default—sacrificing incidental cross-hobby serendipity until opt-in V1 bridges.',
    specDetails: '9-route Lovable client prototype (Space Hub, Space Feed, /demo & /settings Firewall toggle, Search, Space AI, Memory, Content Player + Quick Notes, 3 PM Essays) + audited Notion PRD with WRCS North Star & V1 A/B test plan.',
    diagramType: 'firewall',
    diagramData: {
      spaces: [
        { name: 'Learning Space', tag: 'Active Partition A', color: 'amber' },
        { name: 'Coding Space', tag: 'Active Partition B', color: 'emerald' },
        { name: 'Gaming & Music', tag: 'Isolated Partitions', color: 'indigo' }
      ]
    }
  },
  {
    id: 'finmate',
    number: '03',
    title: 'FinMate AI',
    subtitle: 'Personal Finance Memory',
    category: 'FinTech · Multimodal AI',
    badges: ['Live Working App', 'Notion PRD'],
    status: 'Live Working App',
    hasLiveDemo: true,
    liveUrl: 'https://tell-finmate-ai.lovable.app',
    notionUrl: 'https://app.notion.com/p/FINMATE-AI-3d053f22e2b080479a82e50becf237f2?source=copy_link',
    summary: 'Conversational INR personal finance memory pairing multimodal capture (voice, text, receipt OCR) with a closed-write PostgreSQL RPC ledger, monthly budgets, and citation-backed answers.',
    thesis: 'Users abandon manual expense apps due to 6-field forms, but conversational LLMs hallucinate math. The winning architecture uses AI solely for unstructured intent extraction while delegating arithmetic to deterministic database RPCs.',
    problem: 'Manual expense logging demands tedious data entry per transaction, causing steep drop-off. Conversely, pure LLM conversational finance agents hallucinate numbers, making them unacceptable for real financial trust.',
    insight: 'Separate parsing from calculation. Gemini 3.7 Flash extracts INR entities (expense, itemized purchase, income, lending, borrowing, repayments) into a reviewable DraftEditor; deterministic PostgreSQL SECURITY DEFINER RPCs and security_invoker views perform 100% of writes and arithmetic.',
    architecture: [
      'Multimodal Ingestion & Draft Review (Gemini 3.7 Flash): Voice transcription, text parsing, receipt OCR itemization, and manual entry converge on DraftEditor before persistence',
      'Closed-Write PostgreSQL Engine: Zero direct table writes—17 SECURITY DEFINER RPCs (fn_capture_*, fn_record_*, fn_correct_*, fn_dashboard_summary) & 5 security_invoker views with immutable ai_extraction & user_correction logs',
      'Cash Flow Insights, Budgets & Zero-Login /demo: 6-month Cash Flow & Spending Mix charts, overall/category monthly_budget pace meters, custom CategoryManager CRUD, and pre-prepared zero-login /demo walkthrough',
    ],
    tradeoffs: 'Rejected automatic background SMS scraping, bank/UPI execution, and LLM-computed arithmetic in V1 to protect privacy and guarantee zero math hallucination.',
    specDetails: '10-route full-stack Lovable app (zero-login /demo, /dashboard with 6-mo cashflow & monthly budgets, /add, /ask, /history, /event/$id provenance, /profile) + 7-subtype PostgreSQL RPC schema & Notion PRD.',
    diagramType: 'dual-pipeline',
    diagramData: {
      steps: [
        { channel: 'Multimodal Input', role: 'Voice / Receipt / Text (₹)' },
        { channel: 'Gemini 3.7 Parser', role: 'Intent & Entity Draft' },
        { channel: 'PostgreSQL RPCs', role: 'Closed-Write Deterministic SQL' },
        { channel: 'Auditable Output', role: 'Citation-Backed Ledger & Budgets' }
      ]
    }
  },
  {
    id: 'sentinel',
    number: '04',
    title: 'Project Sentinel',
    subtitle: 'AI Project Memory & Decision Agent',
    category: 'Enterprise AI · Workflow Governance',
    badges: ['Live Working App', 'Notion PRD'],
    status: 'Live Working App',
    hasLiveDemo: true,
    liveUrl: 'https://echo-sentinel-08.lovable.app',
    notionUrl: 'https://app.notion.com/p/PROJECT-SENTINEL-3d053f22e2b0800d891bd24a7f914c07?source=copy_link',
    summary: 'A "Silent by Default" AI project-memory workspace connecting explicit decisions, task assignees, and extracted doc specs—isolating reported updates from confirmed state and catching drift only when asked.',
    thesis: 'Unsolicited AI bot alerts and silent state mutations destroy engineering team trust. An effective project-memory agent stays silent until queried, separates what someone reported from what the team confirmed, and preserves superseded decisions in history.',
    problem: 'Project decisions and commitments scatter across meetings, chat, docs, and trackers. Verbal updates get mistaken for completed tasks while obsolete decisions linger—leaving teams unsure which facts are current and confirmed.',
    insight: 'The "said-vs-confirmed" gap is where delivery breaks down. Keeping informal meeting notes in an unsaved silent context box and quarantining verbal claims in a Reported-vs-Confirmed queue prevents unverified chatter from corrupting canonical project state.',
    architecture: [
      'Silent Context & Query Boundary: Unsaved discussion box (localStorage) + Ask Sentinel Gemini 3.5 Flash planner act strictly on explicit user queries',
      'Structured Relational Ledger & Entity Graph: 11-table Supabase PostgreSQL schema linking memories (Active → Superseded), assignee-tracked tasks, reported_updates, project_state, and confirmed document extractions (Services, Databases, APIs)',
      'Human-Confirmed Drift & Audit Graph: Surfaces said-vs-confirmed discrepancies and conflict cards on demand while logging immutable memory_events & memory_links',
    ],
    tradeoffs: 'Banned all autonomous unprompted channel notifications and silent state mutations in V1. Sentinel stays strictly query-driven and requires explicit human confirmation before consequential state updates.',
    specDetails: '11-route full-stack Lovable app (Overview, Ask Sentinel, Memory, Commitments, Conflicts, State, Timeline, Documents, Integrations & embedded PM Case Study) + Notion PRD with 11-table schema, state transition matrices & pilot metrics.',
    diagramType: 'silent-listener',
    diagramData: {
      left: 'Silent Context (Unsaved Discussion)',
      center: 'PostgreSQL Memory (Reported ≠ Confirmed)',
      right: 'On-Demand Drift Query & Confirmation Gate'
    }
  },
  {
    id: 'shrh',
    number: '05',
    title: 'SHRH',
    subtitle: 'Semantic Human-Readable Hashing',
    category: 'AI Governance · Developer Tools',
    badges: ['Live Working App', 'Notion PRD'],
    status: 'Live Working App',
    hasLiveDemo: true,
    liveUrl: 'https://sem-hash.vercel.app',
    notionUrl: 'https://app.notion.com/p/SHRH-3d553f22e2b08035b164f88ad01b17b2?source=copy_link',
    summary: 'Dual-channel artifact integrity and autonomous 2D risk triage (Δs, CIS) separating cosmetic prompt formatting from silent operational policy regressions.',
    thesis: 'Cryptographic SHA-256 hashes treat harmless indentation edits and critical policy regressions as identical binary alarms, while 1D dense embeddings miss 73.4% of numeric and modal shifts. Enterprises need an orthogonal 2D risk gate pairing bitwise proof with deterministic constraint scoring.',
    problem: 'Teams managing 50–5,000 production prompts suffer alert fatigue: SHA-256 fires the same alarm for fixing whitespace as downgrading "MUST enforce MFA" to "MAY enforce MFA", while pure MiniLM cosine drift (Δs = 0.047) misclassifies constraint relaxations as trivial paraphrases.',
    insight: 'Dense embeddings capture topical semantics, not operational constraints (0.0% MiniLM accuracy on $500→$5,000 shifts; 16.0% on RFC-2119 modals). Decoupling continuous semantic drift (Δs) from discrete constraint impact (CIS) slashes high-impact misses from 73.4% to 5.4% in 0.65ms.',
    architecture: [
      'Dual-Channel Anchor & Handles: SHA-256 bitwise tamper authority paired with 3-token cognitive handles (8K/125K + BIP-39) and 416-d perceptual image hashing',
      '2D Change Vector (Δs, CIS): 50-d Classical LSA topical drift paired with 5 deterministic constraint extractors (numbers, RFC-2119 modals, negations, persona roles, entities)',
      '11-View Live SemHash v4.1.0 Console (Vercel + FastAPI/SQLite): Hash & Mint, Files & Images, Semantic Diff, Documents, Namespaces, Benchmarks & Unit-Economics Telemetry',
    ],
    tradeoffs: 'Rejected cloud LLM-as-a-judge checks ($0.01–$0.05/call + data egress), heavyweight MiniLM neural runtime dependencies, and autonomous LLM prompt self-fixing in V1; enforced local 50-d Classical LSA + deterministic CPU triage. All Stage 0 fixes (MiniLM removed from runtime & active selectors—static MiniLM tables remain in BenchmarksTab—CORS ordering, /health & telemetry fixes) are committed on origin/main (02c55f5; 186 test cases in tests/, though constraint_runner.py still calls removed minilm offline) while shrh diff --ci / GitHub PR Action remain V1 targets (local cli/semhash.py already ships).',
    specDetails: '11-view SemHash v4.1.0 console (sem-hash.vercel.app) + Notion PRD with ASTR North Star, 2,744-pair offline benchmarks (N=800 held-out test set), verified local Stage 0 LSA fixes (186 test cases) & V1 PR A/B plan.',
    diagramType: 'triage-matrix',
    diagramData: {
      quadrants: [
        { q: 'Quadrant A', action: 'Auto-Approve', rule: 'Low Drift · No Constraint Shift' },
        { q: 'Quadrant B', action: 'Quarantine', rule: 'Operational Constraint Downgrade' },
        { q: 'Quadrant C', action: 'Triage Review', rule: 'Topical Semantic Shift' },
        { q: 'Quadrant D', action: 'Quarantine', rule: 'High Drift + Constraint Shift' }
      ]
    }
  },
  {
    id: 'dynamic-forms',
    number: '06',
    title: 'Dynamic Forms',
    subtitle: 'Adaptive Narrative Form Experiences',
    category: 'Consumer AI · Interactive HCI',
    badges: ['Live Working App', 'Notion PRD'],
    status: 'Live Working App',
    hasLiveDemo: true,
    liveUrl: 'https://dynamic-narrative-forms.lovable.app',
    notionUrl: 'https://app.notion.com/p/DYNAMIC-FORMS-3d053f22e2b080ee849ce455ae22c3a8?source=copy_link',
    summary: 'Decouples form data schemas from an adaptive Experience Layer so respondent choices and sentiment shift visual Form Worlds, animations, sound cues, and tailored endings.',
    thesis: 'Traditional forms treat personalization solely as conditional question branching, leaving respondents feeling like they are performing unpaid admin work. Decoupling Data Layer != Experience Layer targets higher Qualified Completion Rate without slowing interaction velocity.',
    problem: 'Static forms trap users in a flat "Question -> Input -> Next -> Submit" loop: open-text or emotional replies get zero acknowledgement, and the respondent leaves with a generic confirmation while only the creator captures value.',
    insight: 'Data Layer != Experience Layer. Abstracting 9 Experience States across 6 visual Form Worlds over one relational JSONB form definition lets zero-cost client rules react instantaneously while reserving AI calls for creation, follow-ups, and final synthesis.',
    architecture: [
      'AI Experience Director & 3-Panel Builder: Generates forms from a prompt behind a swappable AIProvider boundary (deterministic mockProvider in MVP, labeled Experimental) or manual editing across 8 input types and Story Mode',
      'Reactive State Transition Engine: Evaluates deterministic answer/sentiment rules against abstract StateIds via stepBaseSnap + Back replay across 6 Form Worlds, --w-* CSS tokens (300–360ms transitions, wired pulse/shake, prefers-reduced-motion), Web Audio cues, and Web Speech voice',
      'Lovable Cloud Persistence & Public /demo: TanStack Start SSR + Supabase PostgreSQL (profiles, forms, form_responses with strict RLS), zero-login /demo with clearly badged Simulated Demo Data, and funnel analytics',
    ],
    tradeoffs: 'Enforced the Critical Guardrail: dynamic flair must never increase friction faster than engagement (300–360ms CSS transitions, 160–320ms step-advance timing, deterministic $0 client tap rules vs. costly per-tap LLM calls). Kept AI deterministic in mockProvider and isolated partial drop-off persistence + live LLM/STT swap-in for V1.',
    specDetails: '11-route TanStack Start + Supabase RLS prototype featuring zero-login /demo (Dream Japan Trip, AI Director sandbox, Simulated Demo Data funnel), /features, 6 Form Worlds, 8 input types, Web Speech voice, and audited Notion PRD with QCR NSM & V1 A/B test plan.',
    diagramType: 'reveal-flow',
    diagramData: {
      steps: [
        { label: 'Answer / Voice', desc: '8 Expressive Inputs' },
        { label: 'Engine + Sentiment', desc: '9 Abstract StateIds' },
        { label: 'Form World Shift', desc: '<400ms CSS Tokens' },
        { label: 'Tailored Outcome', desc: 'Qualified Completion' }
      ]
    }
  },
  {
    id: 'truststate',
    number: '07',
    title: 'TrustState',
    subtitle: 'Zero-Trust Runtime Integrity for AI Agents',
    category: 'AI Security · Enterprise Control Plane',
    badges: ['Live Working App', 'Notion PRD'],
    status: 'Live Working App',
    hasLiveDemo: true,
    liveUrl: 'https://trust-state-qnkc9zvwy-sun-6b0b.vercel.app',
    notionUrl: 'https://app.notion.com/p/TrustState-3f253f22e2b0806b8cfbfa976db926d1?source=copy_link',
    summary: 'Zero-trust runtime security control plane decoupling AI agent state proposal from privileged tool authorization via 3-Tier PES commitments and ephemeral cryptographic leases.',
    thesis: 'Enterprises cannot treat an LLM as a trusted execution kernel. Decoupling state proposal from state commitment via RFC 8785 hashing and short-lived leases ensures an agent can read untrusted RAG context without turning hijacked memory into privileged writes.',
    problem: 'Static IAM tokens grant persistent database/API permissions while probabilistic input guardrails fail against indirect prompt injection. Once poisoned RAG context alters an agent’s working state, its static credentials remain valid for destructive tool execution.',
    insight: 'An agent can propose a state change, but it cannot unilaterally make that state trusted. Isolating Tier 1 Protected Execution State (SHA-256) and Tier 2 Sandbox LTM from Tier 3 ephemeral chat context lets agents act dynamically while gating consequential tools at an inline MCP proxy.',
    architecture: [
      '3-Tier State Taxonomy (PES / LTM / Working): Canonicalizes Tier 1 Protected Execution State via RFC 8785 + SHA-256 while routing Tier 2 LTM updates through Sandbox → Evaluate → Commit',
      'Inline MCP Tool Gateway & Ephemeral Leases: Validates state hash and policy invariants before minting short-lived T_lease tokens (target <25ms P95 SLA; <3ms local Redis sidecar)',
      '5-Screen Live SecOps Console (Client-Side Simulation · Vercel): Fleet Overview, Agent State & Sandbox (§11), Timeline & Diff, PROP-402 HITL Approvals, INC-2026-081 Quarantine & Forensic JSON Export',
    ],
    tradeoffs: 'Sacrificed persistent IAM tokens and unconstrained autonomous self-modification to block indirect prompt injection and privilege escalation. Live Vercel audit flagged Stage 0 bugs (quarantine bypass on Test Normal Call, S102 timeline/DAG sync, non-hex x938e... hash, and mobile 390×844 dock occlusion); Stage 0 fixes—including S100/S102 diff sync, Support S085-promoted KB diffs, Simulated Demo badge, and collapsible mobile controls—are pushed to origin/main (c0a727d; browser-verified locally with 0 errors), while the immutable preview link (trust-state-qnkc9zvwy-sun-6b0b.vercel.app) awaits production redeploy and all console metrics/hashes run as client-side fixtures.',
    specDetails: '5-screen TrustState v2.0 client-side SecOps simulation (preview URL trust-state-qnkc9zvwy-sun-6b0b.vercel.app; hardened Stage 0 c0a727d on GitHub awaiting production redeploy) + Notion Cover & 17-section PRD (VPTE North Star, RFC 8785, Python enforcement gate & V1 LangGraph/MCP roadmap).',
    diagramType: 'control-plane',
    diagramData: {
      steps: [
        { label: '01. State Proposal', desc: 'Agent Proposals S100 → S101' },
        { label: '02. Invariant Gate', desc: 'RFC 8785 + SHA-256 Commit' },
        { label: '03. Lease Token', desc: 'Target <3ms Cache / <25ms SLA' },
        { label: '04. MCP Gateway', desc: 'Privileged Execution / Quarantine' }
      ]
    }
  },
  {
    id: 'causalretention',
    number: '08',
    title: 'CausalRetention',
    subtitle: 'Prescriptive Uplift & Retention Decision Engine',
    category: 'Causal AI · Growth Economics',
    badges: ['Live Demo', 'Notion PRD', 'Prescriptive ML'],
    status: 'Live Production App',
    hasLiveDemo: true,
    liveUrl: 'https://causal-retention.streamlit.app',
    githubUrl: 'https://github.com/Sohan9022/CausalRetention',
    notionUrl: 'https://app.notion.com/p/CausalRetention-3fa53f22e2b0808799fbe22b71014f30?source=copy_link',
    summary: 'An enterprise prescriptive ML decision engine replacing wasteful correlation churn models with causal uplift (CATE) and Knapsack budget optimization to drive +752% campaign ROI.',
    thesis: 'Standard churn prediction answers the wrong question ("Who will churn?") rather than the high-leverage business question ("Who will change their behavior if we intervene?"). Isolating true Persuadables eliminates deadweight marketing spend and prevents nudging Sleeping Dogs.',
    problem: 'Enterprises burn millions offering retention discounts to customers who would have renewed anyway (Sure Things) or who leave regardless (Lost Causes), while actively triggering churn by waking Sleeping Dogs—resulting in net negative campaign ROI (-13.1%).',
    insight: 'Separating correlation from causality via Two-Model (T-Learner) XGBoost calculates Conditional Average Treatment Effect (CATE) per customer. Bounding interventions with a Knapsack optimizer under a fixed $15K budget captures +$112.7K+ in net preserved revenue.',
    architecture: [
      'Two-Model (T-Learner) XGBoost: Estimates counterfactual treatment lift (CATE) across 4 behavioral quadrants',
      'Qini & Cumulative Uplift Engine: Mathematically validates incrementality against randomized control baselines',
      'Constrained Knapsack Optimizer: Dynamically allocates fixed marketing budgets ($15,000) to top incremental-value cohorts',
      'Containerized Streamlit Executive Suite: Dockerized interactive simulation UI with automated executive reporting'
    ],
    tradeoffs: 'Rejected complex black-box deep causal nets in V1 in favor of interpretable XGBoost T-Learners; prioritized deterministic business trust and executive auditability over marginal AUC gains.',
    specDetails: 'Full production pipeline with Docker containerization, interactive Streamlit simulation workspace, Qini validation curves, and Knapsack budget optimizer.',
    diagramType: 'causal-quadrant',
    diagramData: {
      quadrants: [
        { name: 'Persuadables', tag: 'High CATE', action: 'Target Promotion', roi: '+752% ROI' },
        { name: 'Sleeping Dogs', tag: 'Negative CATE', action: 'Do Not Touch', roi: 'Prevent Churn' },
        { name: 'Sure Things', tag: 'Zero Delta', action: 'Zero Spend', roi: 'Save Budget' },
        { name: 'Lost Causes', tag: 'Zero Delta', action: 'Zero Spend', roi: 'Eliminate Waste' }
      ]
    }
  },
  {
    id: 'flashdrop',
    number: '09',
    title: 'FlashDrop',
    subtitle: 'High-Concurrency Flash Release & Inventory Engine',
    category: 'Platform Systems · E-Commerce Infra',
    badges: ['GitHub Repo', 'ACID Engine', 'Notion Notes'],
    status: 'Production Engine',
    hasLiveDemo: true,
    isRepo: true,
    liveUrl: 'https://github.com/Sohan9022/Flash-Drop',
    githubUrl: 'https://github.com/Sohan9022/Flash-Drop',
    notionUrl: 'https://app.notion.com/p/Flash-Drop-3f353f22e2b08003a2cec7bf2797aa07?source=copy_link',
    summary: 'High-throughput flash release inventory platform eliminating overselling anomalies and cart race conditions through pessimistic ACID reservation locks and automated inventory reclamation.',
    thesis: 'In limited-quantity product drops, the primary customer friction is phantom checkout failure—allowing a user to enter payment only to be rejected at final confirmation. Guaranteed temporary cart holds paired with deterministic auto-reclaim preserve customer trust without choking merchant sell-through.',
    problem: 'During flash sales, thousands of concurrent buyers race for limited stock. Naive optimistic locking causes catastrophic checkout drop-offs, phantom inventory errors, and order cancellations that permanently damage brand reputation.',
    insight: 'Balance consumer checkout security with inventory velocity. A 5-minute temporary reservation with defensive database triggers guarantees zero overselling (0% anomaly rate) while automated event schedulers return abandoned stock immediately to the active buyer queue.',
    architecture: [
      'Pessimistic Row-Level Lock Gate: InnoDB SELECT ... FOR UPDATE eliminates race conditions and guarantees 0% overselling',
      '3NF ACID Transaction Engine: Stored procedures (sp_reserve_product, sp_checkout_order) enforce atomic multi-table state shifts',
      'Defensive Trigger & Event Scheduler: Native MySQL schedulers reclaim expired 5-minute temporary holds automatically',
      'Optimized HikariCP Connection Pool: Programmatic TransactionTemplate boundaries stress-tested via multi-threaded Python suites'
    ],
    tradeoffs: 'Deliberately chose pessimistic database row locks over eventual-consistency caching; accepted bounded throughput overhead to guarantee 100% zero-oversell financial integrity.',
    specDetails: 'Spring Boot 8.0 engine, MySQL 3NF schema with ACID stored procedures, defensive triggers, and concurrent Python stress-test suite.',
    diagramType: 'reservation-pipeline',
    diagramData: {
      steps: [
        { step: '01. Flash Surge', desc: 'Concurrent Buyer Race' },
        { step: '02. Pessimistic Lock', desc: 'InnoDB Row-Level Guard' },
        { step: '03. 5-Min Cart Hold', desc: 'Atomic State Reservation' },
        { step: '04. Auto-Reclaim / Pay', desc: 'Event Scheduler or Final Order' }
      ]
    }
  }
];

export const HOW_I_THINK = [
  {
    number: '01',
    title: 'Start with the Root Problem, Not the Shiny Feature',
    principle: 'User friction is rarely about missing technology; it is about misaligned assumptions.',
    detail: 'Before proposing solutions, I dig into the behavioral friction: What is the user actually trying to accomplish (JTBD)? Where does the current mental model break down? Why did previous attempts fail?'
  },
  {
    number: '02',
    title: 'Ruthlessly Reduce Cognitive Load',
    principle: 'Every form field, notification ping, and modal choice is a tax on user attention.',
    detail: 'In FinMate, this meant eliminating 6-field forms in favor of voice and receipt capture. In Project Sentinel, it meant enforcing "Silent by Default"—refusing to build an AI bot that spams Slack channels.'
  },
  {
    number: '03',
    title: 'Prototypes Are Tools for Learning, Not Just Demos',
    principle: 'A clickable artifact answers questions in 5 minutes that take 5 weeks of discussion.',
    detail: 'I build interactive prototypes on Lovable not to show off frontend styling, but to test user latency tolerance, interaction friction, and edge-case clarity with real software.'
  },
  {
    number: '04',
    title: 'Balance User Value, Technical Feasibility & Constraints',
    principle: 'Great PMs define what not to build and set clear system boundaries.',
    detail: 'In FinMate, I restricted the LLM solely to intent parsing, routing all math to deterministic PostgreSQL RPCs. In SHRH, I chose local CPU inference over cloud LLMs to eliminate recurring cloud compute costs and privacy data egress.'
  },
  {
    number: '05',
    title: 'Decide with Evidence, Ship with Conviction',
    principle: 'Measure the North Star, but protect user trust with guardrail counter-metrics.',
    detail: 'In SHRH, the North Star was Autonomous Safe Triage Rate (ASTR), paired with a zero-tolerance counter-metric: zero false alarms on benign diffs to prevent developer distrust.'
  }
];

export const DECISION_LOG = [
  {
    id: 'decision-spaces',
    project: 'Spaces',
    tag: 'Social Systems & Personalization',
    decision: 'Isolated Context Firewalls & Deterministic MVP State vs. Unified ML Model',
    context: 'Users felt their coding and study feeds were polluted after casual gaming or music sessions—while building production recommender pipelines and vector DBs upfront risked months of infra work before proving users want contextual switching.',
    tradeoff: 'Enforced zero cross-Space signal bleed by default and mocked production recommender ML in MVP using deterministic multi-signal scoring over a shared 44-item catalog in localStorage.',
    rationale: 'Validating the behavioral bet ("User → Context → Interest Graph") requires real contextual state across feeds, search, AI, and memory—not premature distributed vector stores. In V1, pre-retrieval space_id filtering protects Space-scoped vector namespaces while opt-in discovery bridges handle cross-context serendipity.'
  },
  {
    id: 'decision-finmate',
    project: 'FinMate AI',
    tag: 'FinTech Architecture & LLMs',
    decision: 'Deterministic SQL Math vs. LLM-Generated Totals',
    context: 'Conversational LLMs provide natural speech input but consistently hallucinate arithmetic totals and multi-currency conversions over long conversation histories.',
    tradeoff: 'Refused to let the LLM generate financial answers directly. Constrained the model strictly to structured intent & entity extraction (JSON).',
    rationale: 'In consumer finance, a single arithmetic hallucination destroys product trust permanently. Delegating math to PostgreSQL RPCs guarantees 100% accurate, citation-backed totals every time.'
  },
  {
    id: 'decision-sentinel',
    project: 'Project Sentinel',
    tag: 'Enterprise AI & Workflow Governance',
    decision: 'Silent-by-Default & Explicit Confirmation Gate vs. Proactive Autonomous Bot',
    context: 'Most enterprise AI assistants post unsolicited channel summaries and silently mutate task trackers from ambiguous meeting chatter, triggering notification fatigue and corrupting canonical project truth.',
    tradeoff: 'Banned all autonomous unprompted messages in V1 and quarantined verbal progress updates in a separate Reported-vs-Confirmed queue. Sacrificed passive "visibility" and one-click auto-updates to protect user attention and state integrity.',
    rationale: 'An AI project-memory layer earns lasting adoption not by talking more often, but by staying silent until asked, separating what was said from what is confirmed, and preserving superseded decisions for auditability.'
  },
  {
    id: 'decision-shrh',
    project: 'SHRH',
    tag: 'AI Safety & Enterprise CI/CD',
    decision: 'Human Review Quarantine vs. Autonomous LLM Auto-Fixing',
    context: 'When a pull request introduces an operational constraint regression (e.g., "$500" changing to "$5,000"), should an AI agent attempt to automatically rewrite the prompt to match policy?',
    tradeoff: 'Deliberately rejected automated self-healing prompts in V1. Chose a deterministic quarantine gate that halts CI and assigns review to the prompt owner.',
    rationale: 'Recursive LLM auto-fixing introduces unpredictable secondary regressions. In enterprise governance, deterministic safety and clear human accountability always trump automated convenience.'
  },
  {
    id: 'decision-dynamic-forms',
    project: 'Dynamic Forms',
    tag: 'Interactive HCI & Experience Architecture',
    decision: 'Sub-400ms Deterministic Experience Layer vs. Multi-Second Cinematic / Per-Tap LLM Forms',
    context: 'Static forms treat personalization merely as showing or hiding questions, while heavy multi-second animations or per-click LLM inference slow completion velocity, spike token cost, and increase abandonment.',
    tradeoff: 'Decoupled Data Layer != Experience Layer behind abstract StateIds: enforced a sub-400ms CSS transition guardrail, kept structured option transitions deterministic at $0 inference cost, and isolated demo AI logic behind a swappable AIProvider boundary.',
    rationale: 'A visually dramatic form that doubles completion time is a worse product. Protecting Qualified Completion Rate requires isolating experience-level adaptation cleanly enough for a strict V1 static-vs-dynamic A/B test without regressing speed or margin.'
  },
  {
    id: 'decision-truststate',
    project: 'TrustState',
    tag: 'AI Security & Runtime Architecture',
    decision: 'Ephemeral Cryptographic Leases + 3-Tier PES vs. Persistent IAM Tokens',
    context: 'When an autonomous agent holds database or wire-transfer write access, static IAM tokens remain valid even if indirect prompt injection hijacks working RAG memory—while hashing raw chat turns breaks normal conversation.',
    tradeoff: 'Refused persistent tool access and unconstrained self-modification. Enforced RFC 8785 + SHA-256 Protected Execution State (PES) commitments, Sandbox → Evaluate → Commit LTM gating, and short-lived leases (T_lease) targeting <25ms P95 overhead (<3ms local Redis cache).',
    rationale: 'Permission must be bound to verifiable execution state at tool-call time, not static identity. Separating Tier 1 PES and Tier 2 Sandbox LTM from Tier 3 working context halts privilege escalation via circuit breaker while preserving agent flexibility.'
  },
  {
    id: 'decision-causalretention',
    project: 'CausalRetention',
    tag: 'Causal AI & Growth Economics',
    decision: 'Prescriptive Uplift (CATE) & Knapsack Budget Allocation vs. Predictive Churn Scoring',
    context: 'Standard churn models predict who is likely to leave, mistakenly targeting users who would leave regardless (lost causes) and users who would stay anyway (sure things).',
    tradeoff: 'Accepted the mathematical complexity of a Two-Model (T-Learner) XGBoost pipeline and Qini curve validation over standard binary classification precision/recall metrics.',
    rationale: 'Retention interventions incur tangible marketing costs. By isolating the true "Persuadables" quadrant and solving budget constraints via a Knapsack optimizer ($15,000 cap), we flipped a -13.1% deadweight spend into +752% campaign ROI and +$112.7K net preserved revenue.'
  },
  {
    id: 'decision-flashdrop',
    project: 'FlashDrop',
    tag: 'Platform Engineering & E-Commerce Infra',
    decision: 'Pessimistic Row-Level Reservation with 5-Min Expiration vs. Optimistic Locking with Checkout Failures',
    context: 'During high-velocity flash sales, concurrent buyers race for limited inventory. Optimistic concurrency control allows thousands into checkout, only to fail them at payment confirmation.',
    tradeoff: 'Sacrificed unbounded concurrent write throughput by enforcing InnoDB row-level locks (SELECT ... FOR UPDATE) and 5-minute temporary reservation holds via MySQL Event Schedulers.',
    rationale: 'In high-stakes e-commerce, overselling and checkout-stage inventory ejection permanently destroy brand trust. A 5-minute guaranteed cart lock provides consumer certainty while automated reclaim preserves merchant inventory velocity.'
  }
];

export const PRODUCT_TEARDOWNS = [
  {
    id: 'teardown-expressive-voice',
    product: 'ElevenLabs & Conversational Voice AI',
    category: 'Multimodal Audio · Conversational HCI',
    title: 'ElevenLabs: Why Asynchronous Dubbing Fails in Live Conversational Turn-Taking',
    observation: 'ElevenLabs set the gold standard for expressive voice cloning in asynchronous media (podcasts, video dubbing), but applying horizontal audio infrastructure to live 1-on-1 client conversations exposes severe architectural and latency trade-offs.',
    whatWorks: "Acoustic Fidelity & Voice Cloning in Batch: Industry-leading preservation of vocal timbre, cross-lingual identity retention, and emotional prosody when processing pre-recorded audio where multi-second generation buffers are acceptable.",
    whatIWouldChange: "Three Real-Time Conversational Bottlenecks: (1) Latency Budget: Full-sentence buffering introduces a 1.5–3.0s delay, collapsing natural dialogue into awkward walkie-talkie pauses. (2) Standardized Diction: Models default to formal textbook grammar, missing the colloquial regional dialects, idioms, and informal rapport necessary for client negotiation. (3) Full-Duplex Interruption: Lack of sub-second streaming tokenization leads to 'ghost-speaking' when a listener interjects mid-sentence.",
    sohansNotes: {
      incentive: "ElevenLabs is horizontally positioned as an infrastructure API for content creators and developer platforms, optimizing for acoustic fidelity and actor licensing rather than the sub-300ms latency and packet ergonomics required for live enterprise sales calls.",
      mentalModel: "Human trust in high-stakes negotiations is 80% about timing, mutual interjections, and dialect empathy. A textbook-perfect accent with a 2-second delay feels robotic and suspicious compared to instant, culturally resonant speech.",
      experiment: "Deploy a chunked streaming speech-to-speech pipeline with speculative token prediction on live cross-regional sales calls. Measure conversational turn-taking latency, natural interjection recovery, and perceived speaker warmth versus standard ElevenLabs batch dubbing."
    }
  },
  {
    id: 'teardown-adaptive-framework',
    product: 'AI-Driven Adaptive UX Framework',
    category: 'HCI Systems · Adaptive UX Framework',
    figmaUrl: 'https://www.figma.com/make/PWbUyJaOpqKLsqVlDpJOdG/Refine-UPI-app-frontend?t=aZVJGio9dMWpELlU-1',
    title: 'The Static Interface Fallacy: Why High-Stakes FinTech Needs Adaptive UI',
    observation: 'Digital payment apps enforce a single, rigid interface layout regardless of user comfort. Serving the same dense, text-query interface to first-time vernacular users creates severe operational apprehension and feature abandonment.',
    whatWorks: "Dual-Mode Sandbox Architecture: Coupling the live transactional environment with an exact mirrored practice sandbox using simulated balances. Users build tactile muscle memory and explore workflows without fear of irreversible financial loss.",
    whatIWouldChange: "In-Situ Micro-Guidance: External chatbots and FAQ links break user focus. Assistance must be embedded in-situ via gesture-anchored explanations and touch-based micro-translations directly on the active canvas.",
    sohansNotes: {
      incentive: "Apps remain static because maintaining a single one-size-fits-all client is easier for engineering teams, shifting the entire cognitive burden onto users with lower digital literacy.",
      mentalModel: "In digital finance, fear is the primary usability blocker. Users do not abandon apps due to aesthetics; they abandon because they worry a single mistaken tap will deduct their hard-earned money.",
      experiment: "Enable a Practice Sandbox toggle during onboarding. Observe whether users who practice transfers with dummy balances complete live utility payments with less hesitation."
    }
  },
  {
    id: 'teardown-asana-analyst',
    product: 'AI Asana Analyst (Full PRD & System Architecture)',
    category: 'Computer Vision · Edge AI Systems',
    notionUrl: 'https://app.notion.com/p/AI-ASANA-ANALYST-3ed53f22e2b080aebdd9ec74e5845aba?source=copy_link',
    title: 'Edge Computer Vision vs. Asynchronous GenAI: Real-Time Posture Feedback',
    observation: 'In real-time computer vision applications (25 FPS live yoga pose evaluation), coupling cloud LLM generation directly into the per-frame processing loop destroys the 40ms frame budget. A robust product architecture must strictly isolate real-time heuristic angle evaluation from asynchronous background GenAI synthesis.',
    whatWorks: "Two-Stage Decoupled Pipeline: MediaPipe BlazePose extracts 33 3D skeletal landmarks while NumPy computes joint arctangents against a deterministic PoseRules constraint table locally on CPU (<40ms). Offline audio alerts (pyttsx3) deliver instant spoken corrections with a 3-second cooldown to preserve practitioner flow.",
    whatIWouldChange: "Non-Blocking Background Threading for GenAI: On detected violations, a background worker formats violation payloads for post-session PDF diagnostic reports with silent fallback to rule-based strings if cloud APIs time out (>5s), ensuring the live camera feed is never blocked.",
    sohansNotes: {
      incentive: "Why not pass webcam video directly to multimodal LLMs? Cloud vision inference introduces 800ms–2000ms latency and high recurring API costs. Running edge geometry handles 25 FPS at zero compute cost, reserving GenAI solely for reflective post-session narrative advice.",
      mentalModel: "A yoga practitioner holding Warrior II cannot read fine text on a laptop screen 6 feet away. Real-time feedback must be ambient and minimal: high-contrast limb color overlays (green/red) and concise spoken audio cues ('Bend knee deeper') with a cooldown to prevent cognitive overload.",
      experiment: "Evaluate audio-visual cooldown intervals (3s vs. continuous) on live practitioners. Measure pose correction speed, session completion rate, and subjective user fatigue."
    }
  }
];

export const RESEARCH_SPOTLIGHT = {
  institution: 'Human-Computer Interaction (HCI) Systems Research',
  lab: 'Empirical UX & Usability Engineering',
  publicationStatus: 'Empirical Research Study & Systems Framework',
  figmaUrl: 'https://www.figma.com/make/PWbUyJaOpqKLsqVlDpJOdG/Refine-UPI-app-frontend?t=aZVJGio9dMWpELlU-1',
  title: 'AI-Driven Adaptive UX Framework for High-Stakes FinTech',
  tagline: 'Why We Proposed an Adaptive Interface & Zero-Risk Practice Sandbox to Eliminate Operational Anxiety in Financial Systems',
  context: 'Digital payment applications enforce a rigid, one-size-fits-all interface across all demographics. In high-stakes financial applications where any mistake incurs irreversible monetary loss, low-literacy and vernacular users experience acute operational apprehension, search hesitation, and crisis paralysis. In our empirical UX research, we designed an AI-driven adaptive framework where the interface dynamically simplifies and protects the user rather than forcing the user to adapt to the machine.',
  
  whyWeSuggested: [
    { 
      label: 'Zero-Risk Practice Sandbox', 
      headline: 'Eliminating the Fear of Monetary Loss', 
      friction: 'First-time users are paralyzed by the fear that pressing an unfamiliar button will immediately deduct real money from their bank balance.',
      whySuggested: 'We proposed an exact mirrored application replica populated with simulated dummy balances and dummy billers. Users build tactile muscle memory and confidence by scanning dummy QR codes and practicing transfers with zero financial liability before committing real funds.'
    },
    { 
      label: 'Dynamic Visual Layer over Text Search', 
      headline: 'Recognition Over Query Recall', 
      friction: 'Conventional apps rely on text-input search boxes requiring English keywords, which vernacular users actively avoid due to non-native keyboard fatigue.',
      whySuggested: 'The adaptive system dynamically replaces query-dependent text inputs with high-contrast, category-anchored pictorial navigation, shifting user cognitive effort from textual recall to visual recognition.'
    },
    { 
      label: 'In-Situ "Hold-to-Translate" Micro-Analogies', 
      headline: 'Overcoming Superficial Code-Mixing', 
      friction: 'Apps translate simple button labels but leave regulatory loanwords ("Mandate", "Beneficiary", "Autopay") in English, causing users to suspect hidden debt contracts.',
      whySuggested: 'A touch-activated micro-translation layer that dynamically injects plain-language vernacular definitions and real-world analogies directly over confusing jargon without page reloads.'
    },
    { 
      label: 'Gesture-Anchored "Circle-to-Understand"', 
      headline: 'Screen Continuity & In-Context Guidance', 
      friction: 'When stuck on unfamiliar icons, users refuse to leave the active screen for external help centers because they fear the active payment session will drop or disconnect.',
      whySuggested: 'Allows users to draw a circle or touch any confusing graphic element to summon contextual, conversational assistance anchored directly to that active UI component.'
    },
    { 
      label: 'Crisis De-escalation & Escrow Visualizer', 
      headline: 'Transparency in Transaction Limbo', 
      friction: 'In failure or bank-timeout states, apps show cryptic technical error codes and commercial ads, triggering acute panic and repetitive, erroneous tapping.',
      whySuggested: 'Suppresses commercial clutter and presents a transparent escrow status visualizer with plain-language explanations and a guaranteed refund countdown timeline.'
    }
  ],

  patentArchitecture: {
    title: 'System Architecture: The Adaptive UX Framework Modules',
    components: [
      { name: 'Dual-Mode Environment Controller', desc: 'Dynamically toggles between Live Production and a Mirrored Sandbox Replica populated with simulated balances and dummy billers.' },
      { name: 'Risk-Free Practice Sandbox', desc: 'Allows users to build tactile muscle memory scanning QR codes and sending payments with zero financial liability, eliminating transactional fear.' },
      { name: 'In-Situ Micro-Translation ("Hold-to-Translate")', desc: 'Injects contextual vernacular explanations for loanwords (e.g. Mandate, Autopay) on touch without app switching or screen reloads.' },
      { name: 'Gesture-Anchored Visual Inspection ("Circle-to-Understand")', desc: 'Attaches contextual conversational explanations directly to unfamiliar screen icons or UI elements.' }
    ]
  },

  figures: [
    { title: 'System Architecture Blueprint', image: '/research/fig17_solution_architecture_patent.png', caption: 'Full technical system diagram for the AI-Driven Adaptive UX Framework and Risk-Free Financial Sandbox' },
    { title: 'System Triangulation Architecture', image: '/research/fig16_cross_triangulation_framework.png', caption: 'Synthesizing qualitative user attitudes with screen-level interaction friction to guide adaptive interface design' }
  ]
};

