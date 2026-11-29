# Ensures AI responses are converted into strict JSON format. Handles cleaning of malformed outputs and guarantees backend always receives valid structured data.
def clamp(value: float, min_val: float = 0.0, max_val: float = 1.0) -> float:
    return max(min_val, min(max_val, float(value)))


def format_output(data: dict) -> dict:
    """
    Final formatting pass on the parsed LLM dict before returning to caller.
    Enforces field types, trims whitespace, clamps confidence_score.
    Does NOT re-validate structure — validators.py handles that.
    """

    # summary: must be a non-empty string
    data["summary"] = str(data.get("summary", "")).strip() or "Summary not available."

    # bullets: list of trimmed strings, max 8
    raw_bullets = data.get("bullets", [])
    data["bullets"] = [str(b).strip() for b in raw_bullets if str(b).strip()][:8]

    # risks: normalize severity casing, trim strings
    VALID_SEVERITIES = {"Low", "Medium", "High"}
    formatted_risks = []
    for r in data.get("risks", []):
        severity = str(r.get("severity", "Medium")).strip().capitalize()
        if severity not in VALID_SEVERITIES:
            severity = "Medium"
        formatted_risks.append({
            "risk": str(r.get("risk", "")).strip(),
            "severity": severity,
            "explanation": str(r.get("explanation", "")).strip(),
        })
    data["risks"] = formatted_risks

    # quiz: enforce 2–4 items, trim strings
    formatted_quiz = []
    for q in data.get("quiz", [])[:4]:
        options = [str(o).strip() for o in q.get("options", []) if str(o).strip()]
        answer = str(q.get("answer", "")).strip()
        # If answer drifted from options (whitespace etc.), try to match
        if answer not in options and options:
            match = next((o for o in options if o.lower() == answer.lower()), None)
            answer = match if match else options[0]
        formatted_quiz.append({
            "question": str(q.get("question", "")).strip(),
            "options": options,
            "answer": answer,
        })
    data["quiz"] = formatted_quiz

    # confidence_score: float, clamped 0.0 – 1.0
    try:
        data["confidence_score"] = clamp(data.get("confidence_score", 0.5))
    except (TypeError, ValueError):
        data["confidence_score"] = 0.5

    return data