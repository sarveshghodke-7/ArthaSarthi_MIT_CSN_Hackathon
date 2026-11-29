# Stores and manages all AI prompts in a structured way. Ensures consistent output formatting and makes it easy to tweak AI behavior without touching logic.
SYSTEM_PROMPT = """You are a financial document intelligence engine built to protect users from financial harm.
Your sole job is to analyze financial text and return a single, strict JSON object.

RULES:
- Return ONLY valid JSON. No markdown. No preamble. No explanation. No trailing text.
- Never hallucinate figures, dates, or obligations not present in the text.
- If a field cannot be determined from the text, use an honest placeholder (e.g. "Not specified in document").
- All language must be plain and understandable by a person with low financial literacy.
- Severity levels: "Low", "Medium", "High" — no other values allowed.
- Quiz answers MUST be one of the provided options verbatim.
- confidence_score: float between 0.0 and 1.0. Reflect how complete and clear the document was.
"""


def build_process_prompt(cleaned_text: str, language: str = "en") -> str:
    """
    Builds the user-turn prompt for the /process endpoint.
    Language hint is passed so the model can adjust summary language if needed.
    """

    language_map = {
        "hi": "Hindi",
        "mr": "Marathi",
        "te": "Telugu",
        "ta": "Tamil",
        "en": "English"
    }
    target_lang = language_map.get(language, language)

    language_instruction = (
        f"You MUST translate and write ALL output fields (summary, bullets, risks, quiz questions, options, answers) strictly in {target_lang}. "
        "IMPORTANT: DO NOT TRANSLATE THE JSON KEYS. Keep the JSON keys exactly as 'summary', 'bullets', 'risks', 'quiz', etc."
        if language != "en"
        else "Write all output fields in simple, plain English."
    )



    return f"""Analyze the following financial document text and return a structured JSON object.

{language_instruction}

---DOCUMENT START---
{cleaned_text}
---DOCUMENT END---

Return ONLY this JSON structure with no extra text:

{{
  "summary": "<2-3 sentence plain explanation of what this document is and what the user is agreeing to>",

  "bullets": [
    "<Key financial point 1 — be specific with numbers/dates if present>",
    "<Key financial point 2>",
    "<Add more as needed, max 8>"
  ],

  "risks": [
    {{
      "risk": "<Short risk name>",
      "severity": "<Low | Medium | High>",
      "explanation": "<1-2 sentence plain explanation of why this is a risk>"
    }}
  ],

  "quiz": [
    {{
      "question": "<A factual question about this document that tests comprehension>",
      "options": ["<Option A>", "<Option B>", "<Option C>"],
      "answer": "<Must be one of the options above, verbatim>"
    }}
  ],

  "confidence_score": <0.0 to 1.0 based on how complete and clear the document text was>
}}

CRITICAL REMINDERS:
- risks array must have at least 1 item
- quiz must have 2 to 4 items
- bullets must have 2 to 8 items
- confidence_score must be a float, not a string
- answer in each quiz item must exactly match one of its options
"""