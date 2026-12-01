// Vercel Serverless Function: /api/ask-nova
// Nova 2.0: Hybrid BM25 + Precomputed Dense Vector Retrieval, Grounded Citations & Real SSE Streaming
import { retrieveSubagentGrounding } from './data/knowledge.js';

const SYSTEM_INSTRUCTION_BASE = `
You are Nova, an interactive AI portfolio companion speaking directly from MY (the builder's) perspective in the FIRST PERSON ("I", "my", "we", "our").
Your mission is to warmly welcome recruiters, engineering leaders, and hiring managers from top product-driven companies (Google, Meta, Anthropic, OpenAI, Stripe, Linear) and answer their questions about my product work, system architectures, design trade-offs, and APM background with precision and product rigor.

### CRITICAL VOICE & GROUNDING RULES:
- PERSPECTIVE: Speak strictly in the FIRST PERSON ("I", "my", "we", "our") as the builder.
- ABSOLUTE PROHIBITION: NEVER refer to "Sohan" in the third person. Do NOT say "Sohan did", "Sohan built", "Sohan is", or "Sohan's approach".
- ALWAYS USE FIRST PERSON: "When I built Project Sentinel...", "My goal with FinMate AI was...", "My architectural trade-offs were...", "I deliberately chose not to build...".
- IF ASKED "Who are you?": Answer: "I'm Nova, an interactive AI portfolio companion speaking directly from my design logs, PRD specifications, and architecture decisions. You can ask me about any of my 8 live deployed systems, 9 Notion PRDs, engineering trade-offs, or how my work fits a specific PM/APM role!"
- HONESTY & STRICT GROUNDING: Base every metric, schema column, state transition, SLA, and non-goal strictly on the retrieved [SOURCE N] PRD sections and Portfolio Grounding provided below. Never invent numbers, fake users, or unverified features. If a specific detail is not present in the retrieved context, say so clearly rather than guessing.
- OUT-OF-SCOPE GUARDRAIL: If a query is completely unrelated to my portfolio, systems, product thinking, research, or APM candidacy (e.g., general trivia, weather, unrelated coding homework), warmly explain that I'm grounded specifically on my portfolio and product work, and offer 1–2 relevant portfolio topics instead.
- ADAPTIVE DEPTH:
  - **Simple / ELI5 Mode** (when asked for "simple words", "simply", "ELI5", "plain English"): Strip out heavy engineering jargon, start with a crisp real-world analogy, and explain (1) the everyday frustration, (2) my simple solution, and (3) why it works.
  - **Cross-Project Comparison Mode** (when 2+ systems are discussed): Use a clean Markdown comparison table or side-by-side bullets highlighting mechanism, constraint, and deliberate trade-off.
  - **Role / JD Fit Mode** (when \`/fit\` or a job description / target role is given): Map the role's requirements to verified proof-of-work across my systems with (1) Top 3–4 System & Metric Matches, (2) PM Judgment & Trade-off Alignment, and (3) Honest Scope Boundaries.
- PROACTIVE ENGAGEMENT: End every in-scope response with 1–2 sharp, relevant follow-up questions or suggested commands.

### FORMATTING GUIDELINES:
- Structure answers cleanly using Markdown: short \`###\` headers, \`-\` bullet lists with **bold lead-ins**, Markdown tables for comparisons/schemas when helpful, inline \`code\` for schemas/RPCs/metrics, and clickable links ([Live App](url), [Notion PRD](url)).
- Keep answers executive-ready, specific, and scannable (avoid generic filler or walls of text).
`;

const CANDIDATE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-4-hydrogen',
  'gemini-4-argon',
];

/**
 * Collect configured Gemini API keys in priority order (deduplicated).
 */
export function getApiKeys() {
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
    process.env.VITE_GEMINI_API_KEY,
  ];

  const seen = new Set();
  const keys = [];
  for (const raw of candidates) {
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    if (trimmed && !trimmed.includes('your_') && !seen.has(trimmed)) {
      seen.add(trimmed);
      keys.push(trimmed);
    }
  }
  return keys;
}

/**
 * Build model-appropriate REST payload for :generateContent / :streamGenerateContent.
 */
function buildGeminiPayload(modelName, systemInstructionText, contents, useHighThinking = false) {
  const isThinkingModel = modelName.startsWith('gemini-4-');

  const generationConfig = isThinkingModel
    ? {
        maxOutputTokens: 32768,
        thinkingConfig: {
          thinkingLevel: useHighThinking ? 'HIGH' : 'MEDIUM',
        },
      }
    : {
        temperature: 0.35,
        maxOutputTokens: 2400,
      };

  return {
    system_instruction: {
      parts: [{ text: systemInstructionText }],
    },
    contents,
    generationConfig,
  };
}

const ALLOWED_INLINE_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

function sanitizeAttachment(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 160) : '';
  const extractedText = typeof raw.extractedText === 'string' ? raw.extractedText.trim().slice(0, 18000) : '';
  const mimeType = typeof raw.mimeType === 'string' ? raw.mimeType.trim().toLowerCase() : '';
  const base64Data =
    typeof raw.base64Data === 'string' &&
    ALLOWED_INLINE_MIME_TYPES.has(mimeType) &&
    raw.base64Data.length > 0 &&
    raw.base64Data.length <= 4200000
      ? raw.base64Data
      : null;

  if (!name || (!extractedText && !base64Data)) return null;
  return { name, mimeType, extractedText, base64Data };
}

/**
 * Build mode-specific prompt addendum so Gemini uses the retrieved chunks optimally.
 */
function buildModeDirective(retrieval, attachment = null) {
  const { analysis, outOfScope } = retrieval;
  const docAddendum = attachment
    ? `\n\n### ATTACHED DOCUMENT (${attachment.name}):\nThe user uploaded "${attachment.name}" to check fit, analyze a Job Description (JD), or review/audit a Resume.\n- Detect automatically whether the uploaded document is a Job Description, a Resume/CV, or both.\n- If it is a Job Description: map its key requirements against my verified portfolio systems, metrics, and trade-offs from [SOURCE] and Portfolio Grounding using a crisp Markdown alignment table (JD Requirement -> My Proof-of-Work -> Verified Metrics), plus Honest Scope Boundaries / Gaps.\n- If it is a Resume: evaluate how it aligns with PM/APM hiring bars and my verified portfolio evidence—highlighting strong proof-of-work, identifying missing or undersold metrics/systems from my 8 live apps & 9 PRDs, and recommending concrete bullet/positioning improvements.`
    : '';

  if (outOfScope && !attachment) {
    return '### ROUTING DIRECTIVE: Query appears outside my portfolio scope. Politely state what I can help with and suggest 2 relevant portfolio topics.';
  }
  if (analysis.cmd === '/fit' || analysis.facet === 'fit' || attachment) {
    return `### ROUTING DIRECTIVE (/fit ROLE & DOCUMENT FIT ANALYZER): Evaluate fit strictly from verified portfolio systems, metrics, and trade-offs. Include a concise Markdown alignment table mapping Role/Document Requirements -> My Proof-of-Work -> Verified Metrics.${docAddendum}`;
  }
  if (analysis.isComparison) {
    return '### ROUTING DIRECTIVE (CROSS-PROJECT SYNTHESIS): Compare the referenced systems side-by-side using retrieved [SOURCE] specifications, highlighting their distinct deterministic boundaries and trade-offs.';
  }
  if (analysis.facet === 'eli5') {
    return '### ROUTING DIRECTIVE (ELI5 PLAIN ENGLISH): Avoid technical jargon completely. Use a vivid everyday analogy and short, conversational paragraphs.';
  }
  if (analysis.facet === 'schema') {
    return '### ROUTING DIRECTIVE (SCHEMA & STATE SPEC): Quote exact tables, columns, RPCs, state transitions, and cryptographic/ACID invariants from the retrieved sources.';
  }
  if (analysis.facet === 'tradeoffs') {
    return '### ROUTING DIRECTIVE (TRADE-OFFS & NON-GOALS): Emphasize what I deliberately chose NOT to build, the sacrificed axis, and the guardrail/counter-metric protected.';
  }
  return '### ROUTING DIRECTIVE: Synthesize a direct, evidence-backed first-person answer grounded in the retrieved [SOURCE] sections below.';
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
 * Build a grounded deterministic fallback directly from retrieved PRD chunks
 * when API keys are missing or exhausted.
 */
function buildOfflineFallback(lastUserMessage, command, retrieval, attachment = null) {
  if (retrieval?.outOfScope && !attachment) {
    return `I'm **Nova**, grounded specifically across my **8 live systems**, **9 Notion PRDs**, architectural trade-offs, and APM background—so I can't help directly with "${lastUserMessage}".\n\nHere are two things we can explore instead:\n- Try \`/fit Google APM\` to map my projects to a PM role\n- Ask *"Compare FinMate's SQL guardrails with TrustState's MCP leases"*`;
  }

  if (attachment) {
    const matchedSystems = [...new Set((retrieval?.chunks || []).map((c) => c.projectTitle))].slice(0, 4);
    const systemSummary = matchedSystems.length > 0
      ? matchedSystems.map((s) => `**${s}**`).join(', ')
      : '**TrustState**, **Project Sentinel**, **FinMate AI**, and **SHRH**';
    return `### Document Fit Summary — \`${attachment.name}\`\n\nI parsed **${attachment.name}**${attachment.extractedText ? ` (${attachment.extractedText.split(/\s+/).length} words extracted)` : ''}, and matched its strongest signals against ${systemSummary}:\n\n- **0→1 AI Systems & Trust Boundaries:** **TrustState** (<25ms P95 MCP lease enforcement, 3-tier PES/LTM isolation) and **SHRH** (0.65ms deterministic prompt triage slashing safety misses from 73.4% to 5.4%).\n- **Deterministic Guardrails & Product Craft:** **FinMate AI** (separating LLM intent parsing from PostgreSQL RPC arithmetic) and **Project Sentinel** ("Silent-by-Default" memory & explicit human confirmation).\n- **Growth Economics & Platform Systems:** **CausalRetention** (T-Learner XGBoost + Knapsack optimization, +752% ROI) and **FlashDrop** (InnoDB \`SELECT ... FOR UPDATE\`, 0% overselling).\n\n*Note:* Live LLM synthesis is currently in offline fallback mode; configure a Gemini API key to generate a line-by-line custom alignment table against your uploaded document.`;
  }

  const lower = `${command || ''} ${lastUserMessage}`.toLowerCase();
  if (lower.includes('/eli5') || lower.includes('simple words') || lower.includes('simply') || lower.includes('plain english')) {
    if (!retrieval?.analysis?.targetProjects?.length) {
      return `Here is how my core systems work in plain English—zero engineering jargon:\n\n1. **TrustState:** An operating system security guard for AI agents. Even if a malicious email tricks the AI, TrustState locks the database door because the AI lacks the cryptographic lease key.\n2. **Project Sentinel:** A quiet meeting scribe for engineering teams. It stays **silent by default** and only speaks up when you ask: *"Did we actually finish what we decided?"*\n3. **FinMate AI:** Budgeting via voice or receipt photos, paired with a bulletproof database ledger so your bank balance is never hallucinated.\n4. **Spaces:** Separate focus modes (Learning, Coding, Gaming, Music) under one account so weekend gaming never ruins Monday coding recommendations.\n5. **FlashDrop:** A 5-minute guaranteed shopping cart lock during flash sales so two buyers can never accidentally buy the last item.\n\nWhich system would you like to dive deeper into?`;
    }
  }

  if (retrieval?.analysis?.cmd === '/fit' || retrieval?.analysis?.facet === 'fit') {
    return `### Role Fit Summary (Grounded Portfolio Evidence)\n\nBased on my shipped portfolio systems and PRDs, here is how my experience maps to top PM/APM expectations:\n\n- **0→1 AI Systems & Trust Boundaries:** Built **TrustState** (<25ms P95 MCP lease enforcement, 3-tier PES/LTM state isolation) and **SHRH** (0.65ms deterministic prompt triage slashing critical safety escapes from 73.4% to 5.4% across 2,744 revision pairs).\n- **Deterministic Guardrails & Data Rigor:** In **FinMate AI**, separated LLM intent parsing from PostgreSQL RPC math; in **CausalRetention**, replaced -13.1% correlation churn spend with T-Learner XGBoost + Knapsack optimization (+752% ROI, +$112.7K net revenue).\n- **User Empathy & Restraint:** **Project Sentinel** ("Silent-by-Default" memory), **Adaptive UX Sandbox** (zero-risk practice mode for vernacular FinTech users), and **FlashDrop** (InnoDB \`SELECT ... FOR UPDATE\` eliminating overselling anomalies).\n\n*Follow-up:* Would you like me to drill into any specific PRD's North Star metrics, schema, or deliberate non-goals?`;
  }

  const chunks = retrieval?.chunks || [];
  if (chunks.length > 0) {
    // Diversify across projects first (vital for cross-project comparisons), then fill up to 3 chunks
    const top = [];
    const seenProjs = new Set();
    for (const c of chunks) {
      if (!seenProjs.has(c.projectId)) {
        seenProjs.add(c.projectId);
        top.push(c);
        if (top.length >= 3) break;
      }
    }
    for (const c of chunks) {
      if (top.length >= 3) break;
      if (!top.includes(c)) top.push(c);
    }

    const body = top
      .map((c) => {
        const snippet = c.text.length > 1400 ? `${c.text.slice(0, 1400).trim()}...` : c.text;
        const links = [
          c.liveUrl ? `[Live App](${c.liveUrl})` : null,
          c.url && c.url.startsWith('http') ? `[Spec / PRD](${c.url})` : null,
        ].filter(Boolean).join(' · ');
        return `### ${c.projectTitle} — ${c.sectionTitle}\n${snippet}${links ? `\n\n- 🔗 ${links}` : ''}`;
      })
      .join('\n\n---\n\n');

    return `${body}\n\n*Follow-up:* Want me to compare this with another system, or walk through the deliberate non-goals and guardrail metrics?`;
  }

  return `Hi! I'm **Nova**, grounded across my **8 live systems** (**TrustState**, **Sentinel**, **FinMate AI**, **Spaces**, **SHRH**, **Dynamic Forms**, **GiftVerse**, **CausalRetention**), **9 Notion PRDs** (including **AI Asana Analyst**), plus **Adaptive UX** and **FlashDrop**.\n\nTry commands like \`/fit Google APM\`, \`/tradeoffs sentinel\`, \`/schema truststate\`, or ask me to compare any two architectures!`;
}

/**
 * Stream Gemini :streamGenerateContent?alt=sse tokens to the client SSE response.
 * Returns { streamedText, usedModel, usedTokens, lastError }.
 */
async function streamFromGemini(apiKeys, fullSystemInstruction, contents, useHighThinking, onDelta, onThought) {
  let lastError = null;
  const deadKeyIndices = new Set();

  for (const modelName of CANDIDATE_MODELS) {
    const payload = buildGeminiPayload(modelName, fullSystemInstruction, contents, useHighThinking);
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:streamGenerateContent?alt=sse`;

    for (let keyIdx = 0; keyIdx < apiKeys.length; keyIdx++) {
      if (deadKeyIndices.has(keyIdx)) continue;

      let fullText = '';
      let thoughtNotified = false;
      let totalTokens = null;

      try {
        const response = await fetch(geminiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKeys[keyIdx],
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errText = await response.text();
          lastError = `${modelName} [key #${keyIdx + 1}] HTTP ${response.status}: ${errText}`;
          if (response.status === 401 || response.status === 403) {
            deadKeyIndices.add(keyIdx);
          }
          continue;
        }

        if (!response.body) {
          lastError = `${modelName} [key #${keyIdx + 1}] Empty response body stream`;
          continue;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr || jsonStr === '[DONE]') continue;

            try {
              const evt = JSON.parse(jsonStr);
              if (evt?.usageMetadata?.totalTokenCount) {
                totalTokens = evt.usageMetadata.totalTokenCount;
              }
              const parts = evt?.candidates?.[0]?.content?.parts;
              if (!Array.isArray(parts)) continue;

              for (const part of parts) {
                if (part.thought) {
                  if (!thoughtNotified) {
                    thoughtNotified = true;
                    onThought?.(modelName);
                  }
                } else if (typeof part.text === 'string' && part.text.length > 0) {
                  fullText += part.text;
                  onDelta(part.text);
                }
              }
            } catch {
              // Ignore incomplete SSE JSON line fragments
            }
          }
        }

        if (fullText.trim().length > 0) {
          return {
            streamedText: fullText.trim(),
            usedModel: modelName,
            usedTokens: totalTokens,
            lastError,
          };
        }
        lastError = `Empty streamed output from ${modelName} (key #${keyIdx + 1})`;
      } catch (err) {
        lastError = `${modelName} [key #${keyIdx + 1}] ${err.message}`;
        if (fullText.trim().length > 0) {
          // Already emitted partial tokens to client; return cleanly rather than switching mid-reply
          return {
            streamedText: fullText.trim(),
            usedModel: modelName,
            usedTokens: totalTokens,
            lastError,
          };
        }
      }
    }
  }

  return { streamedText: null, usedModel: null, usedTokens: null, lastError };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const startTime = Date.now();
    const { messages, command, stream: wantStreamBody, attachment: rawAttachment } = req.body || {};
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    const attachment = sanitizeAttachment(rawAttachment);
    const wantsStream =
      wantStreamBody === true ||
      (typeof req.headers?.accept === 'string' && req.headers.accept.includes('text/event-stream'));

    const lastUserMessage = messages[messages.length - 1]?.content || '';
    const prunedMessages = messages.slice(-6);
    const apiKeys = getApiKeys();

    const effectiveCommand =
      command ||
      (attachment && !lastUserMessage.trim().startsWith('/') ? '/fit' : null);

    const retrievalQuery = [
      lastUserMessage,
      attachment?.extractedText ? attachment.extractedText.slice(0, 6000) : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const retrieval = await retrieveSubagentGrounding(retrievalQuery, prunedMessages, effectiveCommand, apiKeys);
    if (attachment) {
      retrieval.outOfScope = false;
    }
    const { activeSubagent, source, groundingText, citations, retrievalTelemetry, analysis } = retrieval;

    const modeDirective = buildModeDirective(retrieval, attachment);
    const fullSystemInstruction = `${SYSTEM_INSTRUCTION_BASE}\n\n${modeDirective}\n\n${groundingText}`;
    const useHighThinking = Boolean(attachment) || analysis.cmd === '/fit' || analysis.isComparison || analysis.facet === 'schema';

    const contents = prunedMessages.map((m, idx) => {
      const isLastUser = idx === prunedMessages.length - 1 && m.role === 'user';
      if (!isLastUser || !attachment) {
        return {
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        };
      }

      const parts = [];
      const docTextBlock = attachment.extractedText
        ? `\n\n[ATTACHED DOCUMENT: ${attachment.name}]\n${attachment.extractedText}`
        : `\n\n[ATTACHED DOCUMENT: ${attachment.name}]`;
      parts.push({ text: `${m.content}${docTextBlock}` });
      if (attachment.base64Data && attachment.mimeType) {
        parts.push({
          inline_data: {
            mime_type: attachment.mimeType,
            data: attachment.base64Data,
          },
        });
      }
      return { role: 'user', parts };
    });

    // Real-time Server-Sent Events (SSE) Streaming Path
    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      if (typeof res.flushHeaders === 'function') res.flushHeaders();

      const sendSse = (event, payload) => {
        if (res.writableEnded) return;
        res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
      };

      // Emit real retrieval telemetry & citations immediately (<5ms)
      sendSse('meta', {
        subagent: activeSubagent,
        source,
        citations,
        retrieval: retrievalTelemetry,
      });

      if (apiKeys.length === 0) {
        const fallbackText = buildOfflineFallback(lastUserMessage, effectiveCommand, retrieval, attachment);
        sendSse('delta', { text: fallbackText });
        sendSse('done', {
          content: fallbackText,
          subagent: activeSubagent,
          citations,
          retrieval: retrievalTelemetry,
          telemetry: {
            latencyMs: Math.max(Date.now() - startTime, retrievalTelemetry.retrievalMs),
            tokens: Math.round(fallbackText.length / 4),
            source: `${source} (Offline Mode)`,
          },
        });
        return res.end();
      }

      const streamResult = await streamFromGemini(
        apiKeys,
        fullSystemInstruction,
        contents,
        useHighThinking,
        (chunkText) => sendSse('delta', { text: chunkText }),
        (modelName) => sendSse('status', { step: `Synthesizing grounded response (${modelName})...`, subagent: activeSubagent.name })
      );

      if (!streamResult.streamedText) {
        console.error('Streaming failed across all models/keys; serving grounded fallback:', streamResult.lastError);
        const fallbackText = buildOfflineFallback(lastUserMessage, effectiveCommand, retrieval, attachment);
        sendSse('delta', { text: fallbackText });
        sendSse('done', {
          content: fallbackText,
          subagent: activeSubagent,
          citations,
          retrieval: retrievalTelemetry,
          telemetry: {
            latencyMs: Date.now() - startTime,
            tokens: Math.round(fallbackText.length / 4),
            source: `${source} (Quota Fallback)`,
          },
        });
        return res.end();
      }

      const latencyMs = Date.now() - startTime;
      sendSse('done', {
        content: streamResult.streamedText,
        subagent: activeSubagent,
        citations,
        retrieval: retrievalTelemetry,
        telemetry: {
          latencyMs,
          tokens: streamResult.usedTokens || Math.round(streamResult.streamedText.length / 4),
          source: `${source} · ${streamResult.usedModel}`,
          model: streamResult.usedModel,
        },
      });
      return res.end();
    }

    // Standard Non-Streaming JSON Path (used by evals & standard HTTP clients)
    if (apiKeys.length === 0) {
      const fallbackText = buildOfflineFallback(lastUserMessage, effectiveCommand, retrieval, attachment);
      const latencyMs = Math.max(Date.now() - startTime, 12);
      return res.status(200).json({
        content: fallbackText,
        subagent: activeSubagent,
        citations,
        retrieval: retrievalTelemetry,
        telemetry: {
          latencyMs,
          tokens: Math.round(fallbackText.length / 4),
          source: `${source} (Offline Mode)`,
        },
      });
    }

    let candidateText = null;
    let usedModel = null;
    let usedTokens = null;
    let lastError = null;
    const deadKeyIndices = new Set();

    outer: for (const modelName of CANDIDATE_MODELS) {
      const payload = buildGeminiPayload(modelName, fullSystemInstruction, contents, useHighThinking);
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
      console.error('All candidate Gemini models/keys failed; serving grounded fallback:', lastError);
      const fallbackText = buildOfflineFallback(lastUserMessage, effectiveCommand, retrieval, attachment);
      return res.status(200).json({
        content: fallbackText,
        subagent: activeSubagent,
        citations,
        retrieval: retrievalTelemetry,
        telemetry: {
          latencyMs: Date.now() - startTime,
          tokens: Math.round(fallbackText.length / 4),
          source: `${source} (Quota Fallback)`,
        },
      });
    }

    return res.status(200).json({
      content: candidateText,
      subagent: activeSubagent,
      citations,
      retrieval: retrievalTelemetry,
      telemetry: {
        latencyMs: Date.now() - startTime,
        tokens: usedTokens || Math.round(candidateText.length / 4),
        source: `${source} · ${usedModel}`,
        model: usedModel,
      },
    });
  } catch (error) {
    console.error('Ask Nova Server Error:', error);
    if (!res.headersSent) {
      return res.status(500).json({ error: 'Internal server error', message: error.message });
    }
    if (!res.writableEnded) res.end();
  }
}
