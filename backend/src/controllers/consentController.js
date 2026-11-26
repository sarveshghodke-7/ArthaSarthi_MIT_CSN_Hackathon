const { logFinalConsent } = require('../services/firebaseService');

async function recordConsent(req, res) {
  try {
    const { session_id, agreed, ai_confidence_score, signature_data, signatory_name, voice_transcript } = req.body;

    if (!session_id || agreed === undefined) {
      return res.status(400).json({ error: 'Missing required fields: session_id, agreed' });
    }

    const { hash } = await logFinalConsent(
      session_id,
      agreed,
      Number(ai_confidence_score) || 0,
      signature_data || null,
      signatory_name || 'Unknown',
      voice_transcript || null
    );

    res.status(200).json({
      success: true,
      message: 'Consent securely logged.',
      ledger_hash: hash,
    });
  } catch (error) {
    console.error('[Consent] Record error:', error);
    res.status(500).json({ error: 'Failed to record consent' });
  }
}

module.exports = { recordConsent };
