"""
AI Module API Endpoints

Real LLM integration, anomaly detection, and report generation.
"""

from __future__ import annotations

import os
import json
import hashlib
from datetime import datetime
from typing import Any, Dict, List, Optional
from pathlib import Path

from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel, Field

from backend.services.ai_service import AIService
from backend.services.anomaly_detector import AnomalyDetectorService
from backend.services.report_writer import ReportWriterService
from backend.utils.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()

# Initialize services
ai_service = AIService()
anomaly_service = AnomalyDetectorService()
report_service = ReportWriterService()


# Request/Response Models
class CopilotMessageRequest(BaseModel):
    message: str = Field(..., description="User message")
    context: Optional[Dict[str, Any]] = Field(None, description="Additional context (logs, alerts, etc.)")


class CopilotMessageResponse(BaseModel):
    id: str
    role: str
    content: str
    timestamp: str
    suggestions: Optional[List[str]] = None
    relatedTools: Optional[List[str]] = None


class AnomalyAnalysisRequest(BaseModel):
    logs: str = Field(..., description="Log content to analyze")
    threshold: float = Field(0.7, description="Anomaly detection threshold")


class AnomalyResult(BaseModel):
    id: str
    severity: str
    pattern: str
    explanation: str
    confidence: float
    recommendations: List[str]


class ReportGenerationRequest(BaseModel):
    format: str = Field(..., description="Report format: executive, technical, or summary")
    includeCharts: bool = True
    includeRecommendations: bool = True
    scanResults: Optional[Dict[str, Any]] = None
    forensicResults: Optional[Dict[str, Any]] = None


class ReportResponse(BaseModel):
    id: str
    title: str
    content: str
    format: str
    generatedAt: str
    downloadUrl: Optional[str] = None


@router.post("/copilot/message", response_model=CopilotMessageResponse)
async def send_copilot_message(request: CopilotMessageRequest) -> CopilotMessageResponse:
    """
    Send a message to the AI Security Copilot.
    Returns real AI-generated response based on security context.
    """
    try:
        response = await ai_service.get_copilot_response(
            message=request.message,
            context=request.context or {}
        )
        
        return CopilotMessageResponse(
            id=response["id"],
            role="assistant",
            content=response["content"],
            timestamp=datetime.utcnow().isoformat(),
            suggestions=response.get("suggestions"),
            relatedTools=response.get("relatedTools"),
        )
    except Exception as e:
        logger.error(f"Copilot error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/anomaly-detector/analyze", response_model=List[AnomalyResult])
async def analyze_anomalies(request: AnomalyAnalysisRequest) -> List[AnomalyResult]:
    """
    Analyze logs for anomalies using ML-based detection.
    Uses scikit-learn IsolationForest for real anomaly detection.
    """
    try:
        results = await anomaly_service.detect_anomalies(
            logs=request.logs,
            threshold=request.threshold
        )
        
        return [
            AnomalyResult(**result) for result in results
        ]
    except Exception as e:
        logger.error(f"Anomaly detection error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/anomaly-detector/upload", response_model=List[AnomalyResult])
async def analyze_uploaded_logs(file: UploadFile = File(...)) -> List[AnomalyResult]:
    """Analyze uploaded log file for anomalies"""
    try:
        content = await file.read()
        logs = content.decode("utf-8", errors="ignore")
        
        results = await anomaly_service.detect_anomalies(logs=logs)
        return [AnomalyResult(**result) for result in results]
    except Exception as e:
        logger.error(f"Log upload analysis error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/report-writer/generate", response_model=ReportResponse)
async def generate_report(request: ReportGenerationRequest) -> ReportResponse:
    """
    Generate professional security report.
    Supports markdown, PDF, and text formats.
    """
    try:
        report = await report_service.generate_report(
            format=request.format,
            include_charts=request.includeCharts,
            include_recommendations=request.includeRecommendations,
            scan_results=request.scanResults,
            forensic_results=request.forensicResults,
        )
        
        return ReportResponse(
            id=report["id"],
            title=report["title"],
            content=report["content"],
            format=report["format"],
            generatedAt=report["generatedAt"],
            downloadUrl=report.get("downloadUrl"),
        )
    except Exception as e:
        logger.error(f"Report generation error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/report-writer/{report_id}/download/{format}")
async def download_report(report_id: str, format: str):
    """Download generated report in specified format"""
    try:
        file_path = await report_service.get_report_file(report_id, format)
        
        from fastapi.responses import FileResponse
        return FileResponse(
            path=file_path,
            filename=f"report_{report_id}.{format}",
            media_type="application/pdf" if format == "pdf" else "text/plain",
        )
    except Exception as e:
        logger.error(f"Report download error: {e}", exc_info=True)
        raise HTTPException(status_code=404, detail="Report not found")

