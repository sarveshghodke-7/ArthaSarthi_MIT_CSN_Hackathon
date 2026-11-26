const express = require('express');
const { listConsents } = require('../services/firebaseService');
const { recordConsent } = require('../controllers/consentController');

const router = express.Router();

// Record new consent
router.post('/record', recordConsent);

// List all consent ledger entries (for consents page)
router.get('/', async (req, res) => {
  try {
    const entries = await listConsents(30);
    res.status(200).json({ consents: entries });
  } catch (error) {
    console.error('[Consents] List error:', error);
    res.status(500).json({ error: 'Failed to fetch consents' });
  }
});

module.exports = router;
