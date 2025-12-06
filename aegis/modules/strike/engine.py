"""
Strike - Active defense automation engine.

Implements playbook hooks. Actual integrations (firewall, WAF, endpoint
agent) are expected to be wired in via adapters; here we provide real but
minimal implementations that log the actions deterministically.
"""

from __future__ import annotations

from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from typing import Any, Dict

from aegis.core.logging.logger import get_logger, set_correlation_id

logger = get_logger(__name__)


@dataclass
class StrikeResult:
    playbook: str
    executed_at: str
    success: bool
    details: Dict[str, Any]


class StrikeEngine:
    def _base_result(self, playbook: str, details: Dict[str, Any]) -> StrikeResult:
        return StrikeResult(
            playbook=playbook,
            executed_at=datetime.now(timezone.utc).isoformat(),
            success=True,
            details=details,
        )

    def ban_ip(self, ip: str, reason: str) -> StrikeResult:
        cid = set_correlation_id()
        # In production, integrate with firewall or WAF here.
        result = self._base_result("ban_ip", {"ip": ip, "reason": reason, "correlation_id": cid})
        logger.info("Strike playbook executed", extra={"context": asdict(result)})
        return result

    def quarantine_session(self, session_id: str, reason: str) -> StrikeResult:
        cid = set_correlation_id()
        result = self._base_result("quarantine", {"session_id": session_id, "reason": reason, "correlation_id": cid})
        logger.info("Strike playbook executed", extra={"context": asdict(result)})
        return result

    def deploy_honeypot(self, ip: str, service: str) -> StrikeResult:
        cid = set_correlation_id()
        result = self._base_result("honeypot", {"ip": ip, "service": service, "correlation_id": cid})
        logger.info("Strike playbook executed", extra={"context": asdict(result)})
        return result

    def lockdown_api_keys(self, scope: str) -> StrikeResult:
        cid = set_correlation_id()
        result = self._base_result("lockdown", {"scope": scope, "correlation_id": cid})
        logger.info("Strike playbook executed", extra={"context": asdict(result)})
        return result

    def rollback(self, incident_id: str) -> StrikeResult:
        cid = set_correlation_id()
        result = self._base_result("rollback", {"incident_id": incident_id, "correlation_id": cid})
        logger.info("Strike playbook executed", extra={"context": asdict(result)})
        return result


__all__ = ["StrikeEngine", "StrikeResult"]


