"""
WebSocket API for Real-time Job Updates
"""

from __future__ import annotations

import json
from datetime import datetime
from typing import Dict, Set

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse

from backend.utils.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, Set[WebSocket]] = {}
    
    async def connect(self, websocket: WebSocket, job_id: str):
        await websocket.accept()
        if job_id not in self.active_connections:
            self.active_connections[job_id] = set()
        self.active_connections[job_id].add(websocket)
        logger.info(f"WebSocket connected for job {job_id}")
    
    def disconnect(self, websocket: WebSocket, job_id: str):
        if job_id in self.active_connections:
            self.active_connections[job_id].discard(websocket)
            if not self.active_connections[job_id]:
                del self.active_connections[job_id]
        logger.info(f"WebSocket disconnected for job {job_id}")
    
    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)
    
    async def broadcast_to_job(self, job_id: str, message: dict):
        if job_id in self.active_connections:
            disconnected = set()
            for connection in self.active_connections[job_id]:
                try:
                    await connection.send_json(message)
                except:
                    disconnected.add(connection)
            
            # Clean up disconnected
            for conn in disconnected:
                self.active_connections[job_id].discard(conn)


manager = ConnectionManager()


@router.websocket("/jobs/{job_id}")
async def websocket_endpoint(websocket: WebSocket, job_id: str):
    await manager.connect(websocket, job_id)
    try:
        while True:
            data = await websocket.receive_text()
            # Echo back or process message
            await websocket.send_json({"type": "ack", "jobId": job_id, "message": data})
    except WebSocketDisconnect:
        manager.disconnect(websocket, job_id)


# Helper function to broadcast job updates
async def broadcast_job_update(job_id: str, status: str, progress: int, logs: str = ""):
    """Broadcast job update to all connected clients"""
    await manager.broadcast_to_job(job_id, {
        "type": "job_update",
        "jobId": job_id,
        "status": status,
        "progress": progress,
        "logs": logs,
        "timestamp": datetime.utcnow().isoformat(),
    })

