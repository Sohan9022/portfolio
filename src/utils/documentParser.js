const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024; // 5 MB for text/PDF/DOCX
const MAX_INLINE_BINARY_BYTES = 3 * 1024 * 1024; // 3 MB cap when sending base64 inline_data
const MAX_EXTRACTED_CHARS = 18000;
const MAX_PDF_PAGES = 20;

const TEXT_EXTENSIONS = new Set(['txt', 'md', 'markdown', 'csv', 'json', 'log']);
const IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

function getExtension(filename = '') {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(idx + 1).toLowerCase() : '';
}

function normalizeText(raw = '') {
  return String(raw)
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function countWords(text = '') {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function extractPdfText(arrayBuffer) {
  const [pdfjsLib, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);

  if (pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
  }

  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdf = await loadingTask.promise;
  const pageLimit = Math.min(pdf.numPages, MAX_PDF_PAGES);
  const pageTexts = [];

  for (let p = 1; p <= pageLimit; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const strings = content.items.map((item) => ('str' in item ? item.str : '')).filter(Boolean);
    pageTexts.push(strings.join(' '));
  }

  return {
    text: normalizeText(pageTexts.join('\n\n')),
    pageCount: pdf.numPages,
  };
}

async function extractDocxText(arrayBuffer) {
  const mammothModule = await import('mammoth/mammoth.browser.js');
  const mammoth = mammothModule.default || mammothModule;
  const result = await mammoth.extractRawText({ arrayBuffer });
  return normalizeText(result?.value || '');
}

/**
 * Parse an uploaded resume or job description file (.pdf, .docx, .txt, .md, or image)
 * into extracted text and optional base64 inline payload.
 */
export async function parseUploadedDocument(file) {
  if (!file) {
    throw new Error('No file was provided.');
  }

  const ext = getExtension(file.name);
  const mime = (file.type || '').toLowerCase();

  if (ext === 'doc' || mime === 'application/msword') {
    throw new Error('Legacy .doc files are not supported in-browser. Please save as .docx or .pdf, or paste the text.');
  }

  if (IMAGE_MIME_TYPES.has(mime) || ['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
    if (file.size > MAX_INLINE_BINARY_BYTES) {
      throw new Error('Image files must be 3 MB or smaller.');
    }
    const resolvedMime = IMAGE_MIME_TYPES.has(mime)
      ? mime
      : ext === 'png'
        ? 'image/png'
        : ext === 'webp'
          ? 'image/webp'
          : 'image/jpeg';
    const buffer = await file.arrayBuffer();
    return {
      name: file.name,
      sizeBytes: file.size,
      mimeType: resolvedMime,
      kind: 'image',
      extractedText: '',
      wordCount: 0,
      pageCount: null,
      base64Data: arrayBufferToBase64(buffer),
    };
  }

  if (file.size > MAX_DOCUMENT_BYTES) {
    throw new Error('Files must be 5 MB or smaller.');
  }

  if (ext === 'pdf' || mime === 'application/pdf') {
    const buffer = await file.arrayBuffer();
    // Copy buffer before pdfjs transfers/detaches it to the worker
    const fallbackCopy = file.size <= MAX_INLINE_BINARY_BYTES ? buffer.slice(0) : null;
    let text = '';
    let pageCount = null;

    try {
      const parsed = await extractPdfText(buffer);
      text = parsed.text;
      pageCount = parsed.pageCount;
    } catch {
      text = '';
    }

    const clippedText = text.slice(0, MAX_EXTRACTED_CHARS);
    let base64Data = null;

    // If PDF appears scanned/image-only (<40 chars extracted), include raw PDF for Gemini vision/OCR
    if (clippedText.length < 40) {
      if (!fallbackCopy) {
        throw new Error('This PDF has no selectable text and exceeds 3 MB. Please upload a smaller PDF or paste the text.');
      }
      base64Data = arrayBufferToBase64(fallbackCopy);
    }

    return {
      name: file.name,
      sizeBytes: file.size,
      mimeType: 'application/pdf',
      kind: 'pdf',
      extractedText: clippedText,
      wordCount: countWords(clippedText),
      pageCount,
      base64Data,
    };
  }

  if (
    ext === 'docx' ||
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const buffer = await file.arrayBuffer();
    const text = (await extractDocxText(buffer)).slice(0, MAX_EXTRACTED_CHARS);
    if (!text) {
      throw new Error('Could not find readable text inside this .docx file.');
    }
    return {
      name: file.name,
      sizeBytes: file.size,
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      kind: 'docx',
      extractedText: text,
      wordCount: countWords(text),
      pageCount: null,
      base64Data: null,
    };
  }

  if (TEXT_EXTENSIONS.has(ext) || mime.startsWith('text/')) {
    const raw = await file.text();
    const text = normalizeText(raw).slice(0, MAX_EXTRACTED_CHARS);
    if (!text) {
      throw new Error('The uploaded text file is empty.');
    }
    return {
      name: file.name,
      sizeBytes: file.size,
      mimeType: mime || 'text/plain',
      kind: 'text',
      extractedText: text,
      wordCount: countWords(text),
      pageCount: null,
      base64Data: null,
    };
  }

  throw new Error('Unsupported file format. Please upload a .pdf, .docx, .txt, .md, or image screenshot.');
}
