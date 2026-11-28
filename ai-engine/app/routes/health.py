# Simple health check endpoint (/health) to verify if the AI service is running. Used by backend for monitoring and debugging connectivity.
from fastapi import APIRouter
from app.models.schemas import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse, tags=["System"])
def health_check():
    """Liveness probe — backend can ping this to verify ai-engine is up."""
    return HealthResponse(status="ok")