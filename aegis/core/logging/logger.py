"""
Central logging configuration for AEGIS.

All logs:
  - Are JSON-structured
  - Include a correlation_id field for tracing
  - Use a shared logger hierarchy ("aegis.*")
"""

from __future__ import annotations

import json
import logging
import sys
import uuid
from contextvars import ContextVar
from dataclasses import asdict, dataclass
from typing import Any, Dict, Mapping, Optional

_correlation_id: ContextVar[Optional[str]] = ContextVar("correlation_id", default=None)


def set_correlation_id(correlation_id: Optional[str] = None) -> str:
    """
    Set the correlation ID for the current context.

    If no ID is provided, a new UUID4 will be generated.
    """
    cid = correlation_id or str(uuid.uuid4())
    _correlation_id.set(cid)
    return cid


def get_correlation_id() -> Optional[str]:
    """Get the current correlation ID (if any)."""
    return _correlation_id.get()


@dataclass
class LogRecordExtra:
    correlation_id: Optional[str]
    event: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return {k: v for k, v in asdict(self).items() if v is not None}


class JsonFormatter(logging.Formatter):
    """JSON log formatter that injects correlation ID and basic metadata."""

    def format(self, record: logging.LogRecord) -> str:  # type: ignore[override]
        base: Dict[str, Any] = {
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "time": self.formatTime(record, self.datefmt),
        }

        cid = getattr(record, "correlation_id", None) or get_correlation_id()
        extra_fields: Dict[str, Any] = {}

        if hasattr(record, "event"):
            extra_fields["event"] = getattr(record, "event")

        extra = LogRecordExtra(correlation_id=cid, event=extra_fields.get("event")).to_dict()
        base.update(extra)

        # Merge arbitrary extra dict if present
        context = getattr(record, "context", None)
        if isinstance(context, Mapping):
            base.update(context)

        if record.exc_info:
            base["exc_info"] = self.formatException(record.exc_info)

        return json.dumps(base, ensure_ascii=False)


def _configure_root_logger() -> None:
    root = logging.getLogger("aegis")
    if root.handlers:
        # Already configured
        return

    root.setLevel(logging.INFO)
    handler = logging.StreamHandler(stream=sys.stdout)
    handler.setFormatter(JsonFormatter())
    root.addHandler(handler)


def get_logger(name: str) -> logging.Logger:
    """
    Get a namespaced logger under the 'aegis' hierarchy.

    Usage:
        logger = get_logger(__name__)
        logger.info("something", extra={"context": {"key": "value"}})
    """
    _configure_root_logger()
    return logging.getLogger(f"aegis.{name}")


__all__ = [
    "get_logger",
    "set_correlation_id",
    "get_correlation_id",
]


