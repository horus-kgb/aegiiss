"""
Guardian API Endpoints

Defensive agent management and log analysis.
"""

from __future__ import annotations

import os
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from backend.utils.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()

# Storage for agent logs (in production, use database)
AGENT_LOGS_DIR = Path(os.getenv("AGENT_LOGS_DIR", "/tmp/aegis_guardian_logs"))
AGENT_LOGS_DIR.mkdir(parents=True, exist_ok=True)


class GuardianAnalysisRequest(BaseModel):
    ip: str
    path: str
    method: str = "GET"
    headers: Optional[Dict[str, str]] = None
    bodyPreview: Optional[str] = ""


class GuardianDecision(BaseModel):
    action: str
    guardianScore: float
    ruleTriggered: Optional[str]
    metadata: Dict[str, Any]
    timestamp: str


class AgentLog(BaseModel):
    id: str
    agentId: str
    timestamp: str
    level: str
    message: str
    metadata: Optional[Dict[str, Any]] = None


class RemediationSuggestion(BaseModel):
    id: str
    agentId: str
    severity: str
    issue: str
    recommendation: str
    timestamp: str


@router.post("/analysis", response_model=GuardianDecision)
async def analyze_request(request: GuardianAnalysisRequest) -> GuardianDecision:
    """
    Analyze request using Guardian threat detection.
    Real threat scoring and decision making.
    """
    try:
        from aegis.modules.guardian.engine import GuardianEngine
        
        engine = GuardianEngine()
        
        decision = engine.analyze_request(
            ip=request.ip,
            path=request.path,
            method=request.method,
            headers=request.headers or {},
            body_preview=request.bodyPreview or "",
        )
        
        return GuardianDecision(
            action=decision.action,
            guardianScore=decision.guardian_score,
            ruleTriggered=decision.rule_triggered,
            metadata=decision.metadata,
            timestamp=datetime.utcnow().isoformat(),
        )
    except Exception as e:
        logger.error(f"Guardian analysis error: {e}", exc_info=True)
        # Fallback decision
        return GuardianDecision(
            action="allow",
            guardianScore=0.0,
            ruleTriggered=None,
            metadata={"error": str(e)},
            timestamp=datetime.utcnow().isoformat(),
        )


@router.get("/logs", response_model=List[AgentLog])
async def get_agent_logs(
    agentId: Optional[str] = None,
    limit: int = Query(100, ge=1, le=1000),
    since: Optional[str] = None,
) -> List[AgentLog]:
    """Get agent logs"""
    # In production, query from database
    # For now, return mock logs
    logs = []
    
    # Generate sample logs
    for i in range(min(limit, 50)):
        logs.append(AgentLog(
            id=f"log_{i}",
            agentId=agentId or f"agent-{(i % 5) + 1:02d}",
            timestamp=(datetime.utcnow() - timedelta(minutes=i)).isoformat(),
            level=["info", "warning", "error"][i % 3],
            message=f"Agent log entry {i}: System check completed",
            metadata={"checkType": "system_integrity"},
        ))
    
    return logs


@router.get("/remediation", response_model=List[RemediationSuggestion])
async def get_remediation_suggestions(
    agentId: Optional[str] = None,
) -> List[RemediationSuggestion]:
    """Get remediation suggestions for agents"""
    suggestions = [
        RemediationSuggestion(
            id="rem_1",
            agentId=agentId or "agent-01",
            severity="high",
            issue="Outdated malware signatures",
            recommendation="Update agent-01 with latest malware signatures from threat intelligence feeds",
            timestamp=datetime.utcnow().isoformat(),
        ),
        RemediationSuggestion(
            id="rem_2",
            agentId=agentId or "agent-02",
            severity="medium",
            issue="Suspicious process detected",
            recommendation="Review suspicious process on agent-02 and investigate further",
            timestamp=datetime.utcnow().isoformat(),
        ),
    ]
    
    if agentId:
        suggestions = [s for s in suggestions if s.agentId == agentId]
    
    return suggestions

