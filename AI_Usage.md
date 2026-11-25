# Artificial Intelligence Strategy: ArthaSathi

Our platform is driven by a carefully orchestrated AI pipeline designed to maximize comprehension, minimize risk, and ensure absolute safety for individuals analyzing complex financial contracts.

---

## 🧠 Core Intelligence

### Primary Engine
**Gemini 2.5 Flash** — Integrated via **Google Cloud Vertex AI**

We made a definitive architectural choice to utilize a single, high-performance model across the entire platform. By securing the connection through Vertex AI Service Accounts (rather than standard API keys), we ensure enterprise-grade reliability, secure data handling, and the ability to process dense legal texts without hitting standard rate limits.

---

## ⚙️ AI Application Layers

### 1. The Simplification Pipeline (`/process`)
The AI Engine receives raw, OCR-extracted text from PDFs or images. Because legal text is notoriously difficult to parse, the prompt is strictly engineered to synthesize the content into a consistent JSON structure:
- **Summary**: A concise, plain-English overview of the agreement.
- **Key Facts**: Direct, numerical obligations (e.g., tenure, interest rates, total amounts).
- **Risk Detection**: Categorized warnings (High, Medium, Low) exposing hidden fees or aggressive clauses.
- **Comprehension Quiz**: Auto-generated multiple-choice questions dynamically created from the document's specific data points to verify the user actually read and understood the terms.

### 2. The Context-Aware Assistant (ArthaSathi Chat)
To provide real-time, personalized support, we designed a voice-activated financial chatbot. 
- **Dual-Source Context Injection**: When the user opens the chat, the system seamlessly injects the exact document context (up to 6000 characters of raw text + risk factors) directly into the model's system prompt from either the user's active session memory or the Firebase backend.
- **Voice Intelligence**: Using the Web Speech API integrated with Text-to-Speech (TTS), users can speak their questions in English, Hindi, or regional languages. The assistant will analyze the specific document and speak the answer back, avoiding generic advice while citing the actual contract in front of them.

---

## 🛠️ Model Configuration & Prompt Constraints

```text
Model Identity: gemini-2.5-flash
Temperature: 0.2 (Optimized for factual extraction over creativity)
Max Tokens: 2048
Response Format: Strict JSON (for the analysis pipeline)
```

**Guardrails:**
The System Prompts inherently enforce structural safety:
- *Zero Hallucination*: The model is explicitly instructed to only cite numbers and dates present in the text. If data is missing (e.g., a blank loan amount), the model must state it honestly.
- *Format Compliance*: The analysis endpoint will automatically reject and retry any non-JSON responses.

---

## 🔄 Resilience & Fallback Systems

Recognizing that users may upload blurry images or incomplete texts, the AI pipeline is built to adapt:
- **Graceful Degradation**: If OCR yields very little text, the system attempts a direct file-buffer push (where applicable) and the AI adjusts its confidence score accordingly.
- **Robust Parsing**: If JSON syntax breaks, the backend automatically triggers an exponential backoff retry mechanism to ensure the user journey is never disrupted.
- **Session Continuity**: The system maintains the highest-fidelity version of the document context in session storage, ensuring the chatbot always has access to the user's active file, even after navigation.

---

## ⚖️ Ethical Alignment 

ArthaSathi relies on AI for *clarification*, not *recommendation*. The platform never advises a user whether to sign a document or not. It exists purely to translate legal jargon into understandable information, bridging the gap between predatory terms and informed consent.
