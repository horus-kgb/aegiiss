"""
AEGIS Unified API Server

Main FastAPI application that serves all module endpoints.
Non-breaking extension of existing architecture.
"""

from __future__ import annotations

import os
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.websockets import WebSocket, WebSocketDisconnect

from backend.api.ai import router as ai_router
from backend.api.threat_intel import router as threat_intel_router
from backend.api.pentest import router as pentest_router
from backend.api.sqli import router as sqli_router
from backend.api.phishing import router as phishing_router
from backend.api.wifi import router as wifi_router
from backend.api.guardian import router as guardian_router
from backend.api.strike import router as strike_router
from backend.api.plugins import router as plugins_router
from backend.api.saas import router as saas_router
from backend.api.websocket import router as ws_router
from backend.utils.logging import get_logger

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    logger.info("Starting AEGIS API Server")
    yield
    logger.info("Shutting down AEGIS API Server")


# Initialize FastAPI app
app = FastAPI(
    title="AEGIS Unified Security Platform API",
    description="Production-grade API for all AEGIS modules",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS middleware - Restricted for security
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:8080,http://localhost:4173,http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()],  # Remove empty strings
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],  # Explicit methods only
    allow_headers=["Content-Type", "Authorization", "X-Requested-With"],  # Explicit headers only
)


# Global exception handler - Sanitize error messages in production
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    # Don't expose internal error details to clients
    is_production = os.getenv("ENVIRONMENT", "development") == "production"
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "detail": str(exc) if not is_production else "An error occurred. Please contact support.",
        },
    )


# Health check
@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "AEGIS API",
        "version": "2.0.0",
    }


# Include all module routers
app.include_router(ai_router, prefix="/api/ai", tags=["AI"])
app.include_router(threat_intel_router, prefix="/api/threat-intel", tags=["Threat Intelligence"])
app.include_router(pentest_router, prefix="/api/pentest", tags=["Penetration Testing"])
app.include_router(sqli_router, prefix="/api/sqli", tags=["SQL Injection"])
app.include_router(phishing_router, prefix="/api/phishing", tags=["Phishing Simulation"])
app.include_router(wifi_router, prefix="/api/wifi", tags=["WiFi Assessment"])
app.include_router(guardian_router, prefix="/api/guardian", tags=["Guardian"])
app.include_router(strike_router, prefix="/api/strike", tags=["Strike"])
app.include_router(plugins_router, prefix="/api/plugins", tags=["Plugins"])
app.include_router(saas_router, prefix="/api/saas", tags=["SaaS"])
app.include_router(ws_router, prefix="/ws", tags=["WebSocket"])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

