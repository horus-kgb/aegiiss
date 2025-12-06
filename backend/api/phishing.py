"""
Phishing Simulation API

Template and campaign management for security training.
"""

from __future__ import annotations

import os
import json
import secrets
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.utils.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()

# Storage directory
PHISHING_DIR = Path(os.getenv("PHISHING_DIR", "/tmp/aegis_phishing"))
PHISHING_DIR.mkdir(parents=True, exist_ok=True)

TEMPLATES_DIR = PHISHING_DIR / "templates"
LANDING_DIR = PHISHING_DIR / "landing_pages"
CAMPAIGNS_DIR = PHISHING_DIR / "campaigns"

for d in [TEMPLATES_DIR, LANDING_DIR, CAMPAIGNS_DIR]:
    d.mkdir(parents=True, exist_ok=True)


# Request/Response Models
class EmailTemplate(BaseModel):
    id: Optional[str] = None
    name: str
    subject: str
    body: str
    html: bool = False


class LandingPage(BaseModel):
    id: Optional[str] = None
    name: str
    html: str


class CampaignRequest(BaseModel):
    templateId: str
    landingPageId: Optional[str] = None
    targetEmails: List[str]
    scheduledAt: Optional[str] = None


class CampaignResponse(BaseModel):
    id: str
    templateId: str
    landingPageId: Optional[str]
    status: str
    createdAt: str
    stats: Dict[str, Any]


@router.post("/templates", response_model=EmailTemplate)
async def create_template(template: EmailTemplate) -> EmailTemplate:
    """Create email template"""
    template_id = secrets.token_hex(8)
    template.id = template_id
    
    template_file = TEMPLATES_DIR / f"{template_id}.json"
    template_file.write_text(template.model_dump_json(), encoding="utf-8")
    
    return template


@router.get("/templates", response_model=List[EmailTemplate])
async def list_templates() -> List[EmailTemplate]:
    """List all email templates"""
    templates = []
    for template_file in TEMPLATES_DIR.glob("*.json"):
        data = json.loads(template_file.read_text())
        templates.append(EmailTemplate(**data))
    return templates


@router.get("/templates/{template_id}", response_model=EmailTemplate)
async def get_template(template_id: str) -> EmailTemplate:
    """Get email template by ID"""
    template_file = TEMPLATES_DIR / f"{template_id}.json"
    if not template_file.exists():
        raise HTTPException(status_code=404, detail="Template not found")
    
    data = json.loads(template_file.read_text())
    return EmailTemplate(**data)


@router.post("/landing-pages", response_model=LandingPage)
async def create_landing_page(page: LandingPage) -> LandingPage:
    """Create landing page"""
    page_id = secrets.token_hex(8)
    page.id = page_id
    
    page_file = LANDING_DIR / f"{page_id}.json"
    page_file.write_text(page.model_dump_json(), encoding="utf-8")
    
    # Also save HTML file
    html_file = LANDING_DIR / f"{page_id}.html"
    html_file.write_text(page.html, encoding="utf-8")
    
    return page


@router.get("/landing-pages", response_model=List[LandingPage])
async def list_landing_pages() -> List[LandingPage]:
    """List all landing pages"""
    pages = []
    for page_file in LANDING_DIR.glob("*.json"):
        data = json.loads(page_file.read_text())
        pages.append(LandingPage(**data))
    return pages


@router.post("/campaigns", response_model=CampaignResponse)
async def create_campaign(request: CampaignRequest) -> CampaignResponse:
    """Create phishing campaign"""
    campaign_id = secrets.token_hex(8)
    
    campaign = {
        "id": campaign_id,
        "templateId": request.templateId,
        "landingPageId": request.landingPageId,
        "targetEmails": request.targetEmails,
        "status": "scheduled" if request.scheduledAt else "draft",
        "createdAt": datetime.utcnow().isoformat(),
        "scheduledAt": request.scheduledAt,
        "stats": {
            "sent": 0,
            "opened": 0,
            "clicked": 0,
            "submitted": 0,
        },
    }
    
    campaign_file = CAMPAIGNS_DIR / f"{campaign_id}.json"
    campaign_file.write_text(json.dumps(campaign, indent=2), encoding="utf-8")
    
    return CampaignResponse(**campaign)


@router.get("/campaigns", response_model=List[CampaignResponse])
async def list_campaigns() -> List[CampaignResponse]:
    """List all campaigns"""
    campaigns = []
    for campaign_file in CAMPAIGNS_DIR.glob("*.json"):
        data = json.loads(campaign_file.read_text())
        campaigns.append(CampaignResponse(**data))
    return campaigns


@router.get("/campaigns/{campaign_id}", response_model=CampaignResponse)
async def get_campaign(campaign_id: str) -> CampaignResponse:
    """Get campaign by ID"""
    campaign_file = CAMPAIGNS_DIR / f"{campaign_id}.json"
    if not campaign_file.exists():
        raise HTTPException(status_code=404, detail="Campaign not found")
    
    data = json.loads(campaign_file.read_text())
    return CampaignResponse(**data)


@router.post("/campaigns/{campaign_id}/track/{event}")
async def track_event(campaign_id: str, event: str):
    """Track campaign event (open, click, submit)"""
    campaign_file = CAMPAIGNS_DIR / f"{campaign_id}.json"
    if not campaign_file.exists():
        raise HTTPException(status_code=404, detail="Campaign not found")
    
    data = json.loads(campaign_file.read_text())
    
    if event in ["open", "click", "submit"]:
        data["stats"][f"{event}ed"] = data["stats"].get(f"{event}ed", 0) + 1
    
    campaign_file.write_text(json.dumps(data, indent=2), encoding="utf-8")
    
    return {"success": True, "event": event, "stats": data["stats"]}


@router.get("/campaigns/{campaign_id}/stats")
async def get_campaign_stats(campaign_id: str) -> Dict[str, Any]:
    """Get campaign statistics"""
    campaign_file = CAMPAIGNS_DIR / f"{campaign_id}.json"
    if not campaign_file.exists():
        raise HTTPException(status_code=404, detail="Campaign not found")
    
    data = json.loads(campaign_file.read_text())
    return data.get("stats", {})

