const express = require('express');
const multer = require('multer');
const { uploadAndProcessDocument, simplifyText } = require('../controllers/documentController');
const { getSessionData, listSessionsHandler } = require('../controllers/sessionController');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
});

// File upload → OCR → AI Engine → Firebase
router.post('/upload', upload.single('file'), uploadAndProcessDocument);

// Text-only → AI Engine → Firebase
router.post('/simplify-text', simplifyText);

// Session data fetch
router.get('/sessions', listSessionsHandler);
router.get('/sessions/:sessionId', getSessionData);

module.exports = router;
