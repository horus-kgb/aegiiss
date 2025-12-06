"""
Forensic Engine

All forensic tools (checkm8-aio, pymobiledevice3, WhatsAppGDExtractor,
chainbreaker, macOSTimeline, etc.) must be orchestrated through this
engine. It provides:
  - sandboxed execution
  - JSON-normalized results
  - evidence container creation
  - SHA256 hashing
  - chain-of-custody logging
"""

from __future__ import annotations

import hashlib
import json
import shutil
import tarfile
import tempfile
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

from aegis.core.config.settings import get_settings
from aegis.core.logging.logger import get_logger, set_correlation_id
from aegis.core.utils import json as json_utils
from .sandbox import SandboxResult, run_sandboxed

logger = get_logger(__name__)


@dataclass
class EvidenceRecord:
    tool: str
    target: str
    started_at: str
    completed_at: str
    output_archive: str
    sha256: str
    command: List[str]
    returncode: int


class ForensicEngine:
    def __init__(self) -> None:
        self._settings = get_settings()
        self._root = Path(self._settings.forensic_root)
        self._root.mkdir(parents=True, exist_ok=True)

    def _hash_file(self, path: Path) -> str:
        h = hashlib.sha256()
        with path.open("rb") as f:
            for chunk in iter(lambda: f.read(8192), b""):
                h.update(chunk)
        return h.hexdigest()

    def _create_archive(self, evidence_dir: Path, cid: str) -> Path:
        archive_path = self._root / f"evidence_{cid}.tar.gz"
        with tarfile.open(archive_path, "w:gz") as tar:
            tar.add(evidence_dir, arcname=evidence_dir.name)
        return archive_path

    def _record_chain_of_custody(self, record: EvidenceRecord, cid: str) -> None:
        log_file = self._root / "chain_of_custody.log"
        line = json_utils.dumps({"correlation_id": cid, **json.loads(json_utils.dumps(record))})
        with log_file.open("a", encoding="utf-8") as f:
            f.write(line + "\n")

    def _run_tool(self, tool: str, target: str, args: List[str]) -> Dict[str, Any]:
        """
        Execute a forensic tool inside the sandbox and produce normalized output.

        This is the ONLY place where subprocess calls for forensics are allowed.
        """
        cid = set_correlation_id()
        started_at = datetime.now(timezone.utc)

        with tempfile.TemporaryDirectory() as tmpdir:
            work_dir = Path(tmpdir)
            # Tool is responsible for writing evidence into work_dir
            command = [tool] + args
            result: SandboxResult = run_sandboxed(command, cwd=work_dir)
            completed_at = datetime.now(timezone.utc)

            archive_path = self._create_archive(work_dir, cid)
            sha256 = self._hash_file(archive_path)

            evidence_record = EvidenceRecord(
                tool=tool,
                target=target,
                started_at=started_at.isoformat(),
                completed_at=completed_at.isoformat(),
                output_archive=str(archive_path),
                sha256=sha256,
                command=command,
                returncode=result.returncode,
            )
            self._record_chain_of_custody(evidence_record, cid)

            normalized = {
                "correlation_id": cid,
                "tool": tool,
                "target": target,
                "returncode": result.returncode,
                "stdout": result.stdout,
                "stderr": result.stderr,
                "evidence_archive": str(archive_path),
                "sha256": sha256,
                "started_at": evidence_record.started_at,
                "completed_at": evidence_record.completed_at,
            }
            logger.info(
                "Forensic tool executed",
                extra={
                    "context": {
                        "tool": tool,
                        "target": target,
                        "archive": str(archive_path),
                        "sha256": sha256,
                        "correlation_id": cid,
                    }
                },
            )
            return normalized

    # Public wrappers -------------------------------------------------
    # Map tool names to wrapper functions
    def _get_wrapper(self, tool: str):
        """Get wrapper function for tool"""
        from aegis.modules.forensics.wrappers import (
            checkm8_extract,
            pymobiledevice_extract,
            whatsapp_extract,
            chainbreaker_analyze,
            macos_timeline_parse,
        )
        
        tool_map = {
            "checkm8-aio": checkm8_extract,
            "pymobiledevice3": pymobiledevice_extract,
            "WhatsAppGDExtractor": whatsapp_extract,
            "chainbreaker": chainbreaker_analyze,
            "macostimeline": macos_timeline_parse,
        }
        return tool_map.get(tool)

    def run_checkm8_aio(self, device_id: str) -> Dict[str, Any]:
        wrapper = self._get_wrapper("checkm8-aio")
        if wrapper:
            # Use wrapper if available
            with tempfile.TemporaryDirectory() as tmpdir:
                result = wrapper(device_id, Path(tmpdir))
                return self._normalize_wrapper_result(result, "checkm8-aio", device_id)
        # Fallback to direct execution
        return self._run_tool("checkm8-aio", device_id, ["--device", device_id])

    def run_pymobiledevice3(self, device_id: str) -> Dict[str, Any]:
        wrapper = self._get_wrapper("pymobiledevice3")
        if wrapper:
            with tempfile.TemporaryDirectory() as tmpdir:
                result = wrapper(device_id, Path(tmpdir))
                return self._normalize_wrapper_result(result, "pymobiledevice3", device_id)
        return self._run_tool("pymobiledevice3", device_id, ["lockdown", "info", "-u", device_id])

    def run_whatsapp_gd_extractor(self, backup_path: str) -> Dict[str, Any]:
        wrapper = self._get_wrapper("WhatsAppGDExtractor")
        if wrapper:
            with tempfile.TemporaryDirectory() as tmpdir:
                result = wrapper(backup_path, Path(tmpdir))
                return self._normalize_wrapper_result(result, "WhatsAppGDExtractor", backup_path)
        return self._run_tool("WhatsAppGDExtractor", backup_path, ["-i", backup_path])

    def run_chainbreaker(self, keychain_path: str) -> Dict[str, Any]:
        wrapper = self._get_wrapper("chainbreaker")
        if wrapper:
            with tempfile.TemporaryDirectory() as tmpdir:
                result = wrapper(keychain_path, Path(tmpdir))
                return self._normalize_wrapper_result(result, "chainbreaker", keychain_path)
        return self._run_tool("chainbreaker", keychain_path, ["-f", keychain_path])

    def run_macos_timeline(self, knowledgec_db_path: str) -> Dict[str, Any]:
        wrapper = self._get_wrapper("macostimeline")
        if wrapper:
            with tempfile.TemporaryDirectory() as tmpdir:
                result = wrapper(knowledgec_db_path, Path(tmpdir))
                return self._normalize_wrapper_result(result, "macostimeline", knowledgec_db_path)
        return self._run_tool("macostimeline", knowledgec_db_path, ["-k", knowledgec_db_path])
    
    def _normalize_wrapper_result(self, wrapper_result: Dict[str, Any], tool: str, target: str) -> Dict[str, Any]:
        """Normalize wrapper result to match _run_tool format"""
        cid = set_correlation_id()
        started_at = datetime.now(timezone.utc)
        completed_at = datetime.now(timezone.utc)
        
        # Create archive from wrapper output
        archive_path = self._create_archive(Path(wrapper_result.get("output_dir", "/tmp")), cid)
        sha256 = self._hash_file(archive_path)
        
        evidence_record = EvidenceRecord(
            tool=tool,
            target=target,
            started_at=started_at.isoformat(),
            completed_at=completed_at.isoformat(),
            output_archive=str(archive_path),
            sha256=sha256,
            command=wrapper_result.get("command", []),
            returncode=wrapper_result.get("returncode", 0),
        )
        
        self._record_chain_of_custody(evidence_record, cid)
        
        return {
            "correlation_id": cid,
            "tool": tool,
            "target": target,
            "returncode": wrapper_result.get("returncode", 0),
            "stdout": wrapper_result.get("output", ""),
            "stderr": wrapper_result.get("error", ""),
            "evidence_archive": str(archive_path),
            "sha256": sha256,
            "started_at": evidence_record.started_at,
            "completed_at": evidence_record.completed_at,
            "normalized_data": wrapper_result.get("normalized_data", {}),
        }


__all__ = ["ForensicEngine"]


