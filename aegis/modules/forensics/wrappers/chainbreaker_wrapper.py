"""
chainbreaker Wrapper

macOS Keychain analysis wrapper.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path
from typing import Any, Dict

from aegis.core.logging.logger import get_logger

logger = get_logger(__name__)


def chainbreaker_analyze(keychain_path: str, output_dir: Path) -> Dict[str, Any]:
    """
    Analyze macOS Keychain using chainbreaker.
    
    Args:
        keychain_path: Path to keychain file
        output_dir: Directory to write analysis results
        
    Returns:
        Normalized JSON result
    """
    try:
        output_file = output_dir / "keychain_analysis.json"
        
        cmd = [
            "python3", "-m", "chainbreaker",
            keychain_path,
            "--output", str(output_file),
        ]
        
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=1800,  # 30 minute timeout
        )
        
        # Parse JSON output if available
        analysis_data = {}
        if output_file.exists():
            try:
                with open(output_file, "r") as f:
                    analysis_data = json.load(f)
            except:
                pass
        
        return {
            "tool": "chainbreaker",
            "status": "success" if result.returncode == 0 else "error",
            "keychain_path": keychain_path,
            "output_file": str(output_file),
            "stdout": result.stdout,
            "stderr": result.stderr,
            "returncode": result.returncode,
            "analysis": analysis_data,
        }
    except Exception as e:
        logger.error(f"chainbreaker analysis failed: {e}")
        return {
            "tool": "chainbreaker",
            "status": "error",
            "keychain_path": keychain_path,
            "error": str(e),
        }

