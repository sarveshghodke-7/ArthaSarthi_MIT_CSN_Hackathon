const { db, admin } = require('../config/firebase');

// ── Save session after document processing ─────────────────────
async function updateSessionData(sessionId, rawText, aiOutputJson) {
  try {
    const sessionRef = db.collection('sessions').doc(sessionId);
    const safeOutput = JSON.parse(JSON.stringify(aiOutputJson || {}));

    await sessionRef.set({
      session_id: sessionId,
      status: 'completed',
      raw_text: rawText,
      ai_output: safeOutput,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  } catch (error) {
    console.error('[Firebase] Save session error:', error);
    throw error;
  }
}

// ── Get single session ─────────────────────────────────────────
async function getSession(sessionId) {
  const doc = await db.collection('sessions').doc(sessionId).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

// ── List all sessions (for dashboard) ─────────────────────────
async function listSessions(limit = 20) {
  const snap = await db.collection('sessions')
    .orderBy('updated_at', 'desc')
    .limit(limit)
    .get();

  return snap.docs.map(doc => ({
    id: doc.id,
    session_id: doc.data().session_id,
    status: doc.data().status,
    confidence_score: doc.data().ai_output?.confidence_score ?? null,
    doc_type: doc.data().doc_type ?? 'Financial Document',
    updated_at: doc.data().updated_at?.toDate?.()?.toISOString() ?? null,
  }));
}

// ── Log final consent to ledger ────────────────────────────────
async function logFinalConsent(sessionId, agreed, aiConfidenceScore, signatureData, signatoryName, voiceTranscript) {
  try {
    const ledgerRef = db.collection('consent_ledger').doc(sessionId);
    const hash = `${sessionId.slice(-6)}-${Date.now().toString(36)}`;

    await ledgerRef.set({
      session_id: sessionId,
      agreed: agreed,
      ai_confidence_score: aiConfidenceScore || 0,
      signature_present: !!signatureData,
      voice_present: !!voiceTranscript,
      voice_transcript: voiceTranscript || null,
      signatory_name: signatoryName || 'Unknown',
      ledger_hash: hash,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { hash };
  } catch (error) {
    console.error('[Firebase] Consent log error:', error);
    throw new Error('Failed to log consent');
  }
}

// ── List consent ledger entries ────────────────────────────────
async function listConsents(limit = 20) {
  const snap = await db.collection('consent_ledger')
    .orderBy('timestamp', 'desc')
    .limit(limit)
    .get();

  // Enrich with session data
  const entries = [];
  for (const doc of snap.docs) {
    const data = doc.data();
    let sessionData = {};
    try {
      const sess = await db.collection('sessions').doc(data.session_id).get();
      if (sess.exists) sessionData = sess.data();
    } catch (_) {}

    entries.push({
      id: doc.id,
      session_id: data.session_id,
      agreed: data.agreed,
      ai_confidence_score: data.ai_confidence_score,
      ledger_hash: data.ledger_hash,
      timestamp: data.timestamp?.toDate?.()?.toISOString() ?? null,
      doc_type: sessionData.doc_type ?? 'Financial Document',
      provider: sessionData.provider ?? 'Unknown',
    });
  }
  return entries;
}

module.exports = { updateSessionData, getSession, listSessions, logFinalConsent, listConsents };
