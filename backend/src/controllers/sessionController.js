const { db } = require('../config/firebase');
const { getSession, listSessions } = require('../services/firebaseService');

// GET /api/sessions/:sessionId
async function getSessionData(req, res) {
  try {
    const { sessionId } = req.params;
    const session = await getSession(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.status(200).json(session);
  } catch (error) {
    console.error('[Session] Fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
}

// GET /api/sessions
async function listSessionsHandler(req, res) {
  try {
    const sessions = await listSessions(20);
    res.status(200).json({ sessions });
  } catch (error) {
    console.error('[Sessions] List error:', error);
    res.status(500).json({ error: 'Failed to list sessions' });
  }
}

// GET /api/quiz/:sessionId  — returns quiz from stored AI output
async function getQuizData(req, res) {
  try {
    const { sessionId } = req.params;
    const doc = await db.collection('sessions').doc(sessionId).get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const quiz = doc.data().ai_output?.quiz || [];
    res.status(200).json({ quiz });
  } catch (error) {
    console.error('[Quiz] Fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch quiz' });
  }
}

module.exports = { getSessionData, listSessionsHandler, getQuizData };
