# ArthaSathi — Accessible Financial Authorization Platform

> **Understand. Then Sign.** — An intelligence-driven financial consent platform built to protect users in rural and semi-urban India from predatory lending and hidden clauses.

ArthaSathi empowers individuals to fully understand complex financial documents (loans, insurance, UPI mandates) before they sign. By leveraging cutting-edge Generative AI, it simplifies dense legal jargon, extracts critical risks, verifies comprehension through interactive quizzes, and offers localized voice assistance—ensuring every signature represents true, informed consent.

---

## ✨ Key Features

- **Instant Document Intelligence**: Upload PDFs or images. The platform extracts text using advanced OCR and immediately breaks down the core obligations and hidden risks into plain, accessible language.
- **Interactive Voice Chatbot**: A multi-lingual, voice-enabled financial assistant powered by Gemini 2.5 Flash. Users can ask specific questions about their document using their microphone, and the assistant will reply with culturally-aware, spoken responses (Text-to-Speech).
- **Comprehension Verification**: Before signing, users must pass an auto-generated, document-specific quiz to prove they actually understand the terms.
- **Secure Consent Generation**: A transparent 5-second signing window accompanied by **Biometric Voice Consent** and standard digital signatures. This produces a downloadable PDF Consent Report capturing the user's voice transcript, understanding score, and cryptographic ledger hash.
- **Dynamic Analytics Dashboard**: Interactive visualizations (doughnut charts, confidence trend lines) that give users and administrators a birds-eye view of all processed documents, AI confidence scores, and risk distributions.

---

## 🏗️ System Architecture

```text
┌──────────────────────────────────────────┐
│     FRONTEND (Next.js) — port 3000       │
│  • Voice-Enabled Contextual AI Chatbot   │
│  • Interactive Analytics Dashboard       │
│  • Document Upload & OCR Pre-processing  │
│  • Signature Canvas & PDF Generation     │
└────────────────┬────────────────────────-┘
                 │ Proxy / API calls
                 ▼
┌──────────────────────────────────────────┐
│       BACKEND (Express) — port 5000      │
│  • Dual-Source Context Management        │
│  • Tesseract.js & pdf-parse Integration  │
│  • Firebase Session & Ledger Storage     │
│  • Seamless Chat API Routing             │
└────────────────┬─────────────────────────┘
                 │ HTTP POST /process
                 ▼
┌──────────────────────────────────────────┐
│      AI ENGINE (FastAPI) — port 8001     │
│  • Gemini 2.5 Flash Processing           │
│  • Generates: Simple terms, risk scoring,│
│    quiz validation, & confidence metrics │
└──────────────────────────────────────────┘
                 │
                 ▼
        Google Cloud Vertex AI
```

---

## 📂 Repository Structure

```text
TeamInnoVision_T30/
├── frontend/              ← Next.js 14 App (Voice UI, Dashboards, PDF rendering)
├── backend/               ← Express 5 API (OCR processing, Firebase Admin, Chat Routing)
├── AI-engine/             ← FastAPI Service (Prompt engineering, Vertex AI interfacing)
├── README.md              ← Project overview and setup
├── AI_Usage.md            ← Detailed reasoning and AI implementation blueprint
└── Prompt.md              ← Project development logs
```

---

## 🚀 Setup & Running

### Prerequisites
- Node.js 18+
- Python 3.11+
- A Google Cloud project with Vertex AI API enabled
- A Firebase project with Firestore database enabled
- Service account JSON files for Vertex AI authentication

---

### 1. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:
```env
GOOGLE_APPLICATION_CREDENTIALS=your-app-credentials
GOOGLE_CLOUD_PROJECT=your-project-id
```
*(Note: Ensure your service account JSON file is placed in the frontend directory)*

```bash
npm run dev   # Starts the application on http://localhost:3000
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Place your `serviceAccountKey.json` inside the `backend/` directory for Firebase Admin access.

Create `backend/.env` (optional):
```env
PORT=5000
PYTHON_AI_URL=http://localhost:8001/process
```

```bash
npm start     # Starts the API server on http://localhost:5000
```

---

### 3. AI Engine Setup

```bash
cd AI-engine
pip install -r requirements.txt
```

Create `AI-engine/.env`:
```env
GCP_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=your-app-credentials
GEMINI_MODEL=gemini-2.5-flash
GCP_LOCATION=your-location
```

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8001
```

*(API documentation available at `http://localhost:8001/docs`)*

---

## 🔄 The Authentication Pipeline

1. **Upload & Extract:** User uploads a financial document. The backend cleans the text via Tesseract OCR or PDF-parse.
2. **AI Synthesis:** The AI Engine processes the raw text, returning structured plain-language terms, identifying risks, and crafting a unique quiz.
3. **Contextual Assistance:** As the user reviews the terms, a voice-activated AI chatbot remains available, using dual-source context injection to answer any specific questions directly related to that document.
4. **Validation:** The user completes a comprehension quiz generated from the extracted terms.
5. **Secure Execution:** The system triggers a 5-second signing window. Once completed, a cryptographic ledger entry is created in Firebase, and a comprehensive PDF Consent Report automatically opens for the user to save.

---

## 🛡️ Security & Privacy

- **Immutable Ledger:** All completed consents are permanently hashed and stored in Firestore, creating an immutable audit trail.
- **Stateless AI Processing:** Document text is processed in real-time. The AI models are not trained on user submissions. 
- **Enterprise Auth:** The entire infrastructure relies on Google Cloud Service Accounts rather than exposed API keys, ensuring secure, server-to-server communication.

---

## 👥 Team InnoVision — T30

Designed and engineered to build a safer, more transparent financial ecosystem. We believe that true financial inclusion is impossible without absolute clarity and understanding.
