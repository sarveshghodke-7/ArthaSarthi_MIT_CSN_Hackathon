# Defines request and response data structures using Pydantic. Ensures type safety and validates incoming/outgoing data formats for /process.
from pydantic import BaseModel, Field
from typing import Literal


# ── Inbound ────────────────────────────────────────────────────

class DocumentMetadata(BaseModel):
    file_type: str = Field(
        default="pdf",
        description="Original file type: pdf, docx, pptx, txt, md"
    )
    language: str = Field(
        default="en",
        description="ISO 639-1 language code of the document"
    )


class ProcessRequest(BaseModel):
    cleaned_text: str = Field(
        ...,
        min_length=20,
        description="OCR-cleaned financial text from backend"
    )
    metadata: DocumentMetadata = Field(default_factory=DocumentMetadata)


# ── Outbound ───────────────────────────────────────────────────

class RiskItem(BaseModel):
    risk: str = Field(..., description="Short name of the risk")
    severity: Literal["Low", "Medium", "High"] = Field(
        ..., description="Severity level"
    )
    explanation: str = Field(..., description="Plain-language explanation")


class QuizItem(BaseModel):
    question: str = Field(..., description="The MCQ question")
    options: list[str] = Field(
        ..., min_length=2, max_length=4, description="Answer choices"
    )
    answer: str = Field(
        ..., description="The correct option (must exist in options)"
    )


class ProcessResponse(BaseModel):
    summary: str = Field(..., description="Simple explanation of the document")
    bullets: list[str] = Field(
        ..., description="Key financial points as bullet strings"
    )
    risks: list[RiskItem] = Field(..., description="Identified risk items")
    quiz: list[QuizItem] = Field(
        ..., description="2-4 MCQs based on document content"
    )
    confidence_score: float = Field(
        ..., ge=0.0, le=1.0,
        description="Model confidence in the extraction (0.0 – 1.0)"
    )


# ── Health ─────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str = "ok"