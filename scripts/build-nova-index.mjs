#!/usr/bin/env node
/**
 * Build Nova 2.0 Hybrid Retrieval Index (api/data/nova-index.json)
 *
 * Usage:
 *   node scripts/build-nova-index.mjs [--sync-truststate] [--with-embeddings]
 *
 * Features:
 * - Optionally syncs full TrustState PRD from all_notion_blocks.json into api/data/knowledge.js
 * - Chunks all PRD_VAULT documents, Decision Logs, Product Principles, Teardowns, Research, and Profile
 *   by Markdown heading boundaries while preserving tables & fenced code blocks
 * - Precomputes BM25 lexical term frequencies & IDF weights
 * - Optionally precomputes L2-normalized 256-dim Gemini embeddings (gemini-embedding-001)
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { tokenizeForSearch } from '../api/data/tokenizer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const args = new Set(process.argv.slice(2));
const SYNC_TRUSTSTATE = args.has('--sync-truststate');
const FORCE_STALE_TRUSTSTATE = args.has('--force-stale-truststate');
const WITH_EMBEDDINGS = args.has('--with-embeddings');

const EMBED_MODEL = 'gemini-embedding-001';
const EMBED_DIMS = 256;

/**
 * Load .env keys without external dependencies.
 */
function loadEnvKeys() {
  const envPath = path.join(ROOT, '.env');
  const keys = [];
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (v && !process.env[k]) {
        process.env[k] = v;
      }
    }
  }
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_4,
    process.env.GEMINI_API_KEY_5,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_BACKUP,
    ...(process.env.GEMINI_API_KEYS ? process.env.GEMINI_API_KEYS.split(',') : []),
    process.env.GOOGLE_API_KEY,
  ];
  const seen = new Set();
  for (const c of candidates) {
    const t = typeof c === 'string' ? c.trim() : '';
    if (t && !t.includes('your_') && !seen.has(t)) {
      seen.add(t);
      keys.push(t);
    }
  }
  return keys;
}

/**
 * Render Notion rich-text segment array into clean Markdown.
 */
function renderNotionRichText(segments) {
  if (!Array.isArray(segments)) return '';
  return segments
    .map((seg) => {
      if (!Array.isArray(seg)) return '';
      let text = seg[0] || '';
      const annotations = seg[1] || [];
      if (text === '⁍') {
        const eq = annotations.find((a) => Array.isArray(a) && a[0] === 'e');
        if (eq && eq[1]) return `\`${eq[1]}\``;
      }
      for (const ann of annotations) {
        if (!Array.isArray(ann)) continue;
        if (ann[0] === 'c') text = `\`${text}\``;
        else if (ann[0] === 'b') text = `**${text}**`;
        else if (ann[0] === 'i') text = `*${text}*`;
        else if (ann[0] === 'a' && ann[1]) text = `[${text}](${ann[1]})`;
      }
      return text;
    })
    .join('');
}

/**
 * Convert all_notion_blocks.json into clean verbatim Markdown for TrustState.
 */
function extractTrustStateFromNotion() {
  const notionPath = path.join(ROOT, 'all_notion_blocks.json');
  if (!fs.existsSync(notionPath)) {
    throw new Error('all_notion_blocks.json not found');
  }
  const raw = fs.readFileSync(notionPath, 'utf8').replace(/^\uFEFF/, '');
  const blocks = JSON.parse(raw);
  const rootId = '3f253f22-e2b0-806b-8cfb-fa976db926d1';

  const getBlock = (id) => blocks[id]?.value?.value;

  function renderTable(tableBlock) {
    const colOrder = tableBlock.format?.table_block_column_order || [];
    const hasHeader = Boolean(tableBlock.format?.table_block_column_header);
    const rows = (tableBlock.content || [])
      .map((cid) => getBlock(cid))
      .filter((r) => r && r.type === 'table_row');
    if (rows.length === 0) return '';

    const lines = [];
    rows.forEach((row, rIdx) => {
      const keys = colOrder.length > 0 ? colOrder : Object.keys(row.properties || {});
      const cells = keys.map((k) =>
        renderNotionRichText(row.properties?.[k] || [])
          .replace(/\r?\n+/g, ' ')
          .replace(/\|/g, '\\|')
          .trim()
      );
      lines.push(`| ${cells.join(' | ')} |`);
      if (rIdx === 0 && hasHeader) {
        lines.push(`| ${cells.map(() => '---').join(' | ')} |`);
      }
    });
    return `\n${lines.join('\n')}\n\n`;
  }

  function walk(id, depth = 0) {
    const v = getBlock(id);
    if (!v || v.alive === false) return '';

    if (v.type === 'table') {
      return renderTable(v);
    }
    if (v.type === 'table_row') {
      return '';
    }

    const title = renderNotionRichText(v.properties?.title);
    let out = '';
    const indent = '  '.repeat(depth);

    switch (v.type) {
      case 'page':
        out += `# ${title.trim()}\n\n`;
        break;
      case 'header':
        out += `\n# ${title.trim()}\n\n`;
        break;
      case 'sub_header':
        out += `\n## ${title.trim()}\n\n`;
        break;
      case 'sub_sub_header':
        out += `\n### ${title.trim()}\n\n`;
        break;
      case 'text':
        if (title.trim()) out += `${title.trim()}\n\n`;
        break;
      case 'quote':
        if (title.trim()) out += `> ${title.trim().replace(/\n/g, '\n> ')}\n\n`;
        break;
      case 'equation':
        if (title.trim()) out += `$$\n${title.trim()}\n$$\n\n`;
        break;
      case 'bulleted_list':
        out += `${indent}- ${title.trim()}\n`;
        break;
      case 'numbered_list':
        out += `${indent}1. ${title.trim()}\n`;
        break;
      case 'code': {
        const lang = (v.properties?.language?.[0]?.[0] || '').toLowerCase();
        out += `\n\`\`\`${lang}\n${(v.properties?.title || []).map((s) => s[0] || '').join('')}\n\`\`\`\n\n`;
        break;
      }
      case 'divider':
        out += `\n---\n\n`;
        break;
      default:
        if (title.trim()) out += `${title.trim()}\n\n`;
    }

    if (Array.isArray(v.content)) {
      const nextDepth = v.type === 'bulleted_list' || v.type === 'numbered_list' ? depth + 1 : 0;
      for (const cid of v.content) {
        out += walk(cid, nextDepth);
      }
      if ((v.type === 'bulleted_list' || v.type === 'numbered_list') && depth === 0) {
        out += '\n';
      }
    }
    return out;
  }

  return walk(rootId)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Classify a section into semantic facets to boost intent-targeted retrieval.
 */
function classifySectionType(sectionTitle, body) {
  const hay = `${sectionTitle} ${body.slice(0, 600)}`.toLowerCase();
  if (/(schema|database|sql|rpc|stored procedure|table|ledger|3nf|innodb|acid|canonical|state taxonomy|state lifecycle|data model|supabase|postgres|mysql)/.test(hay)) {
    return 'schema';
  }
  if (/(north star|metric|guardrail|counter-metric|counter metric|kpi|roi|qini|uplift|sla|latency|benchmark|experiment|validation|eval|accuracy|false positive)/.test(hay)) {
    return 'metrics';
  }
  if (/(trade-off|tradeoff|non-goal|exclusion|won.?t|moscow|prioritization|scope|deliberate|sacrifice|decision log|rejected)/.test(hay)) {
    return 'tradeoffs';
  }
  if (/(threat|risk|mitigation|failure mode|recovery|circuit breaker|quarantine|prompt injection|security|privacy|trust failure)/.test(hay)) {
    return 'risk';
  }
  if (/(architecture|topology|control plane|pipeline|gateway|proxy|firewall|hashing|triage|t-learner|knapsack|mediapipe|blazepose|sequence|algorithm|flow)/.test(hay)) {
    return 'architecture';
  }
  if (/(research|discovery|persona|user journey|interview|hci|sandbox|patent|teardown|usability|adaptive ux|hold-to-translate|circle-to-understand)/.test(hay)) {
    return 'research';
  }
  if (/(roadmap|mvp|v1|v2|rollout|gtm|monetization|pricing|ecosystem|marketplace)/.test(hay)) {
    return 'roadmap';
  }
  if (/(candidate|education|credential|hackathon|principle|toolkit|resume|qualification)/.test(hay)) {
    return 'profile';
  }
  return 'overview';
}

/**
 * Split Markdown by ## / ### headings while keeping code blocks and tables intact.
 */
function splitMarkdownSections(markdown, fallbackTitle) {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const sections = [];
  let h1 = fallbackTitle;
  let h2 = '';
  let h3 = '';
  let buffer = [];
  let inCodeFence = false;

  const flush = () => {
    const body = buffer.join('\n').trim();
    buffer = [];
    if (!body) return;
    const titleParts = [h2, h3].filter(Boolean);
    const sectionTitle = titleParts.length > 0 ? titleParts.join(' › ') : h1 || fallbackTitle;
    sections.push({ sectionTitle, h2, body });
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inCodeFence = !inCodeFence;
      buffer.push(line);
      continue;
    }

    if (!inCodeFence) {
      const m1 = line.match(/^#\s+(.+)$/);
      const m2 = line.match(/^##\s+(.+)$/);
      const m3 = line.match(/^###\s+(.+)$/);

      if (m1) {
        flush();
        h1 = m1[1].replace(/\*+/g, '').trim();
        h2 = '';
        h3 = '';
        buffer.push(line);
        continue;
      }
      if (m2) {
        flush();
        h2 = m2[1].replace(/\*+/g, '').trim();
        h3 = '';
        buffer.push(line);
        continue;
      }
      if (m3) {
        flush();
        h3 = m3[1].replace(/\*+/g, '').trim();
        buffer.push(line);
        continue;
      }
    }

    buffer.push(line);
  }
  flush();

  // Merge tiny header-only fragments (< 200 chars) into the following sibling section
  const merged = [];
  for (let i = 0; i < sections.length; i++) {
    const cur = sections[i];
    if (cur.body.length < 200 && i + 1 < sections.length) {
      const next = sections[i + 1];
      next.body = `${cur.body}\n\n${next.body}`;
      if (!next.h2 && cur.h2) next.h2 = cur.h2;
      continue;
    }
    merged.push(cur);
  }

  // Sub-chunk sections > 2200 chars on paragraph boundaries (without splitting code/tables)
  const finalChunks = [];
  for (const sec of merged) {
    if (sec.body.length <= 2200) {
      finalChunks.push(sec);
      continue;
    }

    const paragraphs = sec.body.split(/\n\n+/);
    let current = [];
    let currentLen = 0;
    let partIdx = 1;
    let openFence = false;

    for (const para of paragraphs) {
      const fenceToggles = (para.match(/```/g) || []).length;
      const isTable = para.trim().startsWith('|');

      if (!openFence && !isTable && currentLen >= 450 && currentLen + para.length > 1800) {
        finalChunks.push({
          sectionTitle: `${sec.sectionTitle} (Part ${partIdx})`,
          body: current.join('\n\n').trim(),
        });
        partIdx += 1;
        current = [];
        currentLen = 0;
      }

      current.push(para);
      currentLen += para.length + 2;
      if (fenceToggles % 2 === 1) {
        openFence = !openFence;
      }
    }

    if (current.length > 0) {
      finalChunks.push({
        sectionTitle: partIdx > 1 ? `${sec.sectionTitle} (Part ${partIdx})` : sec.sectionTitle,
        body: current.join('\n\n').trim(),
      });
    }
  }

  return finalChunks;
}

/**
 * Call Gemini embedding API in batches with round-robin key rotation and 429 backoff.
 */
async function embedTextsBatch(texts, apiKeys) {
  if (!apiKeys || apiKeys.length === 0) {
    throw new Error('No GEMINI_API_KEY configured for --with-embeddings');
  }

  const BATCH_SIZE = 24;
  const allVectors = [];
  let keyCursor = 0;

  for (let start = 0; start < texts.length; start += BATCH_SIZE) {
    const slice = texts.slice(start, start + BATCH_SIZE);
    let successVectors = null;
    let lastErr = null;

    for (let attempt = 0; attempt < 4 && !successVectors; attempt++) {
      let sawRateLimit = false;
      let retryWaitMs = 45000;

      for (let k = 0; k < apiKeys.length; k++) {
        const apiKey = apiKeys[(keyCursor + k) % apiKeys.length];
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${EMBED_MODEL}:batchEmbedContents`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
              },
              body: JSON.stringify({
                requests: slice.map((text) => ({
                  model: `models/${EMBED_MODEL}`,
                  content: { parts: [{ text }] },
                  taskType: 'RETRIEVAL_DOCUMENT',
                  outputDimensionality: EMBED_DIMS,
                })),
              }),
            }
          );

          if (res.status === 429) {
            sawRateLimit = true;
            const errTxt = await res.text();
            lastErr = `HTTP 429: ${errTxt}`;
            const secMatch = errTxt.match(/retry in\s+([0-9.]+)s/i);
            if (secMatch) {
              retryWaitMs = Math.min(70000, Math.ceil(parseFloat(secMatch[1]) * 1000) + 2000);
            }
            continue;
          }

          if (!res.ok) {
            lastErr = `HTTP ${res.status}: ${await res.text()}`;
            continue;
          }

          const json = await res.json();
          const embeddings = json?.embeddings;
          if (!Array.isArray(embeddings) || embeddings.length !== slice.length) {
            lastErr = 'Unexpected batchEmbedContents response shape';
            continue;
          }
          successVectors = embeddings.map((e) => normalizeVector(e.values || []));
          keyCursor = (keyCursor + k + 1) % apiKeys.length;
          break;
        } catch (err) {
          lastErr = err.message;
        }
      }

      if (!successVectors && sawRateLimit && attempt < 3) {
        console.log(`  Rate-limited at chunk ${start + 1}; waiting ${(retryWaitMs / 1000).toFixed(0)}s for free-tier RPM reset...`);
        await new Promise((r) => setTimeout(r, retryWaitMs));
      }
    }

    if (!successVectors) {
      throw new Error(`Embedding batch failed at offset ${start}: ${lastErr}`);
    }
    allVectors.push(...successVectors);
    console.log(`  Embedded chunks ${start + 1}..${start + slice.length} / ${texts.length}`);
  }

  return allVectors;
}

function normalizeVector(values) {
  let normSq = 0;
  for (let i = 0; i < values.length; i++) normSq += values[i] * values[i];
  const norm = Math.sqrt(normSq) || 1;
  const out = new Float32Array(values.length);
  for (let i = 0; i < values.length; i++) out[i] = values[i] / norm;
  return out;
}

function encodeVectorsBase64(vectors, dims) {
  const combined = new Float32Array(vectors.length * dims);
  vectors.forEach((vec, i) => {
    combined.set(vec, i * dims);
  });
  return Buffer.from(combined.buffer).toString('base64');
}

async function main() {
  if (SYNC_TRUSTSTATE) {
    const knowledgePath = path.join(ROOT, 'api', 'data', 'knowledge.js');
    let k = fs.readFileSync(knowledgePath, 'utf8');

    const tsStart = k.indexOf('  "truststate": {');
    const tsEnd = k.indexOf('  "causalretention": {');
    if (tsStart === -1 || tsEnd === -1) throw new Error('TrustState markers not found in knowledge.js');

    const newline = k.includes('\r\n') ? '\r\n' : '\n';
    const existingTs = k.slice(tsStart, tsEnd);
    const hasCoverAndAudit = existingTs.includes('PROTOTYPE AUDIT & SCOPE BOUNDARIES') || existingTs.includes('TrustState-PRD');

    if (hasCoverAndAudit && !FORCE_STALE_TRUSTSTATE) {
      console.warn('Skipping stale all_notion_blocks.json overwrite for TrustState (already synced with Cover + Child PRD + Live Audit). Pass --force-stale-truststate to override.');
    } else {
      const md = extractTrustStateFromNotion();
      console.log(`Extracted TrustState Notion PRD: ${md.length} chars`);
      const tsObj = {
        title: 'TrustState',
        id: '3f253f22-e2b0-806b-8cfb-fa976db926d1',
        url: 'https://app.notion.com/p/TrustState-3f253f22e2b0806b8cfbfa976db926d1?source=copy_link',
        liveUrl: 'https://trust-state-qnkc9zvwy-sun-6b0b.vercel.app',
        markdown: md,
        char_count: md.length,
      };
      const tsReplacement = '  "truststate": ' + JSON.stringify(tsObj, null, 2).replace(/\n/g, `${newline}  `) + `,${newline}`;
      k = k.slice(0, tsStart) + tsReplacement + k.slice(tsEnd);
    }

    const fdMd = [
      '# FLASHDROP',
      '',
      '#### **High-Concurrency Flash Release & Inventory Engine (0% Overselling Guarantee)**',
      '**Category:** Platform Systems · E-Commerce Infrastructure',
      '**GitHub Engine & Notion Notes:** [GitHub Repo](https://github.com/Sohan9022/Flash-Drop) · [Notion Architecture Notes](https://app.notion.com/p/Flash-Drop-3f353f22e2b08003a2cec7bf2797aa07?source=copy_link)',
      '',
      '## 1. Executive Summary & Core Thesis',
      'In limited-quantity flash drops, the primary customer friction is **phantom checkout failure**—allowing a buyer to reach payment only to be rejected at final confirmation because inventory ran out mid-flight. Guaranteed temporary 5-minute cart holds paired with deterministic auto-reclaim preserve consumer trust without choking merchant sell-through.',
      '',
      '## 2. Problem Statement',
      'During flash sales, thousands of concurrent buyers race for scarce stock. Naive optimistic locking causes catastrophic checkout drop-offs, overselling anomalies, negative inventory balances, and post-payment order cancellations that permanently damage brand trust.',
      '',
      '## 3. Core Architectural Solution',
      '1. **Pessimistic Row-Level Lock Gate:** InnoDB `SELECT ... FOR UPDATE` serializes concurrent stock decrements on hot SKU rows, eliminating race conditions with a verified **0% overselling anomaly rate**.',
      '2. **3NF ACID Transaction Engine:** MySQL stored procedures (`sp_reserve_product`, `sp_checkout_order`) enforce atomic multi-table state transitions across inventory, reservations, and orders.',
      '3. **Defensive Triggers & Automated Reclamation:** Native MySQL Event Schedulers automatically reclaim expired 5-minute temporary cart holds back to available stock without cron drift.',
      '4. **Optimized Connection Pooling & Stress Suite:** Spring Boot 8.0 + HikariCP + programmatic `TransactionTemplate` boundaries stress-tested under concurrent multi-threaded Python load suites.',
      '',
      '## 4. Deliberate Trade-offs & Non-Goals',
      '- **Deliberate Decision:** Chose pessimistic database row locks (`SELECT ... FOR UPDATE`) over optimistic locking or eventual-consistency Redis counters for inventory reservation.',
      '- **Sacrifice:** Accepted bounded per-SKU write throughput overhead under extreme lock contention.',
      '- **Rationale:** In high-stakes flash commerce, 0% overselling and deterministic checkout guarantees outweigh raw optimistic RPS.',
    ].join('\n');

    const fdStart = k.indexOf('  "flashdrop": {');
    const fdEnd = k.indexOf('\n};', fdStart);
    if (fdStart === -1 || fdEnd === -1) throw new Error('FlashDrop markers not found in knowledge.js');

    const fdObj = {
      title: 'FlashDrop: High-Concurrency Flash Release & Inventory Engine',
      id: 'flashdrop-inventory-2026',
      url: 'https://app.notion.com/p/Flash-Drop-3f353f22e2b08003a2cec7bf2797aa07?source=copy_link',
      githubUrl: 'https://github.com/Sohan9022/Flash-Drop',
      summary: 'High-throughput flash release inventory platform eliminating overselling anomalies and cart race conditions through pessimistic ACID reservation locks and automated inventory reclamation.',
      thesis: 'In limited-quantity product drops, the primary customer friction is phantom checkout failure—allowing a user to enter payment only to be rejected at final confirmation. Guaranteed temporary cart holds paired with deterministic auto-reclaim preserve customer trust without choking merchant sell-through.',
      problem: 'During flash sales, thousands of concurrent buyers race for limited stock. Naive optimistic locking causes catastrophic checkout drop-offs, phantom inventory errors, and order cancellations that permanently damage brand reputation.',
      insight: 'Balance consumer checkout security with inventory velocity. A 5-minute temporary reservation with defensive database triggers guarantees zero overselling (0% anomaly rate) while automated event schedulers return abandoned stock immediately to the active buyer queue.',
      architecture: [
        'Pessimistic Row-Level Lock Gate: InnoDB SELECT ... FOR UPDATE eliminates race conditions and guarantees 0% overselling',
        '3NF ACID Transaction Engine: Stored procedures (sp_reserve_product, sp_checkout_order) enforce atomic multi-table state shifts',
        'Defensive Trigger & Event Scheduler: Native MySQL schedulers reclaim expired 5-minute temporary holds automatically',
        'Optimized HikariCP Connection Pool: Programmatic TransactionTemplate boundaries stress-tested via multi-threaded Python suites',
      ],
      tradeoffs: 'Deliberately chose pessimistic database row locks over eventual-consistency caching; accepted bounded throughput overhead to guarantee 100% zero-oversell financial integrity.',
      markdown: fdMd,
      char_count: fdMd.length,
    };
    const fdReplacement = '  "flashdrop": ' + JSON.stringify(fdObj, null, 2).replace(/\n/g, `${newline}  `);
    k = k.slice(0, fdStart) + fdReplacement + k.slice(fdEnd);

    fs.writeFileSync(knowledgePath, k, 'utf8');
    console.log(`Synced FlashDrop (${fdMd.length} chars)${hasCoverAndAudit && !FORCE_STALE_TRUSTSTATE ? ' (preserved live-audited TrustState)' : ' & TrustState'} into api/data/knowledge.js`);

    const tempPreview = path.join(ROOT, 'scripts', '.truststate_extracted.md');
    if (fs.existsSync(tempPreview)) fs.unlinkSync(tempPreview);
    if (!process.argv.includes('--build')) return;
  }

  const knowledgeMod = await import('../api/data/knowledge.js');
  const projectsMod = await import('../src/data/projectsData.js');

  const { PRD_VAULT, MASTER_PORTFOLIO_GROUNDING } = knowledgeMod;
  const { PROJECTS, HOW_I_THINK, DECISION_LOG, PRODUCT_TEARDOWNS, RESEARCH_SPOTLIGHT } = projectsMod;

  const projectUrlMap = {};
  for (const p of PROJECTS) {
    projectUrlMap[p.id.replace('-', '_')] = {
      liveUrl: p.liveUrl || '',
      notionUrl: p.notionUrl || '',
      githubUrl: p.githubUrl || '',
    };
  }

  const rawChunks = [];
  const pushChunk = ({ id, projectId, projectTitle, sectionTitle, sectionType, url, liveUrl, text }) => {
    const cleaned = String(text || '').trim();
    if (!cleaned || cleaned.length < 110 || /infographic\s*\n+\S+\.png$/i.test(cleaned)) return;
    rawChunks.push({
      id,
      projectId,
      projectTitle,
      sectionTitle,
      sectionType: sectionType || classifySectionType(sectionTitle, cleaned),
      url: url || '',
      liveUrl: liveUrl || '',
      text: cleaned,
      tokensApprox: Math.round(cleaned.length / 4),
    });
  };

  // 1. Chunk all 11 PRD_VAULT documents
  for (const [key, entry] of Object.entries(PRD_VAULT)) {
    const urls = projectUrlMap[key] || {};
    const primaryUrl = entry.notionUrl || entry.url || urls.notionUrl || '';
    const liveUrl = entry.liveUrl || urls.liveUrl || '';
    const markdown = entry.markdown || [
      `# ${entry.title}`,
      entry.summary ? `**Summary:** ${entry.summary}` : '',
      entry.thesis ? `## Core Thesis\n${entry.thesis}` : '',
      entry.problem ? `## Problem\n${entry.problem}` : '',
      entry.insight ? `## Core Insight\n${entry.insight}` : '',
      Array.isArray(entry.architecture) ? `## Architecture\n${entry.architecture.map((a) => `- ${a}`).join('\n')}` : '',
      entry.tradeoffs ? `## Deliberate Trade-offs\n${entry.tradeoffs}` : '',
    ].filter(Boolean).join('\n\n');

    const sections = splitMarkdownSections(markdown, entry.title);
    sections.forEach((sec, idx) => {
      const slug = sec.sectionTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
      pushChunk({
        id: `${key}#${idx + 1}-${slug || 'sec'}`,
        projectId: key,
        projectTitle: entry.title,
        sectionTitle: sec.sectionTitle,
        url: primaryUrl,
        liveUrl,
        text: sec.body,
      });
    });
  }

  // 2. Index Portfolio-wide Principles, Decision Log, Teardowns, Research Spotlight, and Candidate Profile
  if (Array.isArray(HOW_I_THINK)) {
    const principlesText = HOW_I_THINK.map(
      (p) => `### ${p.number}. ${p.title}\n**Principle:** ${p.principle}\n${p.detail}`
    ).join('\n\n');
    pushChunk({
      id: 'portfolio#principles',
      projectId: 'portfolio',
      projectTitle: 'Product Philosophy (How I Think)',
      sectionTitle: "Sohan's 5 Core Product Principles",
      sectionType: 'profile',
      url: '#thinking',
      text: principlesText,
    });
  }

  if (Array.isArray(DECISION_LOG)) {
    for (const d of DECISION_LOG) {
      const projKey = d.project.toLowerCase().replace(/\s+/g, '_').replace('project_', '');
      const normalizedProjId = projKey.includes('sentinel') ? 'sentinel'
        : projKey.includes('finmate') ? 'finmate'
        : projKey.includes('dynamic') ? 'dynamic_forms'
        : projKey.includes('space') ? 'spaces'
        : projKey.includes('shrh') ? 'shrh'
        : projKey.includes('truststate') ? 'truststate'
        : projKey.includes('causal') ? 'causalretention'
        : projKey.includes('flashdrop') ? 'flashdrop'
        : 'portfolio';

      pushChunk({
        id: `decision#${d.id}`,
        projectId: normalizedProjId,
        projectTitle: d.project,
        sectionTitle: `Architectural Decision: ${d.decision}`,
        sectionType: 'tradeoffs',
        url: '#decisions',
        text: `**Project:** ${d.project} (${d.tag})\n**Decision:** ${d.decision}\n**Context:** ${d.context}\n**Deliberate Trade-off:** ${d.tradeoff}\n**Rationale:** ${d.rationale}`,
      });
    }
  }

  if (Array.isArray(PRODUCT_TEARDOWNS)) {
    for (const td of PRODUCT_TEARDOWNS) {
      const projId = td.id.includes('asana') ? 'asana_analyst'
        : td.id.includes('adaptive') ? 'adaptive_ux'
        : 'teardown_elevenlabs';
      pushChunk({
        id: `teardown#${td.id}`,
        projectId: projId,
        projectTitle: td.product,
        sectionTitle: `System Teardown: ${td.title}`,
        sectionType: 'research',
        url: td.notionUrl || td.figmaUrl || '#teardowns',
        text: [
          `# ${td.title}`,
          `**Category:** ${td.category}`,
          `**Observation:** ${td.observation}`,
          `**What Works:** ${td.whatWorks}`,
          `**What I Would Change:** ${td.whatIWouldChange}`,
          td.sohansNotes ? `**Incentive:** ${td.sohansNotes.incentive}\n**Mental Model:** ${td.sohansNotes.mentalModel}\n**Experiment:** ${td.sohansNotes.experiment}` : '',
        ].filter(Boolean).join('\n\n'),
      });
    }
  }

  if (RESEARCH_SPOTLIGHT) {
    const interventions = (RESEARCH_SPOTLIGHT.whyWeSuggested || [])
      .map((w, idx) => `${idx + 1}. **${w.label} (${w.headline}):** Friction: ${w.friction} | Intervention: ${w.whySuggested}`)
      .join('\n');
    pushChunk({
      id: 'research#adaptive-ux-interventions',
      projectId: 'adaptive_ux',
      projectTitle: 'Adaptive UX HCI Research',
      sectionTitle: 'Empirical HCI Research Interventions & Patent',
      sectionType: 'research',
      url: RESEARCH_SPOTLIGHT.figmaUrl || '#research',
      text: `${RESEARCH_SPOTLIGHT.title}\n${RESEARCH_SPOTLIGHT.context}\n\n${interventions}`,
    });
  }

  if (MASTER_PORTFOLIO_GROUNDING) {
    const masterSections = splitMarkdownSections(MASTER_PORTFOLIO_GROUNDING, 'Candidate Profile & Portfolio Overview');
    masterSections.forEach((sec, idx) => {
      pushChunk({
        id: `portfolio#master-${idx + 1}`,
        projectId: 'portfolio',
        projectTitle: 'Candidate Profile & Portfolio Summary',
        sectionTitle: sec.sectionTitle,
        sectionType: 'profile',
        url: '#about',
        text: sec.body,
      });
    });
  }

  // 3. Build BM25 statistics
  const docFreq = Object.create(null);
  let totalDocLen = 0;

  const indexedChunks = rawChunks.map((chunk) => {
    const weightedText = `${chunk.projectTitle} ${chunk.projectTitle} ${chunk.sectionTitle} ${chunk.sectionTitle} ${chunk.text}`;
    const tokens = tokenizeForSearch(weightedText);
    const tf = Object.create(null);
    for (const tok of tokens) {
      tf[tok] = (tf[tok] || 0) + 1;
    }
    for (const uniqueTok of Object.keys(tf)) {
      docFreq[uniqueTok] = (docFreq[uniqueTok] || 0) + 1;
    }
    totalDocLen += tokens.length;
    return {
      ...chunk,
      dl: tokens.length,
      tf,
    };
  });

  const N = indexedChunks.length;
  const avgDl = N > 0 ? totalDocLen / N : 1;
  const idf = Object.create(null);
  for (const [term, df] of Object.entries(docFreq)) {
    idf[term] = Number(Math.log(1 + (N - df + 0.5) / (df + 0.5)).toFixed(4));
  }

  // 4. Optional Precomputed Gemini Embeddings
  let embeddingsMeta = {
    enabled: false,
    model: EMBED_MODEL,
    dims: 0,
    vectorsB64: null,
  };

  if (WITH_EMBEDDINGS) {
    const apiKeys = loadEnvKeys();
    const embedInputs = indexedChunks.map(
      (c) => `[${c.projectTitle} | ${c.sectionTitle} | ${c.sectionType}]\n${c.text.slice(0, 2200)}`
    );
    console.log(`Generating ${EMBED_DIMS}-dim embeddings via ${EMBED_MODEL} for ${embedInputs.length} chunks...`);
    const vectors = await embedTextsBatch(embedInputs, apiKeys);
    embeddingsMeta = {
      enabled: true,
      model: EMBED_MODEL,
      dims: EMBED_DIMS,
      vectorsB64: encodeVectorsBase64(vectors, EMBED_DIMS),
    };
  }

  const output = {
    version: 2,
    generatedAt: new Date().toISOString(),
    stats: {
      chunkCount: indexedChunks.length,
      projectCount: Object.keys(PRD_VAULT).length,
      vocabSize: Object.keys(idf).length,
      avgDl: Number(avgDl.toFixed(2)),
    },
    embeddings: embeddingsMeta,
    idf,
    chunks: indexedChunks,
  };

  const outPath = path.join(ROOT, 'api', 'data', 'nova-index.json');
  fs.writeFileSync(outPath, JSON.stringify(output), 'utf8');
  const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log(`Built ${outPath} (${sizeKb} KB): ${output.stats.chunkCount} chunks across ${output.stats.projectCount} projects, embeddings=${embeddingsMeta.enabled}`);
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
