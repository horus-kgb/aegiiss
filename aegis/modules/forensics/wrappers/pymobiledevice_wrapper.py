"""
pymobiledevice3 Wrapper

iOS device extraction wrapper.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path
from typing import Any, Dict

from aegis.core.logging.logger import get_logger

logger = get_logger(__name__)


def pymobiledevice_extract(device_udid: str, output_dir: Path, options: Dict[str, Any] = None) -> Dict[str, Any]:
    """
    Extract iOS device data using pymobiledevice3.
    
    Args:
        device_udid: Device UDID
        output_dir: Directory to write extracted data
        options: Additional extraction options
        
    Returns:
        Normalized JSON result
    """
    if options is None:
        options = {}
    
    try:
        cmd = [
            "python3", "-m", "pymobiledevice3",
            "backup", "backup",
            "--udid", device_udid,
            "--output", str(output_dir),
        ]
        
        if options.get("full_backup"):
            cmd.append("--full")
        
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=7200,  # 2 hour timeout
        )
        
        return {
            "tool": "pymobiledevice3",
            "status": "success" if result.returncode == 0 else "error",
            "device_udid": device_udid,
            "output_dir": str(output_dir),
            "stdout": result.stdout,
            "stderr": result.stderr,
            "returncode": result.returncode,
            "extracted_files": list(output_dir.glob("**/*")) if output_dir.exists() else [],
        }
    except Exception as e:
        logger.error(f"pymobiledevice3 extraction failed: {e}")
        return {
            "tool": "pymobiledevice3",
            "status": "error",
            "device_udid": device_udid,
            "error": str(e),
        }

