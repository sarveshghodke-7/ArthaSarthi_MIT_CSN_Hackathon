# Core intelligence layer: calls Gemini 2.5 Flash via Vertex AI service account.
import os
import logging
from dotenv import load_dotenv

from app.services.prompt_builder import SYSTEM_PROMPT, build_process_prompt
from app.services.formatter import format_output
from app.utils.validators import validate_llm_json
from app.utils.fallback_handler import get_fallback_response
from app.models.schemas import ProcessResponse

load_dotenv()
logger = logging.getLogger(__name__)

MAX_RETRIES = 2  # Total attempts = 1 + MAX_RETRIES


def _call_gemini(user_prompt: str) -> str:
    """
    Call Gemini 2.5 Flash via Vertex AI using service account credentials.
    This is the ONLY LLM call in the entire pipeline — no OpenAI, no other models.
    """
    import vertexai
    from vertexai.generative_models import GenerativeModel, GenerationConfig
    from google.oauth2 import service_account

    project_id = os.getenv("GCP_PROJECT_ID")
    location   = os.getenv("GCP_LOCATION", "us-central1")
    model_name = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    creds_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")

    if not creds_path or not os.path.exists(creds_path):
        raise RuntimeError(
            f"GOOGLE_APPLICATION_CREDENTIALS not set or file not found: {creds_path}"
        )
    if not project_id:
        raise RuntimeError("GCP_PROJECT_ID environment variable is not set.")

    credentials = service_account.Credentials.from_service_account_file(
        creds_path,
        scopes=["https://www.googleapis.com/auth/cloud-platform"],
    )

    vertexai.init(project=project_id, location=location, credentials=credentials)

    model = GenerativeModel(
        model_name=model_name,
        system_instruction=SYSTEM_PROMPT,
    )

    response = model.generate_content(
        user_prompt,
        generation_config=GenerationConfig(
            temperature=0.2,
            max_output_tokens=8192,
        ),
    )
    return response.text


# ── Main Entry Point ───────────────────────────────────────────

def run_reasoning(cleaned_text: str, language: str = "en") -> ProcessResponse:
    """
    Core pipeline:
      1. Build prompt
      2. Call Gemini via Vertex AI (with retries)
      3. Validate JSON output
      4. Format and return typed ProcessResponse (or fallback on failure)
    """
    user_prompt = build_process_prompt(cleaned_text, language)
    last_error = "Unknown error"

    for attempt in range(1, MAX_RETRIES + 2):  # 1, 2, 3
        try:
            logger.info(f"Gemini call attempt {attempt}/{MAX_RETRIES + 1}")
            raw_output = _call_gemini(user_prompt)

            is_valid, parsed, error = validate_llm_json(raw_output)

            if not is_valid:
                last_error = error
                logger.warning(f"Attempt {attempt} — invalid JSON: {error}")
                continue  # retry

            formatted = format_output(parsed)
            logger.info(f"Attempt {attempt} succeeded. confidence={formatted.get('confidence_score')}")
            return ProcessResponse(**formatted)

        except Exception as e:
            last_error = str(e)
            logger.error(f"Attempt {attempt} — Gemini call failed: {e}")
            continue

    logger.error(f"All {MAX_RETRIES + 1} attempts failed. Last error: {last_error}")
    return get_fallback_response(reason=last_error)