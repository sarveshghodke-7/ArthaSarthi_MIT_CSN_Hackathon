# Handles AI failures or invalid responses. Provides safe fallback outputs so the system never crashes during demo or real usage.
from app.models.schemas import ProcessResponse, RiskItem, QuizItem


def get_fallback_response(reason: str = "LLM output could not be parsed") -> ProcessResponse:
    """
    Returns a safe, honest fallback when the AI engine fails.
    This will surface in the frontend as a degraded-but-not-broken state.
    """
    return ProcessResponse(
        summary=(
            "We were unable to fully analyze this document at this time. "
            "Please review the original document carefully before providing consent."
        ),
        bullets=[
            "Automatic analysis failed — manual review is required.",
            f"Reason: {reason}",
        ],
        risks=[
            RiskItem(
                risk="Analysis Unavailable",
                severity="High",
                explanation=(
                    "The AI engine could not extract risks from this document. "
                    "Do not sign or approve without reading the full document."
                ),
            )
        ],
        quiz=[
            QuizItem(
                question="Were you able to read and understand this document yourself?",
                options=["Yes, I read it fully", "No, I need more time"],
                answer="Yes, I read it fully",
            )
        ],
        confidence_score=0.0,
    )