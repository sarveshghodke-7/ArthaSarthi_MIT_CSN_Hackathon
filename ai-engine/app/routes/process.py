# Defines the main /process endpoint. Receives cleaned financial text from backend and returns structured AI output (summary, risks, quiz). This is the core API used in production flow.
import logging
from fastapi import APIRouter, HTTPException

from app.models.schemas import ProcessRequest, ProcessResponse
from app.services.reasoning import run_reasoning
from app.utils.validators import validate_cleaned_text

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/process", response_model=ProcessResponse, tags=["AI Engine"])
def process_document(request: ProcessRequest) -> ProcessResponse:
    """
    Main endpoint. Receives cleaned financial text from backend,
    returns structured JSON: summary + bullets + risks + quiz + confidence_score.
    """
    # Input sanity check before touching the LLM
    is_valid, reason = validate_cleaned_text(request.cleaned_text)
    if not is_valid:
        raise HTTPException(status_code=422, detail=f"Invalid input: {reason}")

    logger.info(
        f"Processing document | lang={request.metadata.language} "
        f"| file_type={request.metadata.file_type} "
        f"| text_len={len(request.cleaned_text)}"
    )

    result = run_reasoning(
        cleaned_text=request.cleaned_text,
        language=request.metadata.language,
    )

    return result