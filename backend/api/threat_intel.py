"""
Threat Intelligence API Endpoints

Real integrations with VirusTotal, AbuseIPDB, IP-API, OTX.
"""

from __future__ import annotations

import os
from typing import Any, Dict, List, Optional

import httpx
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from backend.utils.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()

# API Keys (from environment)
VIRUSTOTAL_API_KEY = os.getenv("VIRUSTOTAL_API_KEY")
ABUSEIPDB_API_KEY = os.getenv("ABUSEIPDB_API_KEY")
OTX_API_KEY = os.getenv("OTX_API_KEY")


# Request/Response Models
class IPReputationRequest(BaseModel):
    ip: str = Field(..., description="IP address to check")


class IPReputationResponse(BaseModel):
    ip: str
    reputation: str
    score: float
    sources: List[str]
    country: Optional[str] = None
    asn: Optional[str] = None
    lastSeen: Optional[str] = None
    details: Optional[Dict[str, Any]] = None


class IOCLookupRequest(BaseModel):
    ioc: str = Field(..., description="Indicator of Compromise (hash, URL, domain, IP)")
    iocType: Optional[str] = Field(None, description="Type: hash, url, domain, ip")


class IOCMatch(BaseModel):
    source: str
    description: str
    firstSeen: Optional[str] = None
    lastSeen: Optional[str] = None


class IOCLookupResponse(BaseModel):
    type: str
    value: str
    threatLevel: str
    matches: List[IOCMatch]


class GeoIPResponse(BaseModel):
    ip: str
    country: str
    countryCode: str
    city: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    asn: Optional[str] = None
    isp: Optional[str] = None


@router.post("/ip", response_model=IPReputationResponse)
async def check_ip_reputation(request: IPReputationRequest) -> IPReputationResponse:
    """
    Check IP reputation across multiple sources.
    Integrates with VirusTotal, AbuseIPDB, and OTX.
    """
    ip = request.ip
    sources = []
    reputation_scores = []
    details = {}
    
    # AbuseIPDB
    if ABUSEIPDB_API_KEY:
        try:
            abuse_result = await _check_abuseipdb(ip)
            if abuse_result:
                sources.append("AbuseIPDB")
                reputation_scores.append(abuse_result.get("abuseConfidenceScore", 0))
                details["abuseipdb"] = abuse_result
        except Exception as e:
            logger.warning(f"AbuseIPDB check failed: {e}")
    
    # VirusTotal
    if VIRUSTOTAL_API_KEY:
        try:
            vt_result = await _check_virustotal_ip(ip)
            if vt_result:
                sources.append("VirusTotal")
                malicious = vt_result.get("data", {}).get("attributes", {}).get("last_analysis_stats", {}).get("malicious", 0)
                reputation_scores.append(min(malicious * 10, 100))
                details["virustotal"] = vt_result
        except Exception as e:
            logger.warning(f"VirusTotal check failed: {e}")
    
    # OTX
    if OTX_API_KEY:
        try:
            otx_result = await _check_otx_ip(ip)
            if otx_result:
                sources.append("AlienVault OTX")
                details["otx"] = otx_result
        except Exception as e:
            logger.warning(f"OTX check failed: {e}")
    
    # IP-API for GeoIP
    geo_data = await _get_geoip(ip)
    
    # Calculate overall reputation
    if reputation_scores:
        avg_score = sum(reputation_scores) / len(reputation_scores)
    else:
        avg_score = 0
    
    if avg_score >= 70:
        reputation = "malicious"
    elif avg_score >= 40:
        reputation = "suspicious"
    elif avg_score >= 10:
        reputation = "low_risk"
    else:
        reputation = "clean"
    
    return IPReputationResponse(
        ip=ip,
        reputation=reputation,
        score=avg_score,
        sources=sources if sources else ["IP-API"],
        country=geo_data.get("country"),
        asn=geo_data.get("asn"),
        details=details if details else None,
    )


@router.post("/ioc", response_model=IOCLookupResponse)
async def lookup_ioc(request: IOCLookupRequest) -> IOCLookupResponse:
    """
    Lookup Indicator of Compromise.
    Supports hashes, URLs, domains, IPs.
    """
    ioc = request.ioc.strip()
    ioc_type = request.iocType or _detect_ioc_type(ioc)
    
    matches = []
    threat_level = "low"
    
    # VirusTotal lookup
    if VIRUSTOTAL_API_KEY:
        try:
            if ioc_type == "hash":
                vt_result = await _check_virustotal_hash(ioc)
            elif ioc_type == "url":
                vt_result = await _check_virustotal_url(ioc)
            elif ioc_type == "domain":
                vt_result = await _check_virustotal_domain(ioc)
            else:
                vt_result = await _check_virustotal_ip(ioc)
            
            if vt_result:
                stats = vt_result.get("data", {}).get("attributes", {}).get("last_analysis_stats", {})
                malicious = stats.get("malicious", 0)
                
                if malicious > 0:
                    matches.append(IOCMatch(
                        source="VirusTotal",
                        description=f"Detected by {malicious} security vendors",
                        lastSeen=vt_result.get("data", {}).get("attributes", {}).get("last_analysis_date"),
                    ))
                    
                    if malicious >= 10:
                        threat_level = "critical"
                    elif malicious >= 5:
                        threat_level = "high"
                    elif malicious >= 2:
                        threat_level = "medium"
        except Exception as e:
            logger.warning(f"VirusTotal IOC lookup failed: {e}")
    
    # OTX lookup
    if OTX_API_KEY:
        try:
            otx_result = await _check_otx_ioc(ioc, ioc_type)
            if otx_result and otx_result.get("pulse_info", {}).get("count", 0) > 0:
                matches.append(IOCMatch(
                    source="AlienVault OTX",
                    description=f"Found in {otx_result['pulse_info']['count']} threat intelligence pulses",
                ))
                if threat_level == "low":
                    threat_level = "medium"
        except Exception as e:
            logger.warning(f"OTX IOC lookup failed: {e}")
    
    return IOCLookupResponse(
        type=ioc_type,
        value=ioc,
        threatLevel=threat_level,
        matches=matches if matches else [
            IOCMatch(
                source="AEGIS",
                description="No matches found in threat intelligence sources",
            )
        ],
    )


@router.get("/geoip/{ip}", response_model=GeoIPResponse)
async def get_geoip(ip: str) -> GeoIPResponse:
    """Get GeoIP information for an IP address"""
    geo_data = await _get_geoip(ip)
    
    return GeoIPResponse(
        ip=ip,
        country=geo_data.get("country", "Unknown"),
        countryCode=geo_data.get("countryCode", ""),
        city=geo_data.get("city"),
        latitude=geo_data.get("lat"),
        longitude=geo_data.get("lon"),
        asn=geo_data.get("as"),
        isp=geo_data.get("isp"),
    )


@router.get("/feeds")
async def list_threat_feeds():
    """List available threat intelligence feeds"""
    # Return list of configured feeds
    feeds = [
        {
            "id": "abuseipdb",
            "name": "AbuseIPDB",
            "enabled": bool(ABUSEIPDB_API_KEY),
            "type": "ip_reputation",
        },
        {
            "id": "virustotal",
            "name": "VirusTotal",
            "enabled": bool(VIRUSTOTAL_API_KEY),
            "type": "ioc_lookup",
        },
        {
            "id": "otx",
            "name": "AlienVault OTX",
            "enabled": bool(OTX_API_KEY),
            "type": "threat_intel",
        },
    ]
    return {"feeds": feeds}


# Helper functions
async def _check_abuseipdb(ip: str) -> Optional[Dict[str, Any]]:
    """Check IP with AbuseIPDB"""
    if not ABUSEIPDB_API_KEY:
        return None
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            "https://api.abuseipdb.com/api/v2/check",
            params={"ipAddress": ip, "maxAgeInDays": 90},
            headers={"Key": ABUSEIPDB_API_KEY, "Accept": "application/json"},
            timeout=10.0,
        )
        if response.status_code == 200:
            data = response.json()
            return data.get("data", {})
    return None


async def _check_virustotal_ip(ip: str) -> Optional[Dict[str, Any]]:
    """Check IP with VirusTotal"""
    if not VIRUSTOTAL_API_KEY:
        return None
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"https://www.virustotal.com/api/v3/ip_addresses/{ip}",
            headers={"x-apikey": VIRUSTOTAL_API_KEY},
            timeout=10.0,
        )
        if response.status_code == 200:
            return response.json()
    return None


async def _check_virustotal_hash(hash: str) -> Optional[Dict[str, Any]]:
    """Check hash with VirusTotal"""
    if not VIRUSTOTAL_API_KEY:
        return None
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"https://www.virustotal.com/api/v3/files/{hash}",
            headers={"x-apikey": VIRUSTOTAL_API_KEY},
            timeout=10.0,
        )
        if response.status_code == 200:
            return response.json()
    return None


async def _check_virustotal_url(url: str) -> Optional[Dict[str, Any]]:
    """Check URL with VirusTotal"""
    if not VIRUSTOTAL_API_KEY:
        return None
    
    import base64
    url_id = base64.urlsafe_b64encode(url.encode()).decode().strip("=")
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"https://www.virustotal.com/api/v3/urls/{url_id}",
            headers={"x-apikey": VIRUSTOTAL_API_KEY},
            timeout=10.0,
        )
        if response.status_code == 200:
            return response.json()
    return None


async def _check_virustotal_domain(domain: str) -> Optional[Dict[str, Any]]:
    """Check domain with VirusTotal"""
    if not VIRUSTOTAL_API_KEY:
        return None
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"https://www.virustotal.com/api/v3/domains/{domain}",
            headers={"x-apikey": VIRUSTOTAL_API_KEY},
            timeout=10.0,
        )
        if response.status_code == 200:
            return response.json()
    return None


async def _check_otx_ip(ip: str) -> Optional[Dict[str, Any]]:
    """Check IP with AlienVault OTX"""
    if not OTX_API_KEY:
        return None
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"https://otx.alienvault.com/api/v1/indicators/IPv4/{ip}/general",
            headers={"X-OTX-API-KEY": OTX_API_KEY},
            timeout=10.0,
        )
        if response.status_code == 200:
            return response.json()
    return None


async def _check_otx_ioc(ioc: str, ioc_type: str) -> Optional[Dict[str, Any]]:
    """Check IOC with OTX"""
    if not OTX_API_KEY:
        return None
    
    endpoint_map = {
        "hash": "file",
        "url": "url",
        "domain": "domain",
        "ip": "IPv4",
    }
    endpoint = endpoint_map.get(ioc_type, "IPv4")
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"https://otx.alienvault.com/api/v1/indicators/{endpoint}/{ioc}/general",
            headers={"X-OTX-API-KEY": OTX_API_KEY},
            timeout=10.0,
        )
        if response.status_code == 200:
            return response.json()
    return None


async def _get_geoip(ip: str) -> Dict[str, Any]:
    """Get GeoIP data from IP-API"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"http://ip-api.com/json/{ip}",
                params={"fields": "status,message,country,countryCode,city,lat,lon,as,isp"},
                timeout=5.0,
            )
            if response.status_code == 200:
                data = response.json()
                if data.get("status") == "success":
                    return {
                        "country": data.get("country"),
                        "countryCode": data.get("countryCode"),
                        "city": data.get("city"),
                        "lat": data.get("lat"),
                        "lon": data.get("lon"),
                        "asn": data.get("as"),
                        "isp": data.get("isp"),
                    }
    except Exception as e:
        logger.warning(f"GeoIP lookup failed: {e}")
    
    return {}


def _detect_ioc_type(ioc: str) -> str:
    """Detect IOC type from value"""
    import re
    
    # Hash detection
    if re.match(r"^[a-fA-F0-9]{32}$", ioc):  # MD5
        return "hash"
    if re.match(r"^[a-fA-F0-9]{40}$", ioc):  # SHA1
        return "hash"
    if re.match(r"^[a-fA-F0-9]{64}$", ioc):  # SHA256
        return "hash"
    
    # IP detection
    if re.match(r"^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$", ioc):
        return "ip"
    
    # URL detection
    if ioc.startswith("http://") or ioc.startswith("https://"):
        return "url"
    
    # Domain detection
    if re.match(r"^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$", ioc):
        return "domain"
    
    return "unknown"

