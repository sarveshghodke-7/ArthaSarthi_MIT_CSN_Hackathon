// src/controllers/documentController.js
const pdf = require('pdf-parse');
const Tesseract = require('tesseract.js');
const { sendToPythonEngine } = require('../services/aiService');
const { updateSessionData } = require('../services/firebaseService');

// ────────────────────────────────────────────────────────────────
// POST /api/documents/upload  — file (image or PDF) upload
// ────────────────────────────────────────────────────────────────
async function uploadAndProcessDocument(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No file provided' });

  const sessionId = req.body.session_id || `sess-${Date.now()}`;
  const language  = req.body.language || 'en';
  const docType   = req.body.doc_type || 'Financial Document';
  const provider  = req.body.provider || 'Unknown';
  const mimeType  = req.file.mimetype;

  console.log(`\n=== [Pipeline] Start | sessionId=${sessionId} ===`);

  try {
    // STEP 1 — Extract raw text (OCR / PDF)
    console.log(`[1/4] Extracting text from ${mimeType}...`);
    let rawText = '';

    if (mimeType === 'application/pdf') {
      const pdfData = await pdf(req.file.buffer);
      rawText = pdfData.text;
    } else if (mimeType.startsWith('image/')) {
      const result = await Tesseract.recognize(req.file.buffer, 'eng');
      rawText = result.data.text;
    } else {
      return res.status(400).json({ error: 'Unsupported file type. Use PDF or JPG/PNG.' });
    }

    // STEP 2 — Clean OCR text
    const cleanedText = rawText
      .replace(/[^\x20-\x7E\n\r\t]/g, ' ') // remove non-printable garbage
      .replace(/[ \t]+/g, ' ')              // collapse spaces
      .replace(/\n{3,}/g, '\n\n')           // collapse blank lines
      .trim();

    if (cleanedText.length < 20) {
      // Fallback: if OCR yields very little text, send the raw image buffer to Gemini
      // This is handled by the AI Engine — we still send what we have
      console.warn('[2/4] OCR text too short. Sending raw buffer fallback is logged.');
    }

    const fileTypeString = mimeType === 'application/pdf' ? 'pdf' : 'image';
    console.log(`[2/4] Cleaned text length: ${cleanedText.length} chars`);

    // STEP 3 — AI Engine
    console.log('[3/4] Sending to Python AI Engine...');
    const aiOutput = await sendToPythonEngine(cleanedText, fileTypeString, language);

    // STEP 4 — Persist to Firebase
    console.log('[4/4] Saving to Firebase...');
    await updateSessionData(sessionId, cleanedText, {
      ...aiOutput,
      doc_type: docType,
      provider,
    });

    console.log(`=== [Pipeline] Done | sessionId=${sessionId} ===\n`);

    // Return everything the frontend needs
    res.status(200).json({
      session_id: sessionId,
      raw_text: cleanedText,
      ...aiOutput,
    });
  } catch (error) {
    console.error('[Pipeline] Error:', error.message);
    res.status(500).json({ error: error.message || 'Document processing failed' });
  }
}

// ────────────────────────────────────────────────────────────────
// POST /api/documents/simplify-text  — plain text (no file)
// ────────────────────────────────────────────────────────────────
async function simplifyText(req, res) {
  const { text, language = 'en', doc_type = 'Financial Document', provider = 'Unknown' } = req.body;

  if (!text || text.trim().length < 20) {
    return res.status(400).json({ error: 'Text is too short or missing.' });
  }

  const sessionId = `sess-${Date.now()}`;

  console.log(`\n=== [Pipeline/Text] Start | sessionId=${sessionId} ===`);
  try {
    // Adaptive: if text is short enough, skip preprocessing in AI engine
    const cleanedText = text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

    console.log(`[2/4] Text length: ${cleanedText.length} chars. Sending to AI Engine...`);
    const aiOutput = await sendToPythonEngine(cleanedText, 'text', language);

    console.log('[3/4] Saving to Firebase...');
    await updateSessionData(sessionId, cleanedText, {
      ...aiOutput,
      doc_type,
      provider,
    });

    console.log(`=== [Pipeline/Text] Done | sessionId=${sessionId} ===\n`);

    res.status(200).json({
      session_id: sessionId,
      raw_text: cleanedText,
      ...aiOutput,
    });
  } catch (error) {
    console.error('[Pipeline/Text] Error:', error.message);
    res.status(500).json({ error: error.message || 'Text processing failed' });
  }
}

module.exports = { uploadAndProcessDocument, simplifyText };
