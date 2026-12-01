const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'but', 'by', 'can', 'could',
  'did', 'do', 'does', 'doing', 'done', 'for', 'from', 'had', 'has', 'have', 'having',
  'he', 'her', 'here', 'hers', 'him', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it',
  'its', 'itself', 'just', 'me', 'more', 'most', 'my', 'myself', 'no', 'nor', 'not', 'now',
  'of', 'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'out', 'over', 'own', 'same',
  'she', 'should', 'so', 'some', 'such', 'than', 'that', 'the', 'their', 'theirs', 'them',
  'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too', 'under',
  'until', 'up', 'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while',
  'who', 'whom', 'why', 'will', 'with', 'would', 'you', 'your', 'yours'
]);

/**
 * Tokenize text for BM25 (normalizing hyphens & camelCase while preserving exact technical tokens).
 */
export function tokenizeForSearch(text) {
  if (!text) return [];
  const expanded = String(text)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .toLowerCase();

  const matches = expanded.match(/[a-z0-9]+(?:[-_.][a-z0-9]+)*/g) || [];
  const tokens = [];
  for (const m of matches) {
    const clean = m.replace(/^[-_.]+|[-_.]+$/g, '');
    if (!clean || clean.length < 2) continue;
    if (!STOPWORDS.has(clean)) {
      tokens.push(clean);
    }
    if (clean.includes('-') || clean.includes('_') || clean.includes('.')) {
      for (const part of clean.split(/[-_.]+/)) {
        if (part.length >= 2 && !STOPWORDS.has(part)) {
          tokens.push(part);
        }
      }
    }
  }
  return tokens;
}
