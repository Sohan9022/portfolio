// Hybrid BM25 + Precomputed Dense Vector (RRF) Retriever for Nova
import fs from 'fs';
import path from 'path';
import { tokenizeForSearch } from './tokenizer.js';

export const SUBAGENTS = {
  SYSTEMS: {
    id: 'systems',
    name: 'Systems & PRD Specialist',
    role: 'Technical Architecture & Verbatim PRD Grounding',
    icon: 'Terminal',
  },
  PRINCIPLES: {
    id: 'principles',
    name: 'Product Principles Specialist',
    role: "Sohan's Product Philosophy & JTBD Frameworks",
    icon: 'Compass',
  },
  DECISIONS: {
    id: 'decisions',
    name: 'Architectural Decision Auditor',
    role: 'Trade-off Analysis, Deliberate Non-Goals & Invariants',
    icon: 'ShieldCheck',
  },
  TEARDOWNS: {
    id: 'teardowns',
    name: 'Teardown & Systems Analyst',
    role: 'Deep-Dive Product & Systems Analysis (Edge CV, Voice, FinTech)',
    icon: 'Layers',
  },
  RESEARCH: {
    id: 'research',
    name: 'HCI Research Fellow',
    role: 'Empirical UX, Practice Sandboxes & South African Patent',
    icon: 'Sparkles',
  },
  QUALIFICATIONS: {
    id: 'qualifications',
    name: 'Qualifications & Career Officer',
    role: 'VIIT Pune (8.97 CGPA), Hackathons, Role Fit & Resume',
    icon: 'GraduationCap',
  },
};

const PROJECT_ALIASES = {
  truststate: ['truststate', 'trust state', 'mcp', 'lease token', 'state lease', 'pes', 'protected execution state', 'zero-trust', 'zero trust', 'rfc 8785', 'jcs', 'circuit breaker'],
  sentinel: ['sentinel', 'project sentinel', 'silent by default', 'silent-by-default', 'said-vs-confirmed', 'reported vs confirmed', 'reported_updates', 'drift resolution time', 'vpca', 'standup', 'state drift'],
  finmate: ['finmate', 'finmate ai', 'expense', 'samosa', 'receipt', 'ocr', 'lending', 'rahul', 'accounting', 'arithmetic', 'sql rpc'],
  spaces: ['spaces', 'space context', 'contextual worlds', 'context collapse', 'context firewall', 'context isolation', 'vector space', 'burner account', 'wrcs', 'space ai'],
  shrh: ['shrh', 'sem-hash', 'semhash', 'semantic hash', 'human-readable hash', 'deontic', 'rfc-2119', 'rfc 2119', '2744', '2,744', '0.65ms', 'triage gate', 'maya lin', 'prompt governance', 'neural blind spot', 'hicmr', 'lifar', 'astr', 'bip-39', 'minilm'],
  dynamic_forms: ['dynamic form', 'dynamic forms', 'narrative form', 'japan trip', 'experience layer', 'qualified completion'],
  giftverse: ['giftverse', 'gift verse', 'unboxing', 'suspense reveal', 'gift card', 'encrypted payload'],
  asana_analyst: ['asana', 'yoga', 'posture', 'mediapipe', 'blazepose', '40ms', 'frame budget', 'pyttsx3', 'warrior ii'],
  adaptive_ux: ['adaptive ux', 'adaptive ui', 'practice sandbox', 'upi', 'hold-to-translate', 'circle-to-understand', 'escrow visualizer', 'vernacular', 'south african patent', 'blind scoring'],
  causalretention: ['causalretention', 'causal retention', 'causal', 'uplift', 'cate', 't-learner', 'knapsack', 'persuadable', 'sleeping dogs', 'qini', 'xgboost', '752%'],
  flashdrop: ['flashdrop', 'flash drop', 'flash sale', 'oversell', 'overselling', 'innodb', 'select for update', 'sp_reserve_product', 'sp_checkout_order', 'hikaricp', '3nf', 'cart hold'],
  teardown_elevenlabs: ['elevenlabs', 'eleven labs', 'dubbing', 'turn-taking', 'voice cloning'],
};

const SYNONYM_MAP = {
  hallucinate: ['arithmetic', 'deterministic', 'sql', 'rpc', 'math'],
  hallucination: ['arithmetic', 'deterministic', 'sql', 'rpc', 'math'],
  hallucinations: ['arithmetic', 'deterministic', 'sql', 'rpc', 'math'],
  math: ['arithmetic', 'deterministic', 'postgresql', 'rpc'],
  spam: ['silent', 'unprompted', 'notification', 'fatigue', 'alert'],
  noisy: ['silent', 'unprompted', 'notification', 'fatigue'],
  notifications: ['silent', 'unprompted', 'alert', 'fatigue'],
  security: ['truststate', 'lease', 'pes', 'injection', 'quarantine', 'circuit'],
  hack: ['injection', 'tampering', 'lease', 'pes', 'quarantine'],
  injection: ['truststate', 'pes', 'lease', 'sandbox', 'tier'],
  database: ['schema', 'postgresql', 'mysql', 'innodb', 'table', '3nf', 'ledger', 'rpc'],
  tables: ['schema', 'postgresql', 'mysql', '3nf', 'ledger'],
  sql: ['postgresql', 'mysql', 'rpc', 'stored', 'procedure', 'innodb', 'acid'],
  schema: ['database', 'postgresql', 'mysql', 'rpc', 'stored', 'procedure', 'table', 'tables', '3nf', 'ledger', 'supabase', 'integrity', 'taxonomy', 'canonical'],
  poisoned: ['poisoning', 'injection', 'truststate', 'pes', 'lease', 'sandbox'],
  email: ['untrusted', 'injection', 'truststate', 'indirect'],
  abusing: ['escalation', 'lease', 'permission', 'privileged', 'gateway'],
  speed: ['latency', 'ms', 'fps', 'sub-millisecond', 'p95'],
  fast: ['latency', 'ms', 'fps', 'sub-millisecond', 'p95'],
  latency: ['ms', 'fps', 'p95', 'budget', 'cache', 'edge'],
  roi: ['causalretention', 'knapsack', 'uplift', 'cate', '752'],
  churn: ['causalretention', 'uplift', 'persuadables', 'sleeping', 'dogs'],
  tradeoffs: ['trade-off', 'non-goal', 'exclusion', 'decision', 'sacrifice', 'won'],
  tradeoff: ['trade-off', 'non-goal', 'exclusion', 'decision', 'sacrifice'],
  metrics: ['north', 'star', 'guardrail', 'counter-metric', 'kpi', 'sla', 'qini'],
  metric: ['north', 'star', 'guardrail', 'counter-metric', 'kpi', 'sla'],
  apm: ['product', 'manager', 'prd', 'jtbd', 'trade-off', 'north', 'star', 'google'],
  hire: ['fit', 'qualification', 'viit', 'cgpa', 'prd', 'shipped'],
  oversell: ['flashdrop', 'innodb', 'pessimistic', 'lock', 'reclaim', 'acid'],
  concurrency: ['flashdrop', 'innodb', 'pessimistic', 'hikaricp', 'lock'],
};

const PORTFOLIO_SIGNAL_WORDS = new Set([
  'sohan', 'nova', 'portfolio', 'project', 'projects', 'system', 'systems', 'prd', 'prds',
  'architecture', 'tradeoff', 'tradeoffs', 'trade-off', 'non-goal', 'nongoal', 'schema', 'sql',
  'metric', 'metrics', 'guardrail', 'north', 'star', 'prototype', 'lovable', 'vercel', 'figma',
  'apm', 'pm', 'product', 'resume', 'cgpa', 'viit', 'hackathon', 'patent', 'research', 'teardown',
  'truststate', 'sentinel', 'finmate', 'spaces', 'shrh', 'giftverse', 'asana', 'adaptive', 'causal',
  'causalretention', 'flashdrop', 'elevenlabs', 'mcp', 'rag', 'ai', 'agent', 'agents', 'llm',
  'database', 'latency', 'fit', 'google', 'anthropic', 'stripe', 'openai', 'linear', 'meta',
  'compare', 'explain', 'simple', 'eli5', 'decision', 'decisions', 'principles', 'built', 'shipped',
]);

let cachedIndex = null;
let cachedVectors = null;

export function loadNovaIndex() {
  if (cachedIndex) return cachedIndex;
  const candidatePaths = [
    new URL('./nova-index.json', import.meta.url),
    path.join(process.cwd(), 'api', 'data', 'nova-index.json'),
  ];
  let raw = null;
  for (const p of candidatePaths) {
    try {
      if (fs.existsSync(p)) {
        raw = fs.readFileSync(p, 'utf8');
        break;
      }
    } catch {
      // Try next candidate path
    }
  }
  if (!raw) {
    throw new Error('nova-index.json could not be located');
  }
  const parsed = JSON.parse(raw);
  cachedIndex = parsed;

  if (parsed?.embeddings?.enabled && parsed.embeddings.vectorsB64 && parsed.embeddings.dims > 0) {
    const buf = Buffer.from(parsed.embeddings.vectorsB64, 'base64');
    cachedVectors = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
  } else {
    cachedVectors = null;
  }
  return cachedIndex;
}

function matchAlias(haystack, alias) {
  if (alias.length <= 5 && !alias.includes(' ') && !alias.includes('-')) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(haystack);
  }
  return haystack.includes(alias);
}

export function extractMentionedProjects(text) {
  const lower = String(text || '').toLowerCase();
  const matched = [];
  for (const [projId, aliases] of Object.entries(PROJECT_ALIASES)) {
    if (aliases.some((alias) => matchAlias(lower, alias))) {
      matched.push(projId);
    }
  }
  return matched;
}

export function detectFacet(text, command) {
  const lower = `${command || ''} ${text || ''}`.toLowerCase();
  if (command === '/fit' || /\b(job description|role fit|fit for|why hire|google apm|anthropic pm|stripe pm|openai pm|linear pm|match.*role|fit check)\b/i.test(lower)) {
    return 'fit';
  }
  if (command === '/eli5' || /\b(simple words|simply|eli5|plain english|explain simply|non-technical|analogy)\b/i.test(lower)) {
    return 'eli5';
  }
  if (command === '/schema' || /\b(schema|table|tables|database|sql|rpc|stored procedure|column|3nf|innodb|ledger|state taxonomy|state transition|data model|canonical)\b/i.test(lower)) {
    return 'schema';
  }
  if (command === '/tradeoffs' || command === '/decisions' || /\b(trade-off|tradeoff|tradeoffs|non-goal|nongoal|why not|decision log|moscow|sacrifice|exclude|rejected)\b/i.test(lower)) {
    return 'tradeoffs';
  }
  if (/\b(metric|metrics|north star|kpi|guardrail|counter-metric|counter metric|roi|sla|latency|benchmark|experiment|qini|eval|validation)\b/i.test(lower)) {
    return 'metrics';
  }
  if (/\b(threat|risk|mitigation|failure mode|recovery|prompt injection|quarantine|rollback|security)\b/i.test(lower)) {
    return 'risk';
  }
  if (command === '/research' || command === '/patent' || command === '/teardown' || /\b(teardown|research|discovery|interview|patent|hci|sandbox|hold-to-translate|circle-to-understand)\b/i.test(lower)) {
    return 'research';
  }
  if (command === '/about' || command === '/skills' || command === '/credentials' || command === '/resume' || command === '/principles' || /\b(cgpa|viit|leetcode|hackathon|resume|background|who are you|tell me about yourself|philosophy|principles)\b/i.test(lower)) {
    return 'profile';
  }
  if (/\b(architecture|pipeline|topology|control plane|proxy|gateway|how does|how did|algorithm|implementation)\b/i.test(lower)) {
    return 'architecture';
  }
  return null;
}

export function analyzeQuery(userMessage = '', messageHistory = [], explicitCommand = null) {
  const currentText = `${explicitCommand || ''} ${userMessage}`.trim();
  const lowerCurrent = currentText.toLowerCase();
  const cmd = (explicitCommand || (userMessage.trim().startsWith('/') ? userMessage.trim().split(/\s+/)[0] : '')).toLowerCase();

  let targetProjects = extractMentionedProjects(currentText);
  const facet = detectFacet(currentText, cmd);

  // Only inherit previous turn's project on anaphoric follow-ups when current turn names no project
  const isAnaphoric =
    targetProjects.length === 0 &&
    (/\b(it|its|that|this|those|them|more|deeper|elaborate|schema|tradeoff|tradeoffs|metrics|latency|architecture)\b/i.test(lowerCurrent) ||
      lowerCurrent.split(/\s+/).length <= 6);

  if (isAnaphoric && Array.isArray(messageHistory) && messageHistory.length > 1) {
    const priorTurns = messageHistory.slice(0, -1).reverse();
    for (const turn of priorTurns) {
      const priorMatched = extractMentionedProjects(turn?.content || '');
      if (priorMatched.length > 0) {
        targetProjects = [priorMatched[0]];
        break;
      }
    }
  }

  const isComparison =
    targetProjects.length >= 2 ||
    /\b(compare|comparison|versus|vs\.?|difference between|across all|across your)\b/i.test(lowerCurrent);

  // Determine specialized subagent cleanly
  let activeSubagent = SUBAGENTS.SYSTEMS;
  if (cmd === '/fit' || facet === 'fit' || cmd === '/about' || cmd === '/skills' || cmd === '/credentials' || cmd === '/resume' || facet === 'profile') {
    activeSubagent = facet === 'profile' && (cmd === '/principles' || lowerCurrent.includes('philosophy') || lowerCurrent.includes('principle'))
      ? SUBAGENTS.PRINCIPLES
      : SUBAGENTS.QUALIFICATIONS;
  } else if (cmd === '/decisions' || cmd === '/tradeoffs' || facet === 'tradeoffs') {
    activeSubagent = SUBAGENTS.DECISIONS;
  } else if (cmd === '/principles' || cmd === '/rules' || lowerCurrent.includes('how i think') || lowerCurrent.includes('product philosophy')) {
    activeSubagent = SUBAGENTS.PRINCIPLES;
  } else if (cmd === '/teardown' || targetProjects.includes('teardown_elevenlabs') || lowerCurrent.includes('frame budget')) {
    activeSubagent = SUBAGENTS.TEARDOWNS;
  } else if (cmd === '/research' || cmd === '/patent' || (targetProjects.includes('adaptive_ux') && facet !== 'schema' && facet !== 'tradeoffs')) {
    activeSubagent = SUBAGENTS.RESEARCH;
  }

  return {
    cmd,
    currentText,
    targetProjects,
    facet,
    isComparison,
    activeSubagent,
  };
}

function expandQueryTokens(tokens) {
  const weighted = new Map();
  for (const t of tokens) {
    weighted.set(t, (weighted.get(t) || 0) + 1.0);
    const syns = SYNONYM_MAP[t];
    if (syns) {
      for (const s of syns) {
        weighted.set(s, Math.max(weighted.get(s) || 0, 0.45));
      }
    }
  }
  return weighted;
}

function scoreBM25(queryText, index) {
  const rawTokens = tokenizeForSearch(queryText);
  const queryTerms = expandQueryTokens(rawTokens);
  const k1 = 1.5;
  const b = 0.75;
  const { avgDl } = index.stats;
  const idf = index.idf;

  const scores = new Float64Array(index.chunks.length);
  for (let i = 0; i < index.chunks.length; i++) {
    const chunk = index.chunks[i];
    let score = 0;
    for (const [term, qWeight] of queryTerms.entries()) {
      const tf = chunk.tf[term];
      if (!tf) continue;
      const termIdf = idf[term] || 0.5;
      const denom = tf + k1 * (1 - b + b * (chunk.dl / avgDl));
      score += qWeight * termIdf * ((tf * (k1 + 1)) / denom);
    }
    scores[i] = score;
  }
  return scores;
}

async function embedQuery(text, apiKeys, modelName = 'gemini-embedding-001', dims = 256) {
  if (!apiKeys || apiKeys.length === 0) return null;
  for (let i = 0; i < apiKeys.length; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:embedContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKeys[i],
          },
          body: JSON.stringify({
            model: `models/${modelName}`,
            content: { parts: [{ text }] },
            taskType: 'RETRIEVAL_QUERY',
            outputDimensionality: dims,
          }),
          signal: controller.signal,
        }
      );
      clearTimeout(timer);
      if (!res.ok) continue;
      const data = await res.json();
      const values = data?.embedding?.values;
      if (!Array.isArray(values) || values.length !== dims) continue;

      let normSq = 0;
      for (let d = 0; d < dims; d++) normSq += values[d] * values[d];
      const norm = Math.sqrt(normSq) || 1;
      const vec = new Float32Array(dims);
      for (let d = 0; d < dims; d++) vec[d] = values[d] / norm;
      return vec;
    } catch {
      clearTimeout(timer);
    }
  }
  return null;
}

function cosineScores(queryVec, vectorsFlat, chunkCount, dims) {
  const scores = new Float64Array(chunkCount);
  for (let i = 0; i < chunkCount; i++) {
    const offset = i * dims;
    let dot = 0;
    for (let d = 0; d < dims; d++) {
      dot += queryVec[d] * vectorsFlat[offset + d];
    }
    scores[i] = dot;
  }
  return scores;
}

function buildRankArray(scores) {
  const indices = Array.from({ length: scores.length }, (_, i) => i);
  indices.sort((a, b) => scores[b] - scores[a]);
  const ranks = new Int32Array(scores.length);
  for (let r = 0; r < indices.length; r++) {
    ranks[indices[r]] = r + 1;
  }
  return { ranks, ordered: indices };
}

/**
 * Retrieve top relevant PRD / portfolio chunks with RRF + project/facet affinity + diversity.
 */
export async function retrievePortfolioContext(userMessage = '', messageHistory = [], explicitCommand = null, apiKeys = []) {
  const t0 = performance.now();
  const index = loadNovaIndex();
  const analysis = analyzeQuery(userMessage, messageHistory, explicitCommand);

  const searchQuery = [
    analysis.currentText,
    analysis.targetProjects.join(' '),
    analysis.facet || '',
  ].join(' ').trim();

  const bm25 = scoreBM25(searchQuery, index);
  const { ranks: bm25Ranks, ordered: bm25Ordered } = buildRankArray(bm25);
  const maxBm25 = bm25[bm25Ordered[0]] || 0;

  let vecScores = null;
  let vecRanks = null;
  let maxCosine = 0;
  let usedVectorSearch = false;

  if (cachedVectors && index.embeddings?.enabled && apiKeys.length > 0 && analysis.cmd !== '/eli5') {
    const qVec = await embedQuery(analysis.currentText, apiKeys, index.embeddings.model, index.embeddings.dims);
    if (qVec) {
      vecScores = cosineScores(qVec, cachedVectors, index.chunks.length, index.embeddings.dims);
      const vecRankResult = buildRankArray(vecScores);
      vecRanks = vecRankResult.ranks;
      maxCosine = vecScores[vecRankResult.ordered[0]] || 0;
      usedVectorSearch = true;
    }
  }

  // Out-of-scope check: no explicit command, no project match, no portfolio keywords, weak chunk term coverage
  const queryTokens = tokenizeForSearch(analysis.currentText);
  const uniqueQueryTerms = [...new Set(queryTokens)];
  const hasPortfolioTerm = uniqueQueryTerms.some((t) => PORTFOLIO_SIGNAL_WORDS.has(t));
  const topChunkTf = index.chunks[bm25Ordered[0]]?.tf || {};
  const bestChunkMatchedCount = uniqueQueryTerms.filter((t) => Boolean(topChunkTf[t])).length;
  const bestChunkMatchedRatio = uniqueQueryTerms.length > 0 ? bestChunkMatchedCount / uniqueQueryTerms.length : 0;

  const outOfScope =
    !analysis.cmd &&
    analysis.targetProjects.length === 0 &&
    !hasPortfolioTerm &&
    (usedVectorSearch
      ? maxCosine < 0.72 && (bestChunkMatchedCount < 2 || bestChunkMatchedRatio <= 0.5)
      : (bestChunkMatchedCount < 2 || bestChunkMatchedRatio <= 0.5));

  // Reciprocal Rank Fusion + Domain Structural Affinity
  const RRF_K = 24;
  const combined = index.chunks.map((chunk, idx) => {
    let score = bm25[idx] > 0 ? 1 / (RRF_K + bm25Ranks[idx]) : 0;
    if (vecRanks) {
      score += 1.15 / (RRF_K + vecRanks[idx]);
    }

    // Structural affinity boosts
    if (analysis.targetProjects.includes(chunk.projectId)) {
      score += 0.085;
    }
    if (analysis.facet && analysis.facet !== 'fit' && analysis.facet !== 'eli5') {
      if (chunk.sectionType === analysis.facet) score += 0.055;
    }
    if (analysis.facet === 'fit' && (chunk.sectionType === 'metrics' || chunk.sectionType === 'tradeoffs' || chunk.sectionType === 'profile')) {
      score += 0.025;
    }
    if ((analysis.facet === 'tradeoffs' || analysis.facet === 'metrics') && chunk.id.startsWith('decision#')) {
      score += 0.048;
    }

    return {
      chunk,
      idx,
      score,
      bm25: bm25[idx],
      cosine: vecScores ? vecScores[idx] : null,
    };
  });

  combined.sort((a, b) => b.score - a.score);

  // Diversity-aware selection
  const selected = [];
  const usedIds = new Set();
  const perProjectCounts = Object.create(null);

  const pushCandidate = (item) => {
    if (!item || usedIds.has(item.chunk.id)) return false;
    usedIds.add(item.chunk.id);
    selected.push(item);
    perProjectCounts[item.chunk.projectId] = (perProjectCounts[item.chunk.projectId] || 0) + 1;
    return true;
  };

  if (analysis.targetProjects.length >= 2) {
    // Guarantee balanced coverage across every compared project (2-3 sections per project)
    const perTarget = Math.max(2, Math.floor(6 / analysis.targetProjects.length));
    for (const targetProj of analysis.targetProjects) {
      let picked = 0;
      for (const item of combined) {
        if (item.chunk.projectId === targetProj && picked < perTarget) {
          if (pushCandidate(item)) picked++;
        }
      }
    }
  } else if (analysis.targetProjects.length === 1) {
    const targetProj = analysis.targetProjects[0];
    // Take top 4-5 sections from the targeted project + include its formal decision log entry if present
    let picked = 0;
    for (const item of combined) {
      if (item.chunk.projectId === targetProj && picked < 4) {
        if (pushCandidate(item)) picked++;
      }
    }
    const decisionEntry = combined.find(
      (item) => item.chunk.projectId === targetProj && item.chunk.id.startsWith('decision#')
    );
    if (decisionEntry) pushCandidate(decisionEntry);
    for (const item of combined) {
      if (item.chunk.projectId === targetProj && selected.length < 5) {
        pushCandidate(item);
      }
    }
  } else if (analysis.facet === 'fit') {
    // Broad portfolio sampling for JD / Role Fit (max 1-2 per project across 6-7 items)
    for (const item of combined) {
      if (selected.length >= 7) break;
      const count = perProjectCounts[item.chunk.projectId] || 0;
      if (count < 1 || (item.chunk.projectId === 'portfolio' && count < 2)) {
        pushCandidate(item);
      }
    }
  }

  // Fill remaining slots up to target budget (~2,800-3,500 tokens max)
  const MAX_CHUNKS = analysis.facet === 'fit' ? 7 : 6;
  const MAX_CHARS = 12500;
  let totalChars = selected.reduce((acc, s) => acc + s.chunk.text.length, 0);

  for (const item of combined) {
    if (selected.length >= MAX_CHUNKS || totalChars >= MAX_CHARS) break;
    const count = perProjectCounts[item.chunk.projectId] || 0;
    if (analysis.targetProjects.length === 0 && count >= 2) continue;
    if (totalChars + item.chunk.text.length > MAX_CHARS && selected.length >= 3) continue;
    if (pushCandidate(item)) {
      totalChars += item.chunk.text.length;
    }
  }

  const retrievalMs = Math.max(1, Math.round((performance.now() - t0) * 10) / 10);
  const method = usedVectorSearch ? 'Hybrid (BM25 + Gemini Vector RRF)' : 'BM25 + Heading-Facet Routing';

  // Build deduplicated clickable citations (empty when query is out of scope)
  const citations = outOfScope
    ? []
    : selected.map((item) => ({
        id: item.chunk.id,
        project: item.chunk.projectTitle,
        section: item.chunk.sectionTitle,
        sectionType: item.chunk.sectionType,
        url: item.chunk.url || item.chunk.liveUrl || '',
        liveUrl: item.chunk.liveUrl || '',
        score: Number(item.score.toFixed(4)),
        cosine: item.cosine !== null ? Number(item.cosine.toFixed(3)) : null,
      }));

  const source =
    analysis.targetProjects.length > 1
      ? `Cross-Project Synthesis (${analysis.targetProjects.join(' + ')})`
      : selected[0]?.chunk?.projectTitle
        ? `${selected[0].chunk.projectTitle} · ${selected.length} sections`
        : 'Master Portfolio Vault';

  const contextBlocks = selected
    .map(
      (item, i) =>
        `### [SOURCE ${i + 1}] ${item.chunk.projectTitle} — ${item.chunk.sectionTitle} (${item.chunk.sectionType})\nURL: ${item.chunk.url || 'N/A'}${item.chunk.liveUrl ? ` | Live Demo: ${item.chunk.liveUrl}` : ''}\n${item.chunk.text}`
    )
    .join('\n\n---\n\n');

  return {
    activeSubagent: analysis.activeSubagent,
    source,
    analysis,
    outOfScope,
    chunks: selected.map((s) => s.chunk),
    citations,
    contextBlocks,
    retrievalTelemetry: {
      method,
      usedVectorSearch,
      chunksScanned: index.chunks.length,
      chunksSelected: selected.length,
      retrievalMs,
      maxBm25: Number(maxBm25.toFixed(2)),
      maxCosine: usedVectorSearch ? Number(maxCosine.toFixed(3)) : null,
    },
  };
}
