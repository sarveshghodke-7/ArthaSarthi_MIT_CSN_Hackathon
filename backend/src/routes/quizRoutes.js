const express = require('express');
const { getQuizData } = require('../controllers/sessionController');

const router = express.Router();

// GET /api/quiz/:sessionId — fetch quiz from Firebase session
router.get('/:sessionId', getQuizData);

module.exports = router;
