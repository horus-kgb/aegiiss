"""
Guardian - Defensive Shield Engine.

Performs:
  - input validation
  - basic threat scoring
  - rate limiting hooks (to be wired to external store)
  - abuse detection heuristics
  - YARA/file scanning hooks (pluggable)

Outputs a normalized decision object.
"""

from __future__ import annotations

from dataclasses import dataclass, asdict
from typing import Any, Dict, Optional

from aegis.core.logging.logger import get_logger, set_correlation_id

logger = get_logger(__name__)


@dataclass
class GuardianDecision:
    action: str  # allow / block / throttle / challenge / flag
    guardian_score: float
    rule_triggered: Optional[str]
    metadata: Dict[str, Any]


class GuardianEngine:
    def analyze_request(
        self,
        ip: str,
        path: str,
        method: str,
        headers: Dict[str, str],
        body_preview: str = "",
    ) -> GuardianDecision:
        cid = set_correlation_id()
        score = 0.0
        rule: Optional[str] = None

        # Simple heuristics as a starting point
        if any(s in body_preview.lower() for s in ("union select", "<script", "or 1=1")):
            score += 60
            rule = (rule or "") + "sql_xss_suspected;"
        if headers.get("User-Agent", "").startswith("sqlmap"):
            score += 50
            rule = (rule or "") + "sqlmap_ua;"
        if method.upper() not in {"GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"}:
            score += 20
            rule = (rule or "") + "invalid_method;"

        action = "allow"
        if score >= 80:
            action = "block"
        elif score >= 50:
            action = "challenge"
        elif score >= 30:
            action = "throttle"

        decision = GuardianDecision(
            action=action,
            guardian_score=score,
            rule_triggered=rule,
            metadata={"ip": ip, "path": path, "method": method, "correlation_id": cid},
        )
        logger.info("Guardian decision", extra={"context": {**asdict(decision), "correlation_id": cid}})
        return decision


__all__ = ["GuardianEngine", "GuardianDecision"]


