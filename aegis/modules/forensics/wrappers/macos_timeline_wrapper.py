"""
macOSTimeline Wrapper

macOS KnowledgeC timeline parser wrapper.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path
from typing import Any, Dict

from aegis.core.logging.logger import get_logger

logger = get_logger(__name__)


def macos_timeline_parse(knowledge_db: str, output_dir: Path) -> Dict[str, Any]:
    """
    Parse macOS KnowledgeC database into timeline.
    
    Args:
        knowledge_db: Path to KnowledgeC database
        output_dir: Directory to write timeline results
        
    Returns:
        Normalized JSON result
    """
    try:
        output_file = output_dir / "timeline.json"
        
        cmd = [
            "python3", "-m", "macOSTimeline",
            "--db", knowledge_db,
            "--output", str(output_file),
            "--format", "json",
        ]
        
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=3600,
        )
        
        # Parse timeline JSON if available
        timeline_data = []
        if output_file.exists():
            try:
                with open(output_file, "r") as f:
                    timeline_data = json.load(f)
            except:
                pass
        
        return {
            "tool": "macOSTimeline",
            "status": "success" if result.returncode == 0 else "error",
            "knowledge_db": knowledge_db,
            "output_file": str(output_file),
            "stdout": result.stdout,
            "stderr": result.stderr,
            "returncode": result.returncode,
            "timeline_entries": len(timeline_data),
            "timeline": timeline_data[:100],  # First 100 entries
        }
    except Exception as e:
        logger.error(f"macOSTimeline parsing failed: {e}")
        return {
            "tool": "macOSTimeline",
            "status": "error",
            "knowledge_db": knowledge_db,
            "error": str(e),
        }

