"""JSON normalization helpers used across modules."""

from __future__ import annotations

import datetime as _dt
import json
from typing import Any


def to_serializable(obj: Any) -> Any:
    """Best-effort conversion to JSON-serializable types."""
    if isinstance(obj, (str, int, float, bool)) or obj is None:
        return obj
    if isinstance(obj, (list, tuple, set)):
        return [to_serializable(x) for x in obj]
    if isinstance(obj, dict):
        return {str(k): to_serializable(v) for k, v in obj.items()}
    if isinstance(obj, (_dt.datetime, _dt.date)):
        return obj.isoformat()
    if hasattr(obj, "dict"):
        return to_serializable(obj.dict())  # type: ignore[no-any-return]
    if hasattr(obj, "__dict__"):
        return to_serializable(obj.__dict__)
    return str(obj)


def dumps(data: Any) -> str:
    """Dump normalized JSON string."""
    return json.dumps(to_serializable(data), separators=(",", ":"), ensure_ascii=False)


__all__ = ["to_serializable", "dumps"]


