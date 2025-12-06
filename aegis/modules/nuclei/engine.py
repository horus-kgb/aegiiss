"""
Real Nuclei integration for AEGIS.

Features:
  - template selection
  - severity filters
  - rate limiting (qps)
  - JSON output normalization
"""

from __future__ import annotations

import json
import subprocess
from typing import Any, Dict, List, Optional

from aegis.core.config.settings import get_settings
from aegis.core.logging.logger import get_logger, set_correlation_id

logger = get_logger(__name__)


class NucleiEngine:
    def __init__(self) -> None:
        self._settings = get_settings()
        self._binary = self._settings.nuclei_binary

    def scan(
        self,
        target: str,
        templates: Optional[List[str]] = None,
        severities: Optional[List[str]] = None,
        rate_limit: Optional[int] = None,
    ) -> Dict[str, Any]:
        cid = set_correlation_id()
        cmd = [self._binary, "-u", target, "-json"]

        if templates:
            for tpl in templates:
                cmd.extend(["-t", tpl])
        if severities:
            cmd.extend(["-severity", ",".join(severities)])
        if rate_limit:
            cmd.extend(["-rate-limit", str(rate_limit)])

        logger.info("Executing nuclei scan", extra={"context": {"command": cmd, "correlation_id": cid}})

        proc = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )

        findings: List[Dict[str, Any]] = []
        assert proc.stdout is not None
        for line in proc.stdout:
            line = line.strip()
            if not line:
                continue
            try:
                data = json.loads(line)
                normalized = {
                    "template_id": data.get("template-id"),
                    "name": data.get("info", {}).get("name"),
                    "severity": data.get("info", {}).get("severity"),
                    "matched_at": data.get("matched-at"),
                    "extracted_results": data.get("extracted-results") or [],
                    "curl_command": data.get("curl-command"),
                }
                findings.append(normalized)
            except json.JSONDecodeError:
                logger.warn("Failed to parse nuclei JSON line", extra={"context": {"line": line, "correlation_id": cid}})

        stdout, stderr = proc.communicate()
        if proc.returncode not in (0, 1):  # Nuclei may use non-zero for some states, treat >1 as error
            logger.error(
                "Nuclei scan failed",
                extra={
                    "context": {
                        "returncode": proc.returncode,
                        "stdout_tail": stdout[-1000:],
                        "stderr_tail": stderr[-1000:],
                        "correlation_id": cid,
                    }
                },
            )
            raise RuntimeError(f"nuclei failed with code {proc.returncode}")

        result = {
            "engine": "nuclei",
            "correlation_id": cid,
            "target": target,
            "findings": findings,
        }
        logger.info(
            "Nuclei scan completed",
            extra={"context": {"finding_count": len(findings), "correlation_id": cid}},
        )
        return result


__all__ = ["NucleiEngine"]


