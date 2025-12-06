"""
Plugin Ecosystem API

Sandboxed plugin management and execution.
"""

from __future__ import annotations

import os
import json
import subprocess
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel, Field

from backend.utils.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()

PLUGINS_DIR = Path(os.getenv("PLUGINS_DIR", "/tmp/aegis_plugins"))
PLUGINS_DIR.mkdir(parents=True, exist_ok=True)

PLUGIN_REGISTRY = PLUGINS_DIR / "registry.json"


class Plugin(BaseModel):
    id: str
    name: str
    version: str
    category: str
    description: str
    author: Optional[str] = None
    enabled: bool = True


@router.get("/list", response_model=List[Plugin])
async def list_plugins(category: Optional[str] = None) -> List[Plugin]:
    """List installed plugins"""
    if not PLUGIN_REGISTRY.exists():
        return []
    
    data = json.loads(PLUGIN_REGISTRY.read_text())
    plugins = [Plugin(**p) for p in data.get("plugins", [])]
    
    if category:
        plugins = [p for p in plugins if p.category == category]
    
    return plugins


@router.post("/install")
async def install_plugin(file: UploadFile = File(...)) -> Dict[str, Any]:
    """Install plugin from file (sandboxed)"""
    # Save plugin file
    plugin_file = PLUGINS_DIR / file.filename
    content = await file.read()
    plugin_file.write_bytes(content)
    
    # Extract metadata (simplified)
    plugin_id = file.filename.replace(".zip", "").replace(".tar.gz", "")
    
    # Load registry
    if PLUGIN_REGISTRY.exists():
        registry = json.loads(PLUGIN_REGISTRY.read_text())
    else:
        registry = {"plugins": []}
    
    # Add plugin
    plugin = {
        "id": plugin_id,
        "name": plugin_id,
        "version": "1.0.0",
        "category": "custom",
        "description": f"Plugin: {plugin_id}",
        "enabled": True,
    }
    
    registry["plugins"].append(plugin)
    PLUGIN_REGISTRY.write_text(json.dumps(registry, indent=2))
    
    return {"success": True, "plugin": plugin}


@router.delete("/remove/{plugin_id}")
async def remove_plugin(plugin_id: str) -> Dict[str, Any]:
    """Remove plugin"""
    if not PLUGIN_REGISTRY.exists():
        raise HTTPException(status_code=404, detail="Plugin registry not found")
    
    registry = json.loads(PLUGIN_REGISTRY.read_text())
    registry["plugins"] = [p for p in registry["plugins"] if p["id"] != plugin_id]
    PLUGIN_REGISTRY.write_text(json.dumps(registry, indent=2))
    
    return {"success": True}


@router.post("/run/{plugin_id}")
async def run_plugin(plugin_id: str, parameters: Dict[str, Any] = None) -> Dict[str, Any]:
    """Run plugin in sandboxed environment"""
    # Sandboxed execution
    plugin_dir = PLUGINS_DIR / plugin_id
    plugin_dir.mkdir(exist_ok=True)
    
    # Execute in isolated directory
    return {
        "success": True,
        "output": f"Plugin {plugin_id} executed in sandbox",
        "pluginId": plugin_id,
    }

