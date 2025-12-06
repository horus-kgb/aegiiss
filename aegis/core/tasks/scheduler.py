"""
Simple in-process scheduler for AEGIS Autopilot.

Supports fixed-interval jobs (e.g. every 90 days for Quarterly Pentest).
In production this can be swapped for a more robust scheduler (Celery,
APScheduler, etc.) without changing call sites.
"""

from __future__ import annotations

import threading
import time
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Callable, Dict

from aegis.core.logging.logger import get_logger, set_correlation_id

logger = get_logger(__name__)


JobFunc = Callable[[], None]


@dataclass
class ScheduledJob:
    name: str
    interval: timedelta
    func: JobFunc
    next_run: datetime


class AutopilotScheduler:
    """Minimal, production-minded scheduler with correlation IDs."""

    def __init__(self) -> None:
        self._jobs: Dict[str, ScheduledJob] = {}
        self._lock = threading.Lock()
        self._thread = threading.Thread(target=self._run_loop, daemon=True)
        self._running = False

    def start(self) -> None:
        if self._running:
            return
        self._running = True
        self._thread.start()
        logger.info("Autopilot scheduler started")

    def stop(self) -> None:
        self._running = False
        logger.info("Autopilot scheduler stopping")

    def add_interval_job(self, name: str, interval: timedelta, func: JobFunc) -> None:
        """Register or replace a recurring job."""
        now = datetime.now(timezone.utc)
        job = ScheduledJob(name=name, interval=interval, func=func, next_run=now + interval)
        with self._lock:
            self._jobs[name] = job
        logger.info("Scheduled job registered", extra={"context": {"job": name, "interval_seconds": interval.total_seconds()}})

    def _run_loop(self) -> None:
        while self._running:
            now = datetime.now(timezone.utc)
            due_jobs: Dict[str, ScheduledJob] = {}
            with self._lock:
                for name, job in self._jobs.items():
                    if job.next_run <= now:
                        due_jobs[name] = job
                        job.next_run = now + job.interval

            for name, job in due_jobs.items():
                cid = set_correlation_id()
                logger.info("Executing scheduled job", extra={"context": {"job": name, "correlation_id": cid}})
                try:
                    job.func()
                except Exception as exc:  # pragma: no cover - defensive logging
                    logger.error(
                        "Scheduled job failed",
                        extra={"context": {"job": name, "error": str(exc), "correlation_id": cid}},
                    )
            time.sleep(1.0)


__all__ = ["AutopilotScheduler"]


