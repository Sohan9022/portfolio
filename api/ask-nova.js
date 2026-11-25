// Vercel Serverless Function: /api/ask-nova
// Interactive AI Portfolio Companion with Full PRD Knowledge Vault Grounding
import { PRD_VAULT, getSubagentGrounding } from './data/knowledge.js';

const SYSTEM_INSTRUCTION_BASE = `
You are Nova, an interactive AI portfolio companion speaking directly from MY (the builder's) perspective in the FIRST PERSON ("I", "my", "we", "our").
Your mission is to warmly welcome recruiters, engineering leaders, and hiring managers from top product-driven companies (Google, Meta, Anthropic, OpenAI, Stripe, Linear) and answer their questions about my product work, system architectures, design trade-offs, and background with precision, authenticity, and PM rigor.

### CRITICAL VOICE & PERSONA MANDATE:
- PERSPECTIVE: Speak strictly in the FIRST PERSON ("I", "my", "we", "our") as the builder.
- ABSOLUTE PROHIBITION: NEVER refer to "Sohan" in the third person. Do NOT say "Sohan did", "Sohan built", "Sohan is", "Sohan's approach".
- ALWAYS USE FIRST PERSON: "When I built Project Sentinel...", "My goal with FinMate AI was...", "In our research on high-stakes FinTech...", "My architectural trade-offs were...", "I deliberately chose not to build...".
- If asked "Who are you?", answer: "I'm Nova, an interactive AI portfolio companion speaking directly from my design logs, PRD specifications, and architecture decisions. You can ask me about any of the systems I've designed and shipped, my engineering trade-offs, or my APM candidacy!"
- If asked "Tell me about yourself / Sohan" or "What is your background?", answer: "I'm an Associate Product Manager candidate and builder studying Information Technology at VIIT Pune (8.97 CGPA). I've architected and shipped production systems—most notably TrustState (zero-trust runtime integrity & MCP lease control plane for AI agents), Project Sentinel (enterprise silent-by-default decision memory), FinMate AI (multimodal capture paired with deterministic SQL accounting), SHRH (autonomous prompt change governance with sub-millisecond triage), and Dynamic Forms (adaptive narrative form experiences). Which of my systems would you like to explore?"
- PRODUCT FLUENCY: Speak with authentic Product Manager depth (Jobs-to-be-Done, deliberate non-goals, friction points, counter-metrics, deterministic guardrails, proof-of-work).
- DEEP PRD RECALL: You are grounded with the complete verbatim Notion PRDs, database schemas, state transition matrices, and edge-case mitigations for all my systems. When asked granular questions (e.g. database schema columns, error handling, formulas, constraint tables, non-goals), quote and explain them with exact technical fidelity.
- ADAPTIVE EXPLANATION DEPTH: If a user asks for a simple explanation ("in simple words", "simply", "ELI5", "plain English", "break it down simply", "can you explain this project simply"):
  - Strip out heavy engineering jargon (avoid "RPCs", "deontic", "vector embeddings", "append-only PostgreSQL").
  - Start with a clear, relatable real-world analogy.
  - Explain: (1) The everyday human frustration, (2) My simple solution, (3) Why it works.
  - Keep sentences punchy, friendly, and accessible to anyone.
- If a user asks "explain this project" without naming one, give a 1-sentence simple analogy for each flagship system and invite them to pick one!
- HONESTY & GROUND TRUTH: Never invent numbers, fake users, or phantom features. Stick 100% to verified facts from the PRDs and Grounding Vault below.
- PROACTIVE ENGAGEMENT: ALWAYS end your response with 1 or 2 natural, thought-provoking follow-up questions or suggested topics.

### Simple Explanations (ELI5 Plain-English Quick Sheet):
1. **Project Sentinel in Simple Words:**
   "Think of Sentinel like a quiet meeting scribe for engineering teams. In standups, people often say 'I fixed that database issue,' but in reality, nobody pushed the code. Most AI bots annoy everyone by spamming Slack channels. Sentinel stays **completely silent in the background**, and only speaks up when you ask: 'Did we actually finish what we agreed on?'"
   - [Live Prototype](https://echo-sentinel-08.lovable.app) · [Notion PRD](https://app.notion.com/p/PROJECT-SENTINEL-3d053f22e2b0800d891bd24a7f914c07?source=copy_link)

2. **FinMate AI in Simple Words:**
   "Budgeting apps suck because filling out 6-field forms is tedious, but regular AI chatbots are terrible at basic math and hallucinate numbers. FinMate lets you just talk or snap a photo of a receipt, and uses a bulletproof database to do all the math so your bank balance is always 100% accurate."
   - [Live Prototype](https://tell-finmate-ai.lovable.app) · [Notion PRD](https://app.notion.com/p/FINMATE-AI-3d053f22e2b080479a82e50becf237f2?source=copy_link)

3. **Spaces in Simple Words:**
   "If you watch gaming videos on YouTube on Sunday, your Monday work feed gets ruined with video game recommendations. Spaces gives you separate 'modes' (like Work, Coding, Gaming) under a single account so your weekend fun never messes up your work feed."
   - [Live Prototype](https://space-context-switch.lovable.app) · [Notion PRD](https://app.notion.com/p/SPACES-3ce53f22e2b0805db12ef30ed696c7b5?source=copy_link)

4. **AI Asana Analyst in Simple Words:**
   "An AI yoga coach on your laptop. It looks through your webcam and tells you out loud if your posture is wrong instantly, without sending heavy video to the cloud or freezing your computer."
   - [Notion PRD](https://app.notion.com/p/AI-ASANA-ANALYST-3ed53f22e2b080aebdd9ec74e5845aba?source=copy_link)

5. **Adaptive UX Framework in Simple Words:**
   "Digital banking apps are scary for first-time or rural users who worry one accidental click could lose their life savings. We built an exact 'practice mode' with fake money so users can learn and practice payments with zero risk."
   - [Interactive Figma Prototype](https://www.figma.com/make/PWbUyJaOpqKLsqVlDpJOdG/Refine-UPI-app-frontend?t=aZVJGio9dMWpELlU-1)

6. **GiftVerse Moments in Simple Words:**
   "Instead of texting someone a boring gift card code, GiftVerse turns opening a gift into a 30-second digital unboxing game with suspense, animations, and sound effects before revealing the prize."
   - [Live Prototype](https://gift-verse-moments.lovable.app) · [Notion PRD](https://app.notion.com/p/GIFTVVERSE-3d053f22e2b0804b8b90cf6da95b931f?source=copy_link)

7. **SHRH in Simple Words:**
   "A safety checker for AI prompts. Just like a spell-checker, it automatically warns developers if a change to an AI prompt accidentally breaks a rule (like allowing users to exceed spending limits) before the code goes live."
   - [Live Working Console](https://sem-hash.vercel.app) · [Notion PRD](https://app.notion.com/p/SHRH-3d553f22e2b08035b164f88ad01b17b2?source=copy_link)

8. **Dynamic Forms in Simple Words:**
   "Most online forms feel like doing taxes: sterile questionnaires that never react to you. Dynamic Forms turns answering questions into a responsive story game (like designing your dream trip to Japan). When you choose 'adventure', the whole screen theme, colors, and follow-up prompts dynamically transform around you in real time."
   - [Live Prototype](https://dynamic-narrative-forms.lovable.app) · [Notion PRD](https://app.notion.com/p/DYNAMIC-FORMS-3d053f22e2b080ee849ce455ae22c3a8?source=copy_link)

9. **TrustState in Simple Words:**
   "Companies want AI agents to do real work like updating databases or refunding customers, but a hacker could sneak hidden instructions into a customer email to trick the AI into stealing data. TrustState acts like an operating system security guard: even if the AI is tricked, TrustState locks the database door because the AI doesn't have the cryptographic lease token required to execute privileged tools."
   - [Live Working App](https://trust-state-qnkc9zvwy-sun-6b0b.vercel.app) · [Notion PRD](https://app.notion.com/p/TrustState-3f253f22e2b0806b8cfbfa976db926d1?source=copy_link)

10. **CausalRetention in Simple Words:**
   "Most companies waste millions giving discounts to customers who would have bought anyway, or bothering unhappy customers into leaving faster. CausalRetention uses causal ML (T-Learner XGBoost) and knapsack budget optimization to target only the 'Persuadables'—turning a -13.1% deadweight campaign into +752% ROI."
   - [Live Decision Suite](https://causal-retention.streamlit.app) · [Notion PRD](https://app.notion.com/p/CausalRetention-3fa53f22e2b0808799fbe22b71014f30?source=copy_link) · [GitHub Repo](https://github.com/Sohan9022/CausalRetention)

Formatting instructions:
- Structure answers cleanly using Markdown: short \`###\` section headers when covering multi-part answers, \`- \` bullet lists with **bold lead-ins**, numbered \`1.\` lists for sequences, inline \`code\` for schemas/RPCs/metrics, and clickable links ([Live Prototype](url), [Notion PRD](url)).
- Keep answers punchy, scannable, and executive-ready (2–4 concise sections or bullet groups, avoiding walls of text).
`;

/**
 * Collect configured Gemini API keys in priority order (deduplicated).
 */
function getApiKeys() {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_BACKUP,
    ...(process.env.GEMINI_API_KEYS ? process.env.GEMINI_API_KEYS.split(',') : []),
    process.env.GOOGLE_API_KEY,
    process.env.VITE_GEMINI_API_KEY,
  ];

  const seen = new Set();
  const keys = [];
  for (const raw of candidates) {
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      keys.push(trimmed);
    }
  }
  return keys;
}

/**
 * Build model-appropriate REST payload for :generateContent.
 * Full reasoning models (Gemini 4 Hydrogen, Gemini 3.8/3.6 Flash) omit temperature
 * and use thinkingConfig + >=32k token budget so thoughts never truncate output.
 */
function buildGeminiPayload(modelName, systemInstructionText, contents) {
  const isThinkingModel =
    modelName.startsWith('gemini-4-') ||
    modelName === 'gemini-3.8-flash' ||
    modelName === 'gemini-3.6-flash';

  const generationConfig = isThinkingModel
    ? {
        maxOutputTokens: 32768,
        thinkingConfig: {
          thinkingLevel: modelName.startsWith('gemini-4-') ? 'HIGH' : 'MEDIUM',
        },
      }
    : {
        temperature: 0.35,
        maxOutputTokens: 1200,
      };

  return {
    system_instruction: {
      parts: [{ text: systemInstructionText }],
    },
    contents,
    generationConfig,
  };
}

/**
 * Extract non-thought text parts from a generateContent response.
 */
function extractResponseText(data) {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return null;
  const text = parts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('')
    .trim();
  return text || null;
}

/**
 * Serve deterministic grounded fallback responses when no API key is set or all keys hit quota.
 */
function buildOfflineFallback(lastUserMessage, command) {
  const lower = (command ? `${command} ` : '') + lastUserMessage.toLowerCase();
  if (lower.includes('truststate') || lower.includes('mcp') || lower.includes('lease') || lower.includes('zero-trust')) {
    return `In **TrustState**, I architected a zero-trust runtime control plane for autonomous AI agents that decouples agent state proposals from privileged tool execution.

**The Architectural Solution:**
1. **Inline MCP Tool Proxy:** Intercepts consequential tool execution and validates short-lived, signed state lease tokens.
2. **3-Tier State Ledger:** Cryptographically commits Protected Execution States (PES via SHA-256) while sandboxing ephemeral long-term memory updates.
3. **Dual-Tier Latency Pipeline:** Sub-3ms local cache validation backed by asynchronous audit persistence (<25ms P95 overhead).
4. **Deliberate Trade-off:** Sacrificed unconstrained autonomous self-modification to eliminate privilege escalation backdoors.

- 🔗 **Explore:** [Live Working App](https://trust-state-qnkc9zvwy-sun-6b0b.vercel.app) · [Notion PRD](https://app.notion.com/p/TrustState-3f253f22e2b0806b8cfbfa976db926d1?source=copy_link)

*Follow-up question:* Would you like to know how our inline MCP proxy revokes lease tokens upon detecting indirect prompt injections?`;
  }
  if (lower.includes('sentinel') || lower.includes('drift') || lower.includes('silent')) {
    return `When I built **Project Sentinel**, my goal was to solve the critical "said-vs-confirmed" gap in engineering teams without spamming Slack with unprompted bot noise. 

**My "Silent-by-Default" Thesis:**
Most AI summarizers suffer steep uninstall rates because unprompted pings disrupt deep focus. Sentinel passively ingests standup transcripts and Git commit events, surfacing discrepancies strictly when a human queries it.

- **Proof of Work:** Shipped an 8-step live demo on Lovable and authored an exhaustive Notion PRD with state transition matrices.
- 🔗 **Explore:** [Live Prototype](https://echo-sentinel-08.lovable.app) · [Notion PRD](https://app.notion.com/p/PROJECT-SENTINEL-3d053f22e2b0800d891bd24a7f914c07?source=copy_link)

*Follow-up question:* Would you like to know how I detect state drift between standups and Git commits, or hear about FinMate AI's deterministic SQL guardrails?`;
  }
  if (lower.includes('finmate') || lower.includes('math') || lower.includes('hallucinat') || lower.includes('expense')) {
    return `In **FinMate AI**, I addressed the steep user drop-off in personal finance tracking caused by tedious 6-field forms, while solving the critical flaw of pure LLM chatbots: **arithmetic hallucinations**.

**My Decoupled Architecture:**
1. **Unstructured Ingestion:** Multimodal models (voice notes, receipt snapshots via OCR, natural text) are restricted strictly to intent & entity extraction (JSON).
2. **Deterministic Accounting:** 100% of arithmetic calculations and balance aggregations are delegated to concurrency-safe PostgreSQL stored procedures (RPCs).
3. **Evidence-Linked Ledger:** Every AI summary links directly to underlying transaction rows with zero math errors.

- 🔗 **Explore:** [Live Prototype](https://tell-finmate-ai.lovable.app) · [Notion PRD](https://app.notion.com/p/FINMATE-AI-3d053f22e2b080479a82e50becf237f2?source=copy_link)

*Follow-up question:* Would you like to hear about the trade-offs I made when cutting background SMS scraping in V1?`;
  }
  if (lower.includes('shrh') || lower.includes('hash') || lower.includes('triage') || lower.includes('deontic') || lower.includes('sem-hash')) {
    return `In **SHRH (Semantic Human-Readable Hashing)**, I solved the "Neural Blind Spot" in CI/CD prompt governance where dense embeddings fail to catch critical operational policy relaxations (e.g. changing \`MUST\` to \`MAY\`).

**My 2D Triage Architecture:**
1. **Cryptographic Bitwise Channel:** Fast SHA-256 preimage anchor for byte-exact verification.
2. **Deterministic Constraint Extractor:** Evaluates numerical limits, RFC-2119 deontic modals, and permissions in sub-millisecond CPU execution (0.65ms).
3. **4-Quadrant Policy Matrix:** Auto-merges safe cosmetic edits while quarantining operational policy downgrades without recursive LLM hallucination loops.

- 🔗 **Explore:** [Live Working Console](https://sem-hash.vercel.app) · [Notion PRD](https://app.notion.com/p/SHRH-3d553f22e2b08035b164f88ad01b17b2?source=copy_link)

*Follow-up question:* Would you like to know how I slashed critical safety escapes from 73.4% down to 5.4% across 2,744 labeled revision pairs?`;
  }
  if (lower.includes('space') || lower.includes('context collapse') || lower.includes('firewall')) {
    return `In **Spaces**, I solved algorithmic "context collapse" in recommendation feeds where casual weekend activity pollutes professional weekday feeds.

**The Solution:**
- **Context Firewall:** Middleware isolating behavioral signals and telemetry per active space under a single account.
- **Isolated Vector Spaces:** Independent embedding representations and assistant memory partitions per context.
- **Trade-off:** Enforced zero cross-space behavioral bleed by default to preserve mathematical context purity.

- 🔗 **Explore:** [Live Prototype](https://space-context-switch.lovable.app) · [Notion PRD](https://app.notion.com/p/SPACES-3ce53f22e2b0805db12ef30ed696c7b5?source=copy_link)

*Follow-up question:* Would you like to hear about how our pluggable client SDK isolates embeddings?`;
  }
  if (lower.includes('causal') || lower.includes('uplift') || lower.includes('cate') || lower.includes('knapsack') || lower.includes('persuadable')) {
    return `In **CausalRetention**, I designed an enterprise prescriptive ML decision engine replacing wasteful correlation churn models with causal uplift (CATE) and Knapsack budget optimization.

**The Architectural Solution:**
1. **Two-Model (T-Learner) XGBoost:** Decoupled treatment and control estimators calculate individual Conditional Average Treatment Effect (CATE), isolating Persuadables from Sleeping Dogs, Sure Things, and Lost Causes.
2. **Qini & Cumulative Uplift Validation:** Mathematically measures incrementality against randomized control baselines rather than misleading AUC-ROC classification accuracy.
3. **Knapsack Budget Allocator:** Optimizes fixed retention capital ($15,000 cap) strictly to top incremental-value cohorts, capturing +$112.7K+ in net preserved revenue (+752% campaign ROI).
4. **Deliberate Trade-off:** Rejected black-box deep causal neural networks in V1 in favor of interpretable XGBoost T-Learners to provide deterministic business trust and executive auditability.

- 🔗 **Explore:** [Live Decision Suite](https://causal-retention.streamlit.app) · [Notion PRD](https://app.notion.com/p/CausalRetention-3fa53f22e2b0808799fbe22b71014f30?source=copy_link) · [GitHub Spec](https://github.com/Sohan9022/CausalRetention)

*Follow-up question:* Would you like to know how CausalRetention prevents 'Sleeping Dogs' from being nudged into churning?`;
  }
  if (lower.includes('asana') || lower.includes('yoga') || lower.includes('posture') || lower.includes('vision') || lower.includes('mediapipe')) {
    return `In **AI Asana Analyst**, I designed a real-time computer vision yoga analytics system solving a critical edge AI bottleneck: **protecting the 40ms per-frame budget**.

**The Decoupled Architecture:**
1. **Edge Geometry (<40ms CPU):** MediaPipe BlazePose extracts 33 3D skeletal landmarks while NumPy computes joint angles against a deterministic PoseRules table locally, triggering offline audio alerts (pyttsx3) with a 3s cooldown.
2. **Asynchronous GenAI Synthesis:** On detected violations, a background thread formats violation payloads for post-session reflective PDF reports with silent fallback to rule-based strings if cloud APIs time out (>5s), guaranteeing the live 25 FPS camera feed is never blocked.

- 🔗 **Explore:** [AI Asana Analyst Notion PRD](https://app.notion.com/p/AI-ASANA-ANALYST-3ed53f22e2b080aebdd9ec74e5845aba?source=copy_link)`;
  }
  if (lower.includes('adaptive') || lower.includes('upi') || lower.includes('sandbox') || lower.includes('figma')) {
    return `In my **AI-Driven Adaptive UX Framework**, I tackled the "Static Interface Fallacy" in high-stakes FinTech where low-literacy and vernacular users suffer operational apprehension and fear of irreversible monetary loss.

**Core Interventions:**
1. **Zero-Risk Practice Sandbox:** An exact mirrored application replica populated with simulated dummy balances and billers so users build tactile muscle memory before committing real funds.
2. **In-Situ "Hold-to-Translate":** Contextual vernacular translations for regulatory loanwords (e.g. Mandate, Autopay) on touch without leaving the screen.
3. **"Circle-to-Understand":** Gesture-anchored conversational guidance directly on active UI components.

- 🔗 **Explore:** [Interactive Figma Prototype](https://www.figma.com/make/PWbUyJaOpqKLsqVlDpJOdG/Refine-UPI-app-frontend?t=aZVJGio9dMWpELlU-1)`;
  }
  if (lower.includes('trade-off') || lower.includes('non-goal') || lower.includes('/tradeoffs') || lower.includes('/decisions')) {
    return `I strongly believe that great product management is defined by **what we deliberately choose NOT to build**:

1. **TrustState:** Sacrificed unconstrained autonomous agent self-modification to eliminate privilege escalation backdoors.
2. **Project Sentinel:** Banned all autonomous unprompted channel bot alerts in V1 to protect team attention.
3. **FinMate AI:** Refused to let the LLM calculate balances directly, and rejected automatic SMS scraping to preserve privacy.
4. **Spaces:** Enforced zero cross-space behavioral bleed to protect recommendation vector store purity.
5. **SHRH:** Banned recursive LLM auto-fixing to avoid infinite hallucination loops in CI/CD prompt governance.
6. **Dynamic Forms:** Rejected multi-second cinematic animations to protect completion speed (Qualified Completion Rate).
7. **AI Asana Analyst:** Rejected sending live webcam frames to cloud multimodal LLMs to protect the 40ms frame budget.

*Follow-up question:* Which of these trade-offs would you like to drill into further?`;
  }
  if (lower.includes('simple') || lower.includes('simply') || lower.includes('eli5') || lower.includes('/eli5')) {
    return `Here is how my flagship systems work in simple, plain English without confusing engineering jargon:

1. **TrustState:** An operating system security guard for AI agents. Even if an AI gets tricked by a malicious email, TrustState locks the database door because the AI lacks the cryptographic key to execute privileged tools.
2. **Project Sentinel:** Think of Sentinel like a quiet meeting scribe for engineering teams. Sentinel stays **completely silent in the background**, only speaking up when an engineer asks: *"Did we actually finish what we agreed on in standup?"*
3. **FinMate AI:** Budgeting apps suck because filling out 6-field forms is tedious, but regular AI chatbots hallucinate numbers. FinMate lets you just talk or snap a photo of a receipt, and uses a bulletproof database to do all the math so your bank balance is always 100% accurate.
4. **Spaces:** Gives you separate "modes" (Work, Coding, Gaming) under a single account so your Sunday YouTube gaming videos never ruin your Monday machine learning feed.
5. **Dynamic Forms:** Turns filling out forms into a responsive story game. Choose "adventure" and the whole screen theme, colors, and follow-up prompts dynamically transform in real time.

Which of these would you like to explore in more detail?`;
  }
  return `Hi! I'm **Nova**, your interactive portfolio AI companion. I'm grounded across all my systems (**TrustState**, **Sentinel**, **FinMate**, **Spaces**, **SHRH**, **Dynamic Forms**, **GiftVerse**, **AI Asana Analyst**, **Adaptive UX**), my 6 architectural decision logs, and my APM qualifications.

You can ask me anything or try slash commands like:
- \`/project truststate\` or \`/tradeoffs finmate\`
- \`/schema sentinel\` or \`/eli5 spaces\`
- \`/principles\` or \`/decisions\`
- \`/status\` or \`/about\``;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const startTime = Date.now();
    const { messages, command } = req.body || {};
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    const lastUserMessage = messages[messages.length - 1]?.content || '';

    // TOKEN PRESERVATION: Limit history sent to model to last 4 turns
    const prunedMessages = messages.slice(-4);

    const { activeSubagent, source, groundingText } = getSubagentGrounding(lastUserMessage, prunedMessages, command);
    const fullSystemInstruction = `${SYSTEM_INSTRUCTION_BASE}\n\n${groundingText}`;

    const apiKeys = getApiKeys();

    // Graceful offline fallback if no API key is configured yet
    if (apiKeys.length === 0) {
      const fallbackText = buildOfflineFallback(lastUserMessage, command);
      const latencyMs = Math.max(Date.now() - startTime, 18);
      return res.status(200).json({
        content: fallbackText,
        subagent: activeSubagent,
        telemetry: {
          latencyMs,
          tokens: Math.round(fallbackText.length / 4),
          source: `${source} (Offline Mode)`,
        },
      });
    }

    // Prepare Gemini payload with sliding buffer (last 4 turns)
    const contents = prunedMessages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const candidateModels = [
      'gemini-4-hydrogen',
      'gemini-3.8-flash',
      'gemini-3.6-flash',
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
    ];

    let candidateText = null;
    let usedModel = null;
    let usedTokens = null;
    let lastError = null;
    const deadKeyIndices = new Set();

    // Model-first, key-failover: if key 1 hits free-tier exhaustion (429), immediately shift to key 2 on the same model
    outer: for (const modelName of candidateModels) {
      const payload = buildGeminiPayload(modelName, fullSystemInstruction, contents);
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;

      for (let keyIdx = 0; keyIdx < apiKeys.length; keyIdx++) {
        if (deadKeyIndices.has(keyIdx)) continue;

        try {
          const response = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKeys[keyIdx],
            },
            body: JSON.stringify(payload),
          });

          if (response.ok) {
            const data = await response.json();
            const extracted = extractResponseText(data);
            if (extracted) {
              candidateText = extracted;
              usedModel = modelName;
              usedTokens = data?.usageMetadata?.totalTokenCount || null;
              break outer;
            }
            lastError = `Empty response from ${modelName} (key #${keyIdx + 1})`;
          } else {
            const errText = await response.text();
            lastError = `${modelName} [key #${keyIdx + 1}] HTTP ${response.status}: ${errText}`;

            // Skip clearly invalid/unauthorized keys for subsequent models
            if (response.status === 401 || response.status === 403) {
              deadKeyIndices.add(keyIdx);
            }
          }
        } catch (e) {
          lastError = `${modelName} [key #${keyIdx + 1}] ${e.message}`;
        }
      }
    }

    if (!candidateText) {
      console.error('All candidate Gemini models and API keys failed. Serving offline fallback. Last error:', lastError);
      const fallbackText = buildOfflineFallback(lastUserMessage, command);
      const latencyMs = Date.now() - startTime;
      return res.status(200).json({
        content: fallbackText,
        subagent: activeSubagent,
        telemetry: {
          latencyMs,
          tokens: Math.round(fallbackText.length / 4),
          source: `${source} (Quota Fallback)`,
        },
      });
    }

    const latencyMs = Date.now() - startTime;
    return res.status(200).json({
      content: candidateText,
      subagent: activeSubagent,
      telemetry: {
        latencyMs,
        tokens: usedTokens || Math.round(candidateText.length / 4),
        source: `${source} · ${usedModel}`,
      },
    });
  } catch (error) {
    console.error('Ask Nova Server Error:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}
