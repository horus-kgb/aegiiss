"""
checkm8-aio Wrapper

Device extraction wrapper for checkm8-aio tool.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path
from typing import Any, Dict

from aegis.core.logging.logger import get_logger

logger = get_logger(__name__)


def checkm8_extract(device_path: str, output_dir: Path) -> Dict[str, Any]:
    """
    Extract device data using checkm8-aio.
    
    Args:
        device_path: Path to device or device identifier
        output_dir: Directory to write extracted data
        
    Returns:
        Normalized JSON result
    """
    try:
        # checkm8-aio execution
        # This should be called through engine.py only
        cmd = [
            "checkm8-aio",
            "--device", device_path,
            "--output", str(output_dir),
        ]
        
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=3600,  # 1 hour timeout
        )
        
        # Normalize output
        return {
            "tool": "checkm8-aio",
            "status": "success" if result.returncode == 0 else "error",
            "device": device_path,
            "output_dir": str(output_dir),
            "stdout": result.stdout,
            "stderr": result.stderr,
            "returncode": result.returncode,
            "extracted_files": list(output_dir.glob("*")) if output_dir.exists() else [],
        }
    except Exception as e:
        logger.error(f"checkm8-aio extraction failed: {e}")
        return {
            "tool": "checkm8-aio",
            "status": "error",
            "device": device_path,
            "error": str(e),
        }

