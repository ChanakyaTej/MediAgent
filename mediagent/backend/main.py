import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logging import setup_logging, get_logger
from app.database.session import init_db
from app.api.routes import router as api_router

logger = get_logger(__name__)

app = FastAPI(
    title="MediAgent API",
    description="AI-powered medical report analysis API",
    version="1.0.0",
)

# CORS middleware (allowing all origins for development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(api_router)


@app.on_event("startup")
async def on_startup():
    """Initialize resources on application startup."""
    setup_logging(settings.LOG_LEVEL)
    logger.info("Starting MediAgent API...")
    init_db()
    logger.info("MediAgent API startup complete.")


@app.get("/", tags=["health"])
def root():
    """Health check endpoint."""
    return {"status": "healthy", "name": "MediAgent API"}


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
