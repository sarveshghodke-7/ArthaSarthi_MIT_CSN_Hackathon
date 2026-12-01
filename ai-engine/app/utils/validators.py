# Validates AI inputs and outputs (e.g., empty text, invalid structure). Prevents garbage data from entering the reasoning pipeline and breaking the system.
import json
from app.models.schemas import ProcessResponse


REQUIRED_FIELDS = {"summary", "bullets", "risks", "quiz", "confidence_score"}


def validate_cleaned_text(text: str) -> tuple[bool, str]:
    """
    Basic sanity check on incoming cleaned_text.
    Returns (is_valid, reason).
    """
    if not text or not text.strip():
        return False, "cleaned_text is empty"

    if len(text.strip()) < 20:
        return False, "cleaned_text too short to be meaningful"

    if len(text) > 100_000:
        return False, "cleaned_text exceeds 100,000 character limit"

    return True, "ok"


def validate_llm_json(raw: str) -> tuple[bool, dict | None, str]:
    """
    Attempt to parse LLM output as JSON and validate required fields.
    Returns (is_valid, parsed_dict_or_None, error_message).
    """
    # Strip markdown fences if model wrapped output anyway
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        # Drop first and last fence lines
        cleaned = "\n".join(lines[1:-1]) if lines[-1].strip() == "```" else "\n".join(lines[1:])

    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError as e:
        return False, None, f"JSON parse error: {e}"

    missing = REQUIRED_FIELDS - set(data.keys())
    if missing:
        return False, None, f"Missing required fields: {missing}"

    # Validate answer exists in options for each quiz item
    for i, q in enumerate(data.get("quiz", [])):
        if q.get("answer") not in q.get("options", []):
            return False, None, f"Quiz item {i}: answer '{q.get('answer')}' not in options"

    return True, data, "ok"


def build_response(data: dict) -> ProcessResponse:
    """Coerce raw dict into the typed ProcessResponse model."""
    return ProcessResponse(**data)