"""
AI Service - Real LLM Integration

Supports OpenAI, local models, or fallback system.
"""

from __future__ import annotations

import os
import json
import hashlib
from datetime import datetime
from typing import Any, Dict, List, Optional

from backend.utils.logging import get_logger

logger = get_logger(__name__)


class AIService:
    """AI Security Copilot Service"""
    
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY")
        self.model = os.getenv("AI_MODEL", "gpt-4")
        self.use_openai = bool(self.api_key)
        
    async def get_copilot_response(
        self,
        message: str,
        context: Dict[str, Any] = None
    ) -> Dict[str, Any]:
        """
        Get AI response for security questions.
        Uses real LLM or intelligent fallback.
        """
        if context is None:
            context = {}
        
        # Build context prompt
        context_str = ""
        if context.get("logs"):
            context_str += f"\n\nSecurity Logs:\n{context['logs'][:1000]}"
        if context.get("alerts"):
            context_str += f"\n\nAlerts: {json.dumps(context['alerts'], indent=2)}"
        if context.get("scanResults"):
            context_str += f"\n\nScan Results: {json.dumps(context['scanResults'], indent=2)}"
        
        prompt = f"""You are an AI Security Copilot for the AEGIS cybersecurity platform.
Your role is to help security analysts understand logs, alerts, and scan results.

User Question: {message}
{context_str}

Provide a helpful, accurate response focused on cybersecurity best practices.
If analyzing logs or alerts, explain what they mean and suggest actions.
"""
        
        try:
            if self.use_openai:
                return await self._call_openai(prompt)
            else:
                return await self._fallback_response(message, context)
        except Exception as e:
            logger.error(f"AI service error: {e}", exc_info=True)
            return await self._fallback_response(message, context)
    
    async def _call_openai(self, prompt: str) -> Dict[str, Any]:
        """Call OpenAI API"""
        try:
            import openai
            
            client = openai.AsyncOpenAI(api_key=self.api_key)
            response = await client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a cybersecurity expert assistant."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=1000,
            )
            
            content = response.choices[0].message.content
            
            return {
                "id": hashlib.md5(f"{datetime.utcnow()}{prompt}".encode()).hexdigest(),
                "content": content,
                "suggestions": self._extract_suggestions(content),
                "relatedTools": self._extract_tools(content),
            }
        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            raise
    
    async def _fallback_response(
        self,
        message: str,
        context: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Intelligent fallback when LLM unavailable"""
        message_lower = message.lower()
        
        # Pattern-based responses
        if any(word in message_lower for word in ["sql", "injection", "sqli"]):
            content = """SQL injection is a code injection technique that exploits security vulnerabilities in an application's database layer.

**Detection:**
- Look for SQL keywords in user input (SELECT, UNION, DROP, etc.)
- Check for special characters (', ;, --, /*)
- Monitor for unusual database errors

**Prevention:**
- Use parameterized queries/prepared statements
- Input validation and sanitization
- Least privilege database access
- Regular security testing

**Related Tools:** SQL Injection Analyzer, Nmap, Nuclei"""
        
        elif any(word in message_lower for word in ["xss", "cross-site", "scripting"]):
            content = """Cross-Site Scripting (XSS) allows attackers to inject malicious scripts into web pages.

**Types:**
- Reflected XSS: Script reflected in response
- Stored XSS: Script stored in database
- DOM-based XSS: Client-side manipulation

**Prevention:**
- Output encoding/escaping
- Content Security Policy (CSP)
- Input validation
- Regular security audits

**Related Tools:** Nuclei, Burp Suite, OWASP ZAP"""
        
        elif any(word in message_lower for word in ["log", "anomaly", "suspicious"]):
            content = """Security log analysis helps identify threats and anomalies.

**Key Indicators:**
- Multiple failed login attempts
- Unusual file access patterns
- Network traffic anomalies
- Privilege escalation attempts

**Analysis Steps:**
1. Review authentication logs
2. Check file access logs
3. Analyze network traffic
4. Correlate events across systems

**Related Tools:** Anomaly Detector, Zeek, Suricata, Log Analysis"""
        
        else:
            content = f"""I can help you with security analysis, log interpretation, and threat detection.

**Your question:** {message}

**I can assist with:**
- Explaining security logs and alerts
- Interpreting scan results
- Providing security best practices
- Guiding tool usage
- Threat analysis

**Related Tools:** Guardian, Strike, Forensics, Threat Intel

Would you like me to analyze specific logs, alerts, or scan results?"""
        
        return {
            "id": hashlib.md5(f"{datetime.utcnow()}{message}".encode()).hexdigest(),
            "content": content,
            "suggestions": [
                "Review security logs",
                "Check threat intelligence",
                "Run vulnerability scan",
            ],
            "relatedTools": ["Guardian", "Strike", "Forensics"],
        }
    
    def _extract_suggestions(self, content: str) -> List[str]:
        """Extract action suggestions from AI response"""
        suggestions = []
        lines = content.split("\n")
        for line in lines:
            if any(marker in line.lower() for marker in ["suggest", "recommend", "should", "consider"]):
                suggestions.append(line.strip("- •").strip())
        return suggestions[:3] if suggestions else []
    
    def _extract_tools(self, content: str) -> List[str]:
        """Extract mentioned tools from AI response"""
        tools = ["Guardian", "Strike", "Forensics", "Nmap", "Nuclei", "Zeek"]
        mentioned = [tool for tool in tools if tool.lower() in content.lower()]
        return mentioned[:3] if mentioned else ["Guardian", "Strike"]

