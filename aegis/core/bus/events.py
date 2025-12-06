"""
Simple synchronous event bus.

Used to decouple engines (e.g., Guardian emitting alerts that Strike
subscribes to). In production this can be swapped out for a message
queue without changing publishers/subscribers.
"""

from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass
from typing import Any, Callable, DefaultDict, Dict, List

from aegis.core.logging.logger import get_logger, set_correlation_id

logger = get_logger(__name__)


EventHandler = Callable[["Event"], None]


@dataclass
class Event:
    type: str
    payload: Dict[str, Any]


class EventBus:
    def __init__(self) -> None:
        self._subscribers: DefaultDict[str, List[EventHandler]] = defaultdict(list)

    def subscribe(self, event_type: str, handler: EventHandler) -> None:
        self._subscribers[event_type].append(handler)
        logger.info("Event handler subscribed", extra={"context": {"event_type": event_type, "handler": handler.__name__}})

    def publish(self, event_type: str, payload: Dict[str, Any]) -> None:
        cid = set_correlation_id()
        event = Event(type=event_type, payload=payload)
        handlers = list(self._subscribers.get(event_type, []))
        logger.info(
            "Publishing event",
            extra={"context": {"event_type": event_type, "handlers": [h.__name__ for h in handlers], "correlation_id": cid}},
        )
        for handler in handlers:
            try:
                handler(event)
            except Exception as exc:  # pragma: no cover - defensive logging
                logger.error(
                    "Event handler failed",
                    extra={"context": {"event_type": event_type, "handler": handler.__name__, "error": str(exc), "correlation_id": cid}},
                )


__all__ = ["EventBus", "Event"]


