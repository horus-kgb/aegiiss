"""
Central configuration for AEGIS.

Reads from environment variables with sane defaults. Designed to be
importable from any engine or module without causing circular imports.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class AegisSettings:
    env: str = os.getenv("AEGIS_ENV", "development")
    redis_url: str = os.getenv("AEGIS_REDIS_URL", "redis://localhost:6379/0")
    nmap_binary: str = os.getenv("AEGIS_NMAP_BIN", "nmap")
    nuclei_binary: str = os.getenv("AEGIS_NUCLEI_BIN", "nuclei")
    forensic_root: str = os.getenv("AEGIS_FORENSIC_ROOT", "/tmp/aegis_evidence")
    guardian_enabled: bool = os.getenv("AEGIS_GUARDIAN_ENABLED", "true").lower() == "true"
    strike_enabled: bool = os.getenv("AEGIS_STRIKE_ENABLED", "true").lower() == "true"
    scheduler_enabled: bool = os.getenv("AEGIS_SCHEDULER_ENABLED", "true").lower() == "true"
    timezone: str = os.getenv("AEGIS_TIMEZONE", "UTC")

    @property
    def is_production(self) -> bool:
        return self.env.lower() == "production"


_settings: Optional[AegisSettings] = None


def get_settings() -> AegisSettings:
    global _settings
    if _settings is None:
        _settings = AegisSettings()
    return _settings


__all__ = ["AegisSettings", "get_settings"]


