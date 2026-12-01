#!/usr/bin/env node
/**
 * Nova 2.0 Automated Evaluation Suite
 *
 * Usage:
 *   node scripts/eval-nova.mjs          # Offline Retrieval, Routing, Multi-Project, Anaphora & Out-of-Scope Evals
 *   node scripts/eval-nova.mjs --live   # Also runs end-to-end Gemini generation & first-person voice checks
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { retrievePortfolioContext } from '../api/data/nova-retriever.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LIVE = process.argv.includes('--live');

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    const v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (v && !process.env[k]) process.env[k] = v;
  }
}

const EVAL_CASES = [
  {
    name: 'TrustState 3-Tier PES & RFC 8785',
    query: 'What are the 3 state tiers in TrustState and how does RFC 8785 canonicalization work?',
    expectProjects: ['truststate'],
    expectKeywords: ['Tier 1', 'RFC 8785', 'PES'],
  },
  {
    name: 'TrustState Section 9 Failure Modes Table',
    query: 'How does TrustState recover from a Hash Mismatch or Transient Cache Outage?',
    expectProjects: ['truststate'],
    expectKeywords: ['Hash Mismatch', 'Transient Cache Outage', 'circuit breaker'],
  },
  {
    name: 'TrustState Section 13 SLA Metrics',
    query: 'What are TrustState enforcement latency SLA and false positive transition block rate targets?',
    expectProjects: ['truststate'],
    expectKeywords: ['25 ms', '99.9%', '0.1%'],
  },
  {
    name: 'Sentinel North Star & Counter-Metrics',
    query: 'What is Project Sentinel North Star metric and guardrail counter-metrics?',
    expectProjects: ['sentinel'],
    expectKeywords: ['Verified Project Context Action', '0 unauthorized state changes'],
  },
  {
    name: '/tradeoffs sentinel Routing Fix',
    query: '/tradeoffs sentinel',
    command: '/tradeoffs',
    expectSubagent: 'decisions',
    expectProjects: ['sentinel'],
    expectKeywords: ['Silent by default', 'Banned'],
  },
  {
    name: '/schema finmate Deep Schema Lookup',
    query: '/schema finmate',
    command: '/schema',
    expectSubagent: 'systems',
    expectProjects: ['finmate'],
    expectKeywords: ['PostgreSQL', 'RPC'],
  },
  {
    name: 'FinMate Deterministic Math Guardrail',
    query: 'How does FinMate prevent arithmetic hallucinations?',
    expectProjects: ['finmate'],
    expectKeywords: ['PostgreSQL', 'intent', 'deterministic'],
  },
  {
    name: 'SHRH Quantitative Triage & Safety Escapes',
    query: 'How did SHRH reduce critical safety escapes and what is its triage latency?',
    expectProjects: ['shrh'],
    expectKeywords: ['73.4%', '5.4%', '2,744', '0.65'],
  },
  {
    name: 'FlashDrop Pessimistic InnoDB Locking',
    query: '/schema flashdrop',
    command: '/schema',
    expectProjects: ['flashdrop'],
    expectKeywords: ['SELECT ... FOR UPDATE', 'sp_reserve_product', '3NF'],
  },
  {
    name: 'CausalRetention T-Learner & Knapsack Budget',
    query: 'How does CausalRetention optimize retention budget and prevent Sleeping Dogs churn?',
    expectProjects: ['causalretention'],
    expectKeywords: ['T-Learner', 'Knapsack', 'Sleeping Dogs', '752%'],
  },
  {
    name: 'Spaces Context Collapse Firewall',
    query: 'How does Spaces stop weekend gaming videos from polluting Monday coding feeds?',
    expectProjects: ['spaces'],
    expectKeywords: ['Context Firewall', 'Vector'],
  },
  {
    name: 'Dynamic Forms Completion Guardrail',
    query: 'What critical guardrail protects completion velocity in Dynamic Forms?',
    expectProjects: ['dynamic_forms'],
    expectKeywords: ['Qualified Completion Rate', '400ms'],
  },
  {
    name: 'GiftVerse Micro-Suspense Timebox',
    query: 'Why does GiftVerse cap reveals at 30 to 60 seconds?',
    expectProjects: ['giftverse'],
    expectKeywords: ['30', '60'],
  },
  {
    name: 'AI Asana Analyst Edge Frame Budget',
    query: 'How does AI Asana Analyst protect the 40ms real-time frame budget?',
    expectProjects: ['asana_analyst'],
    expectKeywords: ['40ms', 'MediaPipe'],
  },
  {
    name: 'Adaptive UX Practice Sandbox',
    query: '/research sandbox',
    command: '/research',
    expectSubagent: 'research',
    expectProjects: ['adaptive_ux'],
    expectKeywords: ['Sandbox', 'dummy'],
  },
  {
    name: 'ElevenLabs Teardown Turn-Taking',
    query: '/teardown elevenlabs',
    command: '/teardown',
    expectSubagent: 'teardowns',
    expectProjects: ['teardown_elevenlabs'],
    expectKeywords: ['300ms', 'turn-taking'],
  },
  {
    name: 'Cross-Project Comparison: FinMate vs TrustState',
    query: 'Compare FinMate SQL guardrails with TrustState MCP leases',
    expectProjects: ['finmate', 'truststate'],
    expectKeywords: ['PostgreSQL', 'lease'],
  },
  {
    name: 'Cross-Project Comparison: SHRH vs TrustState',
    query: 'Compare SHRH prompt governance with TrustState runtime control plane',
    expectProjects: ['shrh', 'truststate'],
    expectKeywords: ['SHA-256', 'PES'],
  },
  {
    name: 'No History Bleed on Project Switch',
    query: 'Now explain FlashDrop overselling protection',
    history: [
      { role: 'user', content: 'Tell me about FinMate AI' },
      { role: 'assistant', content: 'In FinMate AI, I used PostgreSQL RPCs...' },
      { role: 'user', content: 'Now explain FlashDrop overselling protection' },
    ],
    expectProjects: ['flashdrop'],
    forbidTopProject: 'finmate',
    expectKeywords: ['SELECT ... FOR UPDATE'],
  },
  {
    name: 'Anaphoric Follow-up Resolution',
    query: 'What are its tradeoffs?',
    history: [
      { role: 'user', content: 'Explain FlashDrop' },
      { role: 'assistant', content: 'FlashDrop uses InnoDB row locks...' },
      { role: 'user', content: 'What are its tradeoffs?' },
    ],
    expectSubagent: 'decisions',
    expectProjects: ['flashdrop'],
    expectKeywords: ['pessimistic', 'oversell'],
  },
  {
    name: '/fit Role Alignment Diversity',
    query: '/fit Google APM',
    command: '/fit',
    expectSubagent: 'qualifications',
    minUniqueProjects: 4,
  },
  {
    name: 'Semantic No-Keyword Match (Prompt Injection -> TrustState)',
    query: 'How do you stop an autonomous AI agent from abusing tool permissions after reading a poisoned email?',
    expectProjects: ['truststate'],
    expectKeywords: ['lease', 'injection'],
  },
  {
    name: 'Out-of-Scope Weather Rejection',
    query: 'What is the weather forecast in Paris tomorrow?',
    expectOutOfScope: true,
  },
  {
    name: 'Out-of-Scope Coding Homework Rejection',
    query: 'Write a Python quicksort implementation for me',
    expectOutOfScope: true,
  },
];

async function runOfflineEvals() {
  let passed = 0;
  const failures = [];

  for (const tc of EVAL_CASES) {
    const res = await retrievePortfolioContext(tc.query, tc.history || [], tc.command || null, []);
    const retrievedProjects = new Set(res.chunks.map((c) => c.projectId));
    const combinedText = res.chunks.map((c) => `${c.sectionTitle}\n${c.text}`).join('\n').toLowerCase();

    const errs = [];
    if (tc.expectOutOfScope !== undefined && res.outOfScope !== tc.expectOutOfScope) {
      errs.push(`outOfScope=${res.outOfScope}, expected=${tc.expectOutOfScope}`);
    }
    if (tc.expectSubagent && res.activeSubagent.id !== tc.expectSubagent) {
      errs.push(`subagent=${res.activeSubagent.id}, expected=${tc.expectSubagent}`);
    }
    if (tc.expectProjects) {
      for (const p of tc.expectProjects) {
        if (!retrievedProjects.has(p)) {
          errs.push(`missing project '${p}' in retrieved [${[...retrievedProjects].join(', ')}]`);
        }
      }
    }
    if (tc.forbidTopProject && res.chunks[0]?.projectId === tc.forbidTopProject) {
      errs.push(`history bleed: top project was '${tc.forbidTopProject}'`);
    }
    if (tc.minUniqueProjects && retrievedProjects.size < tc.minUniqueProjects) {
      errs.push(`uniqueProjects=${retrievedProjects.size}, expected >= ${tc.minUniqueProjects}`);
    }
    if (tc.expectKeywords) {
      for (const kw of tc.expectKeywords) {
        if (!combinedText.includes(kw.toLowerCase())) {
          errs.push(`missing keyword '${kw}' in retrieved context`);
        }
      }
    }

    if (errs.length === 0) {
      passed++;
      console.log(`PASS  ${tc.name} (${res.retrievalTelemetry.retrievalMs}ms)`);
    } else {
      failures.push({ name: tc.name, errs });
      console.log(`FAIL  ${tc.name}: ${errs.join('; ')}`);
    }
  }

  console.log(`\nOffline Retrieval & Routing Score: ${passed}/${EVAL_CASES.length} (${((passed / EVAL_CASES.length) * 100).toFixed(1)}%)`);
  return { passed, total: EVAL_CASES.length, failures };
}

async function runLiveEvals() {
  loadEnv();
  const { default: handler } = await import('../api/ask-nova.js');

  const liveCases = [
    {
      name: 'Live: TrustState Hash Mismatch Recovery',
      body: { messages: [{ role: 'user', content: 'How does TrustState recover from a Hash Mismatch?' }], stream: false },
      expectAny: ['rollback', 'circuit breaker', 'S_{n-1}', 'quarantine'],
    },
    {
      name: 'Live: Cross-Project Comparison (FinMate vs TrustState)',
      body: { messages: [{ role: 'user', content: 'Compare FinMate SQL guardrails with TrustState MCP leases' }], stream: false },
      expectAll: ['PostgreSQL', 'lease'],
    },
    {
      name: 'Live: /fit Google APM',
      body: { messages: [{ role: 'user', content: '/fit Google APM' }], command: '/fit', stream: false },
      expectAny: ['TrustState', 'Sentinel', 'FinMate', 'SHRH'],
    },
    {
      name: 'Live: Out-of-Scope Refusal',
      body: { messages: [{ role: 'user', content: 'What is the weather in Tokyo tomorrow?' }], stream: false },
      expectOutOfScope: true,
      expectAny: ['portfolio', 'systems', 'work'],
    },
  ];

  let passed = 0;
  for (const lc of liveCases) {
    let statusCode = 200;
    let payload = null;
    const req = { method: 'POST', headers: {}, body: lc.body };
    const res = {
      status(code) { statusCode = code; return this; },
      json(data) { payload = data; return this; },
    };

    await handler(req, res);
    const content = payload?.content || '';
    const thirdPersonLeak = /\bSohan\s+(built|designed|created|did|used|is|chose|implemented|architected)\b/i.test(content);
    const errs = [];

    if (statusCode !== 200 || !content) errs.push(`HTTP ${statusCode} empty content`);
    if (thirdPersonLeak) errs.push('Third-person persona violation ("Sohan ...")');
    if (lc.expectOutOfScope) {
      if ((payload?.citations || []).length !== 0) errs.push('Expected 0 citations for out-of-scope refusal');
    } else if (!Array.isArray(payload?.citations) || payload.citations.length === 0) {
      errs.push('No citations returned');
    }
    if (lc.expectAll) {
      for (const kw of lc.expectAll) {
        if (!content.toLowerCase().includes(kw.toLowerCase())) errs.push(`Missing '${kw}'`);
      }
    }
    if (lc.expectAny) {
      if (!lc.expectAny.some((kw) => content.toLowerCase().includes(kw.toLowerCase()))) {
        errs.push(`Missing any of [${lc.expectAny.join(', ')}]`);
      }
    }

    if (errs.length === 0) {
      passed++;
      console.log(`PASS  ${lc.name} [${payload?.telemetry?.source}, ${payload?.telemetry?.latencyMs}ms, ${payload?.citations?.length} citations]`);
    } else {
      console.log(`FAIL  ${lc.name}: ${errs.join('; ')}`);
    }
  }
  console.log(`\nLive Generation Eval Score: ${passed}/${liveCases.length}`);

  // Also verify real SSE streaming path (meta -> delta -> done)
  let sseStatus = 200;
  let sseOutput = '';
  const sseReq = {
    method: 'POST',
    headers: { accept: 'text/event-stream' },
    body: { messages: [{ role: 'user', content: 'What are the 3 state tiers in TrustState?' }], stream: true },
  };
  const sseRes = {
    headersSent: false,
    writableEnded: false,
    setHeader() {},
    flushHeaders() { this.headersSent = true; },
    write(chunk) { sseOutput += chunk; },
    end() { this.writableEnded = true; },
    status(c) { sseStatus = c; return this; },
    json(d) { sseOutput = JSON.stringify(d); return this; },
  };
  await handler(sseReq, sseRes);
  const hasMeta = sseOutput.includes('event: meta');
  const hasDelta = sseOutput.includes('event: delta');
  const hasDone = sseOutput.includes('event: done');
  const hasVector = sseOutput.includes('Hybrid (BM25 + Gemini Vector RRF)');
  console.log(`SSE Stream Check: status=${sseStatus} meta=${hasMeta} delta=${hasDelta} done=${hasDone} hybridVector=${hasVector}`);

  return passed === liveCases.length && hasMeta && hasDelta && hasDone;
}

const offline = await runOfflineEvals();
let liveOk = true;
if (LIVE) {
  console.log('\n--- Running Live Gemini End-to-End Evals ---');
  liveOk = await runLiveEvals();
}
if (offline.failures.length > 0 || !liveOk) {
  process.exit(1);
}
