const express = require('express');
const cors = require('cors');
require('dotenv').config();

const documentRoutes = require('./routes/documentRoutes');
const consentRoutes  = require('./routes/consentRoutes');
const quizRoutes     = require('./routes/quizRoutes');
const chatRoutes     = require('./routes/chatRoutes');

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Increase JSON limit for large document texts
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ── Health check ──────────────────────────────────────────────
app.get('/ping', (req, res) => res.json({ status: 'Node Backend is live!' }));

// ── Routes ────────────────────────────────────────────────────
app.use('/api/documents', documentRoutes);
app.use('/api/consent',   consentRoutes);
app.use('/api/quiz',      quizRoutes);
app.use('/api/chat',      chatRoutes);

// ── 404 catch-all ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.url}` });
});

// ── Global error handler ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Global Error]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 ArthaSathi Backend running on http://localhost:${PORT}`));
