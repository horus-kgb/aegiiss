"""
FastAPI server for AEGIS Forensic Engine API

Implements the OpenAPI spec defined in openapi.yaml
"""

from __future__ import annotations

import os
from datetime import datetime, timezone
from typing import Any, Dict, Optional

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.openapi.utils import get_openapi
from pydantic import BaseModel, Field

from aegis.core.logging.logger import get_logger, set_correlation_id
from aegis.modules.forensics.engine.engine import ForensicEngine

logger = get_logger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="AEGIS Forensic Engine API",
    description="REST API for the AEGIS Forensic Engine",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize forensic engine
forensic_engine = ForensicEngine()


# Request/Response Models
class HealthResponse(BaseModel):
    status: str
    timestamp: str
    version: str


class Checkm8Request(BaseModel):
    device_id: str = Field(..., description="iOS device identifier (UDID)")
    correlation_id: Optional[str] = Field(None, description="Optional correlation ID")


class DeviceRequest(BaseModel):
    device_id: str = Field(..., description="iOS device identifier (UDID)")
    correlation_id: Optional[str] = Field(None, description="Optional correlation ID")


class WhatsAppRequest(BaseModel):
    backup_path: str = Field(..., description="Path to WhatsApp backup file or directory")
    correlation_id: Optional[str] = Field(None, description="Optional correlation ID")


class ChainbreakerRequest(BaseModel):
    keychain_path: str = Field(..., description="Path to macOS Keychain file")
    unlock_password: Optional[str] = Field(None, description="Optional keychain unlock password")
    correlation_id: Optional[str] = Field(None, description="Optional correlation ID")


class MacOSTimelineRequest(BaseModel):
    knowledgec_db_path: str = Field(..., description="Path to KnowledgeC database file")
    correlation_id: Optional[str] = Field(None, description="Optional correlation ID")


class ErrorResponse(BaseModel):
    error: str
    correlation_id: Optional[str] = None
    timestamp: str


# Middleware for correlation ID
@app.middleware("http")
async def correlation_id_middleware(request: Request, call_next):
    """Extract or generate correlation ID from request headers"""
    cid = request.headers.get("X-Correlation-ID") or set_correlation_id()
    set_correlation_id(cid)
    response = await call_next(request)
    response.headers["X-Correlation-ID"] = cid
    return response


# Health endpoint
@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy",
        timestamp=datetime.now(timezone.utc).isoformat(),
        version="1.0.0",
    )


# iOS Forensics endpoints
@app.post("/ios/checkm8", tags=["iOS Forensics"])
async def run_checkm8_aio(request: Checkm8Request) -> Dict[str, Any]:
    """
    Run checkm8-aio exploit on an iOS device.
    
    This tool exploits a bootrom vulnerability to enable advanced forensics capabilities.
    """
    try:
        if request.correlation_id:
            set_correlation_id(request.correlation_id)
        
        result = forensic_engine.run_checkm8_aio(request.device_id)
        return result
    except Exception as e:
        logger.error(f"checkm8-aio execution failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "error": str(e),
                "correlation_id": request.correlation_id or set_correlation_id(),
                "timestamp": datetime.now(timezone.utc).isoformat(),
            },
        )


@app.post("/ios/pymobiledevice3", tags=["iOS Forensics"])
async def run_pymobiledevice3(request: DeviceRequest) -> Dict[str, Any]:
    """
    Extract device information using pymobiledevice3.
    
    Provides device details, lockdown info, and system information.
    """
    try:
        if request.correlation_id:
            set_correlation_id(request.correlation_id)
        
        result = forensic_engine.run_pymobiledevice3(request.device_id)
        return result
    except Exception as e:
        logger.error(f"pymobiledevice3 execution failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "error": str(e),
                "correlation_id": request.correlation_id or set_correlation_id(),
                "timestamp": datetime.now(timezone.utc).isoformat(),
            },
        )


# WhatsApp Forensics endpoints
@app.post("/whatsapp/extract", tags=["WhatsApp Forensics"])
async def run_whatsapp_extractor(request: WhatsAppRequest) -> Dict[str, Any]:
    """
    Extract data from a WhatsApp backup file using WhatsAppGDExtractor.
    
    Supports both encrypted and unencrypted backups.
    """
    try:
        if request.correlation_id:
            set_correlation_id(request.correlation_id)
        
        result = forensic_engine.run_whatsapp_gd_extractor(request.backup_path)
        return result
    except Exception as e:
        logger.error(f"WhatsAppGDExtractor execution failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "error": str(e),
                "correlation_id": request.correlation_id or set_correlation_id(),
                "timestamp": datetime.now(timezone.utc).isoformat(),
            },
        )


# macOS Forensics endpoints
@app.post("/macos/chainbreaker", tags=["macOS Forensics"])
async def run_chainbreaker(request: ChainbreakerRequest) -> Dict[str, Any]:
    """
    Extract passwords, certificates, and keys from a macOS Keychain file.
    
    Supports both encrypted and unencrypted keychains.
    """
    try:
        if request.correlation_id:
            set_correlation_id(request.correlation_id)
        
        # Note: unlock_password is not yet supported in engine, but we can extend it
        result = forensic_engine.run_chainbreaker(request.keychain_path)
        return result
    except Exception as e:
        logger.error(f"Chainbreaker execution failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "error": str(e),
                "correlation_id": request.correlation_id or set_correlation_id(),
                "timestamp": datetime.now(timezone.utc).isoformat(),
            },
        )


@app.post("/macos/timeline", tags=["macOS Forensics"])
async def run_macos_timeline(request: MacOSTimelineRequest) -> Dict[str, Any]:
    """
    Generate a forensic timeline from macOS KnowledgeC database.
    
    Extracts user activity, application usage, and system events.
    """
    try:
        if request.correlation_id:
            set_correlation_id(request.correlation_id)
        
        result = forensic_engine.run_macos_timeline(request.knowledgec_db_path)
        return result
    except Exception as e:
        logger.error(f"macOSTimeline execution failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "error": str(e),
                "correlation_id": request.correlation_id or set_correlation_id(),
                "timestamp": datetime.now(timezone.utc).isoformat(),
            },
        )


# Custom OpenAPI schema loader
def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    
    # Load from openapi.yaml if it exists
    import yaml
    openapi_path = os.path.join(os.path.dirname(__file__), "openapi.yaml")
    if os.path.exists(openapi_path):
        with open(openapi_path, "r") as f:
            app.openapi_schema = yaml.safe_load(f)
    else:
        app.openapi_schema = get_openapi(
            title=app.title,
            version=app.version,
            description=app.description,
            routes=app.routes,
        )
    
    return app.openapi_schema


app.openapi = custom_openapi


# Exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler"""
    cid = request.headers.get("X-Correlation-ID") or set_correlation_id()
    logger.error(f"Unhandled exception: {exc}", exc_info=True, extra={"correlation_id": cid})
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "correlation_id": cid,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )


if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "aegis.modules.forensics.api.server:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )

