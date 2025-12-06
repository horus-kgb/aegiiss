"""
Real Nmap integration for AEGIS.

Exposes high-level scan modes:
  - basic (fast, limited ports)
  - deep (full port + service/OS detection)
  - custom (arbitrary parameter set)

All scans:
  - run the system Nmap binary
  - capture XML output
  - normalize into JSON structures
"""

from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path
from typing import Any, Dict, List
import xml.etree.ElementTree as ET

from aegis.core.config.settings import get_settings
from aegis.core.logging.logger import get_logger, set_correlation_id

logger = get_logger(__name__)


class NmapEngine:
    def __init__(self) -> None:
        self._settings = get_settings()
        self._binary = self._settings.nmap_binary

    def _run_nmap(self, args: List[str]) -> Dict[str, Any]:
        cid = set_correlation_id()
        with tempfile.TemporaryDirectory() as tmpdir:
            out_file = Path(tmpdir) / "nmap.xml"
            cmd = [self._binary, "-oX", str(out_file)] + args

            logger.info(
                "Executing nmap scan",
                extra={"context": {"command": cmd, "correlation_id": cid}},
            )

            proc = subprocess.run(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                check=False,
            )

            if proc.returncode not in (0, 1):  # 1 = some hosts down, still acceptable
                logger.error(
                    "Nmap scan failed",
                    extra={
                        "context": {
                            "returncode": proc.returncode,
                            "stdout": proc.stdout,
                            "stderr": proc.stderr,
                            "correlation_id": cid,
                        }
                    },
                )
                raise RuntimeError(f"nmap failed with code {proc.returncode}")

            if not out_file.exists():
                raise RuntimeError("Nmap did not produce XML output")

            xml_content = out_file.read_text(encoding="utf-8")
            return self._parse_xml(xml_content, cid)

    def _parse_xml(self, xml_content: str, correlation_id: str) -> Dict[str, Any]:
        """Minimal XML → JSON normalization."""
        root = ET.fromstring(xml_content)
        hosts: List[Dict[str, Any]] = []

        for host in root.findall("host"):
            addresses = [
                {
                    "addr": addr.get("addr"),
                    "addrtype": addr.get("addrtype"),
                }
                for addr in host.findall("address")
            ]

            ports_json: List[Dict[str, Any]] = []
            for port in host.findall("ports/port"):
                service = port.find("service")
                ports_json.append(
                    {
                        "port": int(port.get("portid", "0")),
                        "protocol": port.get("protocol"),
                        "state": (port.find("state").get("state") if port.find("state") is not None else None),
                        "service": {
                            "name": service.get("name") if service is not None else None,
                            "product": service.get("product") if service is not None else None,
                            "version": service.get("version") if service is not None else None,
                        }
                        if service is not None
                        else None,
                    }
                )

            osmatches: List[Dict[str, Any]] = []
            for osm in host.findall("os/osmatch"):
                osmatches.append(
                    {
                        "name": osm.get("name"),
                        "accuracy": osm.get("accuracy"),
                        "line": osm.get("line"),
                    }
                )

            hosts.append(
                {
                    "addresses": addresses,
                    "ports": ports_json,
                    "os": osmatches,
                }
            )

        result = {
            "engine": "nmap",
            "correlation_id": correlation_id,
            "hosts": hosts,
        }
        logger.info("Nmap scan completed", extra={"context": {"host_count": len(hosts), "correlation_id": correlation_id}})
        return result

    # Public scan modes

    def basic_scan(self, target: str) -> Dict[str, Any]:
        """Fast TCP scan on common ports."""
        return self._run_nmap(["-sS", "-T4", "-F", target])

    def deep_scan(self, target: str) -> Dict[str, Any]:
        """Full TCP scan with service + OS detection."""
        return self._run_nmap(["-sS", "-sV", "-O", "-p-", "-T3", target])

    def custom_scan(self, target: str, extra_args: List[str]) -> Dict[str, Any]:
        """Custom parameter mode; caller is responsible for safety."""
        return self._run_nmap(extra_args + [target])


__all__ = ["NmapEngine"]


