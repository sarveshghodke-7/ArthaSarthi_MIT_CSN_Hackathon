# Entry point of the FastAPI application. Initializes the server, registers all routes, and sets up middleware (CORS, logging). This is what runs the entire AI service.
import logging
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.routes import health, process

load_dotenv()

# ── Logging ────────────────────────────────────────────────────
logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO"),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

# ── App Init ───────────────────────────────────────────────────
app = FastAPI(
    title="ConsentIQ — AI Engine",
    description=(
        "Intelligence layer for financial document analysis. "
        "Converts cleaned text into structured summary, risks, and quiz."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ───────────────────────────────────────────────────────
# Allow backend to call this service freely in dev.
# Tighten origins before production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ─────────────────────────────────────────────────────
app.include_router(health.router)
app.include_router(process.router)


# ── Startup Log ────────────────────────────────────────────────
@app.on_event("startup")
async def on_startup():
    provider = os.getenv("LLM_PROVIDER", "gemini")
    logger.info(f"AI Engine started | LLM provider: {provider.upper()}")