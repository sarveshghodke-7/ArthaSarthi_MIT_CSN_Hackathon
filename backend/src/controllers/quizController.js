const { db } = require('../config/firebase');

async function getQuizData(req, res) {
  try {
    const { sessionId } = req.params;
    const doc = await db.collection('sessions').doc(sessionId).get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Session not found" });
    }

    const data = doc.data();

    const quizData = data.ai_output?.quiz_data || data.ai_output?.quiz || [];

    res.status(200).json({ quiz: quizData });
  } catch (error) {
    console.error("Quiz Fetch Error:", error);
    res.status(500).json({ error: "Failed to fetch quiz" });
  }
}

module.exports = { getQuizData };
