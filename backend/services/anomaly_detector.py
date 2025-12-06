"""
Anomaly Detection Service

Real ML-based anomaly detection using scikit-learn.
"""

from __future__ import annotations

import re
import hashlib
from datetime import datetime
from typing import Any, Dict, List
import numpy as np

try:
    from sklearn.ensemble import IsolationForest
    from sklearn.feature_extraction.text import TfidfVectorizer
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False

from backend.utils.logging import get_logger

logger = get_logger(__name__)


class AnomalyDetectorService:
    """ML-based anomaly detection service"""
    
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=100) if SKLEARN_AVAILABLE else None
        self.model = IsolationForest(contamination=0.1, random_state=42) if SKLEARN_AVAILABLE else None
    
    async def detect_anomalies(
        self,
        logs: str,
        threshold: float = 0.7
    ) -> List[Dict[str, Any]]:
        """
        Detect anomalies in log data using ML.
        Falls back to pattern-based detection if ML unavailable.
        """
        if not logs.strip():
            return []
        
        try:
            if SKLEARN_AVAILABLE and len(logs) > 100:
                return await self._ml_detection(logs, threshold)
            else:
                return await self._pattern_detection(logs)
        except Exception as e:
            logger.error(f"Anomaly detection error: {e}", exc_info=True)
            return await self._pattern_detection(logs)
    
    async def _ml_detection(
        self,
        logs: str,
        threshold: float
    ) -> List[Dict[str, Any]]:
        """ML-based anomaly detection"""
        lines = logs.split("\n")
        if len(lines) < 10:
            return await self._pattern_detection(logs)
        
        # Vectorize log lines
        try:
            X = self.vectorizer.fit_transform(lines)
            # Fit model
            self.model.fit(X)
            # Predict anomalies
            predictions = self.model.predict(X)
            scores = self.model.score_samples(X)
            
            anomalies = []
            for i, (pred, score) in enumerate(zip(predictions, scores)):
                if pred == -1:  # Anomaly detected
                    anomaly_score = abs(score)
                    if anomaly_score >= threshold:
                        anomalies.append({
                            "id": hashlib.md5(f"{i}{lines[i]}".encode()).hexdigest()[:8],
                            "severity": self._score_to_severity(anomaly_score),
                            "pattern": lines[i][:100],
                            "explanation": f"ML-detected anomaly (score: {anomaly_score:.2f})",
                            "confidence": min(anomaly_score, 1.0),
                            "recommendations": self._get_recommendations(lines[i]),
                        })
            
            return anomalies[:20]  # Limit results
        except Exception as e:
            logger.warning(f"ML detection failed, using pattern: {e}")
            return await self._pattern_detection(logs)
    
    async def _pattern_detection(self, logs: str) -> List[Dict[str, Any]]:
        """Pattern-based anomaly detection (fallback)"""
        anomalies = []
        lines = logs.split("\n")
        
        # Pattern definitions
        patterns = [
            {
                "name": "Multiple Failed Logins",
                "pattern": r"(?i)(failed|denied|unauthorized).*login|authentication.*fail",
                "severity": "high",
                "threshold": 3,
            },
            {
                "name": "SQL Injection Attempt",
                "pattern": r"(?i)(union.*select|' or '1'='1|drop table|exec\(|xp_cmdshell)",
                "severity": "critical",
                "threshold": 1,
            },
            {
                "name": "XSS Attempt",
                "pattern": r"(?i)(<script|javascript:|onerror=|onload=)",
                "severity": "high",
                "threshold": 1,
            },
            {
                "name": "Privilege Escalation",
                "pattern": r"(?i)(sudo|su -|runas|elevate|privilege)",
                "severity": "medium",
                "threshold": 2,
            },
            {
                "name": "Unusual File Access",
                "pattern": r"(?i)(/etc/passwd|/etc/shadow|\.\./\.\./|directory traversal)",
                "severity": "high",
                "threshold": 1,
            },
        ]
        
        for pattern_def in patterns:
            matches = []
            for i, line in enumerate(lines):
                if re.search(pattern_def["pattern"], line):
                    matches.append((i, line))
            
            if len(matches) >= pattern_def["threshold"]:
                anomalies.append({
                    "id": hashlib.md5(f"{pattern_def['name']}{matches[0][0]}".encode()).hexdigest()[:8],
                    "severity": pattern_def["severity"],
                    "pattern": pattern_def["name"],
                    "explanation": f"Detected {len(matches)} occurrences of {pattern_def['name'].lower()}",
                    "confidence": min(len(matches) / 10.0, 1.0),
                    "recommendations": self._get_recommendations(pattern_def["name"]),
                })
        
        return anomalies
    
    def _score_to_severity(self, score: float) -> str:
        """Convert anomaly score to severity"""
        if score >= 0.9:
            return "critical"
        elif score >= 0.7:
            return "high"
        elif score >= 0.5:
            return "medium"
        else:
            return "low"
    
    def _get_recommendations(self, pattern: str) -> List[str]:
        """Get recommendations based on detected pattern"""
        recommendations = {
            "Multiple Failed Logins": [
                "Review authentication logs",
                "Check for brute force attempts",
                "Consider implementing rate limiting",
                "Review account lockout policies",
            ],
            "SQL Injection Attempt": [
                "Review application code for SQL injection vulnerabilities",
                "Use parameterized queries",
                "Implement input validation",
                "Run SQL injection scanner",
            ],
            "XSS Attempt": [
                "Review web application for XSS vulnerabilities",
                "Implement Content Security Policy",
                "Sanitize user input",
                "Run XSS scanner",
            ],
            "Privilege Escalation": [
                "Review user permissions",
                "Check for privilege escalation attempts",
                "Audit sudo/su usage",
                "Review access control policies",
            ],
            "Unusual File Access": [
                "Review file access logs",
                "Check for directory traversal attempts",
                "Verify file permissions",
                "Review system integrity",
            ],
        }
        
        return recommendations.get(pattern, [
            "Review logs for suspicious activity",
            "Check system integrity",
            "Run security scan",
        ])

