"""
WhatsAppGDExtractor Wrapper

WhatsApp artifact extraction wrapper.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path
from typing import Any, Dict

from aegis.core.logging.logger import get_logger

logger = get_logger(__name__)


def whatsapp_extract(backup_path: str, output_dir: Path) -> Dict[str, Any]:
    """
    Extract WhatsApp artifacts from backup.
    
    Args:
        backup_path: Path to WhatsApp backup file
        output_dir: Directory to write extracted artifacts
        
    Returns:
        Normalized JSON result
    """
    try:
        cmd = [
            "python3", "-m", "WhatsAppGDExtractor",
            "--backup", backup_path,
            "--output", str(output_dir),
        ]
        
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=3600,
        )
        
        return {
            "tool": "WhatsAppGDExtractor",
            "status": "success" if result.returncode == 0 else "error",
            "backup_path": backup_path,
            "output_dir": str(output_dir),
            "stdout": result.stdout,
            "stderr": result.stderr,
            "returncode": result.returncode,
            "extracted_artifacts": list(output_dir.glob("**/*")) if output_dir.exists() else [],
        }
    except Exception as e:
        logger.error(f"WhatsApp extraction failed: {e}")
        return {
            "tool": "WhatsAppGDExtractor",
            "status": "error",
            "backup_path": backup_path,
            "error": str(e),
        }

