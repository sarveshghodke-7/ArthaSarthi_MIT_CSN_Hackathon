const axios = require('axios');

const AI_ENGINE_URL = process.env.PYTHON_AI_URL || 'http://localhost:8001/process';
const MAX_RETRIES = 2;
const TIMEOUT_MS = 60000; // 60s — AI inference can be slow

async function sendToPythonEngine(cleanedText, fileType, language = 'en') {
  const payload = {
    cleaned_text: cleanedText,
    metadata: {
      file_type: fileType,
      language: language,
    },
  };

  let lastError;
  for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
    try {
      console.log(`[AI Engine] Attempt ${attempt}/${MAX_RETRIES + 1} → ${AI_ENGINE_URL}`);
      const response = await axios.post(AI_ENGINE_URL, payload, {
        headers: {
          'accept': 'application/json',
          'Content-Type': 'application/json',
        },
        timeout: TIMEOUT_MS,
      });
      console.log(`[AI Engine] Success on attempt ${attempt}`);
      return response.data;
    } catch (error) {
      lastError = error;
      console.error(`[AI Engine] Attempt ${attempt} failed: ${error.message}`);
      if (attempt <= MAX_RETRIES) {
        await new Promise(r => setTimeout(r, 1000 * attempt)); // exponential backoff
      }
    }
  }

  console.error('[AI Engine] All attempts failed.');
  throw new Error(`AI Engine unreachable after ${MAX_RETRIES + 1} attempts: ${lastError?.message}`);
}

module.exports = { sendToPythonEngine };
