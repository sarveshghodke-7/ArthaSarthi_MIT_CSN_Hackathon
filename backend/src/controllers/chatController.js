// POST /api/chat — Gemini-powered financial assistant with optional document context
const { VertexAI } = require('@google-cloud/vertexai');
const { getSession } = require('../services/firebaseService');

const PROJECT_ID = process.env.GCP_PROJECT_ID;
const LOCATION   = process.env.GCP_LOCATION || 'us-central1';
const MODEL      = process.env.GEMINI_MODEL  || 'gemini-2.5-flash';
const CREDS_PATH = process.env.GOOGLE_APPLICATION_CREDENTIALS;

function buildContextBlock(summary, bullets, risks, rawText, docType) {
  const bulletStr = (bullets || []).map((b, i) => `${i + 1}. ${b}`).join('\n');
  const riskStr = (risks || []).map(r => `- [${r.severity}] ${r.risk}: ${r.explanation}`).join('\n');

  return `

=== DOCUMENT CONTEXT (YOU MUST USE THIS TO ANSWER) ===

DOCUMENT TYPE: ${docType || 'Financial Document'}

AI-GENERATED SUMMARY:
${summary || 'Not available'}

KEY FINANCIAL FACTS (extracted by AI):
${bulletStr || 'None extracted'}

IDENTIFIED RISKS:
${riskStr || 'None identified'}

FULL DOCUMENT TEXT:
${(rawText || '').slice(0, 6000)}
=== END DOCUMENT CONTEXT ===

CRITICAL: The above context contains the FULL uploaded document. ALL user questions about this document MUST be answered using the data above. If the user asks about loan amounts, interest rates, parties, dates, or any financial detail — find it in KEY FINANCIAL FACTS or FULL DOCUMENT TEXT and quote it directly. NEVER say you don't have access to the document.
`;
}

async function chat(req, res) {
  const { question, session_id, inline_context } = req.body;
  if (!question || !question.trim()) {
    return res.status(400).json({ error: 'question is required' });
  }

  // Build document context — try inline_context FIRST (from frontend sessionStorage),
  // then fall back to Firebase
  let documentContext = '';

  // Primary: inline context sent directly from the frontend
  if (inline_context && inline_context.summary) {
    console.log(`[Chat] Using INLINE context — summary length: ${inline_context.summary.length}, bullets: ${(inline_context.bullets || []).length}, raw_text: ${(inline_context.raw_text || '').length} chars`);
    documentContext = buildContextBlock(
      inline_context.summary,
      inline_context.bullets,
      inline_context.risks,
      inline_context.raw_text,
      inline_context.doc_type
    );
  }
  // Fallback: load from Firebase
  else if (session_id) {
    try {
      const session = await getSession(session_id);
      if (session) {
        const ai = session.ai_output || {};
        console.log(`[Chat] Using FIREBASE context — session ${session_id}, ai_output keys: ${Object.keys(ai).join(', ')}, raw_text: ${(session.raw_text || '').length} chars`);
        documentContext = buildContextBlock(
          ai.summary,
          ai.bullets,
          ai.risks,
          session.raw_text,
          session.doc_type || ai.doc_type
        );
      } else {
        console.warn(`[Chat] Session ${session_id} not found in Firebase`);
      }
    } catch (e) {
      console.warn('[Chat] Firebase context load failed:', e.message);
    }
  }

  if (!documentContext) {
    console.log('[Chat] No document context — using general assistant mode');
  }

  const systemPrompt = documentContext
    ? `You are ArthaSathi, a trusted AI financial assistant. You MUST ALWAYS respond in English. You have full access to the user's uploaded financial document provided below. When the user asks ANY question about the document, you MUST find the answer in the provided context and cite specific numbers, dates, names, and terms. Never say you don't have access — the document is right here in your context. Keep answers clear and accessible.${documentContext}`
    : `You are ArthaSathi, a trusted AI financial assistant for Indian users. You MUST ALWAYS respond in English. You help people understand their financial documents, loans, insurance policies, and UPI mandates in plain language. Keep answers short, clear, and accessible. Format key points as bullet points when appropriate. Be honest if you don't know something.`;

  try {
    if (!PROJECT_ID) throw new Error('GCP_PROJECT_ID not set');

    const { GoogleAuth } = require('google-auth-library');
    const auth = new GoogleAuth({
      keyFile: CREDS_PATH,
      scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    });

    const vertexAI = new VertexAI({
      project: PROJECT_ID,
      location: LOCATION,
      googleAuthOptions: { authClient: await auth.getClient() },
    });

    const model = vertexAI.getGenerativeModel({
      model: MODEL,
      systemInstruction: { role: 'system', parts: [{ text: systemPrompt }] },
    });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: question }] }],
      generationConfig: { maxOutputTokens: 2048, temperature: 0.4 },
    });

    const text = result.response?.candidates?.[0]?.content?.parts?.[0]?.text
      || 'I was unable to generate a response. Please try again.';

    return res.json({ answer: text });
  } catch (err) {
    console.error('[Chat] Gemini error:', err.message);
    return res.status(500).json({ error: 'AI chat failed: ' + err.message });
  }
}

module.exports = { chat };
