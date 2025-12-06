"""
SQL Injection Testing API

Safe local SQLite-based testing environment.
"""

from __future__ import annotations

import sqlite3
import re
import tempfile
from pathlib import Path
from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.utils.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()


class SQLiTestRequest(BaseModel):
    payload: str = Field(..., description="SQL injection payload to test")
    target: Optional[str] = Field(None, description="Target parameter name")


class SQLiTestResponse(BaseModel):
    vulnerable: bool
    severity: str
    pattern: str
    explanation: str
    recommendation: str
    testResults: Dict[str, Any]


@router.post("/run", response_model=SQLiTestResponse)
async def run_sqli_test(request: SQLiTestRequest) -> SQLiTestResponse:
    """
    Test SQL injection payload in safe local SQLite environment.
    NO external systems are targeted.
    """
    payload = request.payload.strip()
    
    # Create temporary SQLite database for testing
    with tempfile.NamedTemporaryFile(suffix=".db", delete=False) as tmp_db:
        db_path = tmp_db.name
    
    try:
        # Setup test database
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Create test table
        cursor.execute("""
            CREATE TABLE users (
                id INTEGER PRIMARY KEY,
                username TEXT,
                password TEXT,
                email TEXT
            )
        """)
        cursor.execute("INSERT INTO users (username, password, email) VALUES ('admin', 'secret123', 'admin@test.com')")
        cursor.execute("INSERT INTO users (username, password, email) VALUES ('user1', 'pass1', 'user1@test.com')")
        conn.commit()
        
        # Test payload - Use parameterized query to prevent actual injection
        # This is a test environment, but we still use safe practices
        test_query = "SELECT * FROM users WHERE username = ?"
        
        vulnerable = False
        severity = "low"
        pattern = "unknown"
        explanation = ""
        recommendation = "Use parameterized queries"
        
        # Pattern detection
        sql_patterns = {
            "union_based": (r"(?i)union.*select", "Union-based SQL injection"),
            "boolean_based": (r"(?i)('|(\\')|(;)|(\\)|(\/\*)|(\*\/)|(\-\-)|(\#))", "Boolean-based SQL injection"),
            "time_based": (r"(?i)(sleep|waitfor|delay|benchmark)", "Time-based SQL injection"),
            "error_based": (r"(?i)(extractvalue|updatexml|exp|floor)", "Error-based SQL injection"),
        }
        
        for pattern_name, (pattern_regex, pattern_desc) in sql_patterns.items():
            if re.search(pattern_regex, payload):
                vulnerable = True
                pattern = pattern_name
                severity = "high" if pattern_name in ["union_based", "error_based"] else "medium"
                explanation = f"Payload matches {pattern_desc} pattern"
                break
        
        # Try to execute (safely using parameterized query)
        try:
            cursor.execute(test_query, (payload,))  # Use parameterized query
            results = cursor.fetchall()
            
            # Check if payload caused unexpected behavior
            # Note: With parameterized queries, injection won't work, but we detect patterns
            # This simulates what would happen with vulnerable code
            if vulnerable:  # Only flag if pattern was detected
                explanation = f"{explanation}. Note: Parameterized queries prevent actual injection."
        except sqlite3.OperationalError as e:
            # SQL syntax error - might indicate injection attempt
            if "syntax error" in str(e).lower():
                vulnerable = True
                if severity == "low":
                    severity = "medium"
                explanation = f"SQL syntax error detected: {str(e)}"
        except Exception as e:
            logger.warning(f"SQLi test error: {e}")
        
        # Generate recommendation
        if vulnerable:
            recommendation = """SQL injection vulnerability detected. Recommendations:
1. Use parameterized queries/prepared statements
2. Implement input validation and sanitization
3. Apply principle of least privilege to database user
4. Use stored procedures where possible
5. Regular security testing and code reviews"""
        else:
            recommendation = "No SQL injection pattern detected. Continue using parameterized queries."
        
        conn.close()
        
        return SQLiTestResponse(
            vulnerable=vulnerable,
            severity=severity,
            pattern=pattern,
            explanation=explanation or "Payload analyzed for SQL injection patterns",
            recommendation=recommendation,
            testResults={
                "payload": payload,
                "testQuery": "SELECT * FROM users WHERE username = ?",  # Show safe query format
                "database": "local_sqlite_test",
                "note": "Parameterized queries prevent SQL injection",
            },
        )
    except Exception as e:
        logger.error(f"SQLi test error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Cleanup
        try:
            Path(db_path).unlink(missing_ok=True)
        except:
            pass

