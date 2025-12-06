"""
Sandboxed subprocess execution for forensic tooling.

All forensic tools MUST execute through this layer.
"""

from __future__ import annotations

import os
import resource
import shlex
import subprocess
from dataclasses import dataclass
from pathlib import Path
from typing import List, Optional

from aegis.core.logging.logger import get_logger

logger = get_logger(__name__)


@dataclass
class SandboxResult:
    command: List[str]
    returncode: int
    stdout: str
    stderr: str


def _set_limits() -> None:
    """Apply basic CPU/memory limits for child processes (best effort)."""
    try:
        # 2 CPU seconds
        resource.setrlimit(resource.RLIMIT_CPU, (120, 120))
        # 2 GB address space
        resource.setrlimit(resource.RLIMIT_AS, (2 * 1024**3, 2 * 1024**3))
    except Exception:
        # Not all platforms support these; fail-soft
        pass


def run_sandboxed(
    args: List[str],
    cwd: Optional[Path] = None,
    env: Optional[dict] = None,
    timeout: int = 3600,
) -> SandboxResult:
    """
    Run a forensic tool in a constrained subprocess.

    - No shell=True
    - Minimal, explicit environment
    - Basic rlimits applied
    """
    safe_env = {"PATH": os.getenv("PATH", "/usr/bin:/bin")}
    if env:
        safe_env.update(env)

    logger.info(
        "Executing sandboxed forensic command",
        extra={"context": {"command": args, "cwd": str(cwd) if cwd else None}},
    )

    proc = subprocess.run(
        args,
        cwd=str(cwd) if cwd else None,
        env=safe_env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        timeout=timeout,
        preexec_fn=_set_limits,
        check=False,
    )

    return SandboxResult(
        command=args,
        returncode=proc.returncode,
        stdout=proc.stdout,
        stderr=proc.stderr,
    )


__all__ = ["SandboxResult", "run_sandboxed"]


