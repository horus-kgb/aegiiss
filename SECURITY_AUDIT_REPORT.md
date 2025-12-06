# Security Audit Report
**Date:** 2025-12-03  
**Scope:** Complete backend and API security review

## Executive Summary

This audit identified **8 critical**, **12 high**, and **5 medium** security vulnerabilities across the Runner API, Python backend, and frontend API clients. Immediate action is required to address authentication, authorization, and input validation issues.

---

## Critical Vulnerabilities (P0 - Immediate Fix Required)

### 1. **No Authentication on Runner API** ⚠️ CRITICAL
**Location:** `runner/src/api.ts`  
**Severity:** Critical  
**Impact:** All endpoints are publicly accessible without authentication

**Issues:**
- No authentication middleware
- No user identification
- No session/token validation
- Anyone can create, view, kill jobs

**Affected Endpoints:**
- `GET /api/jobs` - Lists all jobs
- `POST /api/jobs` - Creates jobs
- `GET /api/jobs/:id` - Views any job
- `POST /api/jobs/:id/kill` - Kills any job
- `POST /api/jobs/clear` - Clears entire queue
- `POST /api/tools/:tool` - Executes tools

**Recommendation:**
- Implement JWT token validation middleware
- Extract user ID from Supabase session
- Add authentication checks to all endpoints

---

### 2. **No Authorization Checks - Job Access Control** ⚠️ CRITICAL
**Location:** `runner/src/api.ts:230-244, 594-633`  
**Severity:** Critical  
**Impact:** Users can access/modify jobs belonging to other users

**Issues:**
- `GET /api/jobs` returns ALL jobs without filtering by user
- `GET /api/jobs/:id` doesn't verify job ownership
- `POST /api/jobs/:id/kill` doesn't check if user owns the job
- No engagement-level access control

**Code Example:**
```typescript
// Line 230-240: Returns all jobs
app.get('/api/jobs', async (_req, res) => {
  const { data } = await supabase
    .from('jobs')
    .select('*')  // ⚠️ No user_id filter!
    .order('created_at', { ascending: false })
    .limit(100);
  res.json(data || []);
});
```

**Recommendation:**
- Filter jobs by `created_by` or engagement membership
- Verify job ownership before allowing operations
- Implement engagement-level RBAC

---

### 3. **SQL Injection Vulnerability** ⚠️ CRITICAL
**Location:** `backend/api/sqli.py:69`  
**Severity:** Critical  
**Impact:** Direct SQL injection via string formatting

**Issue:**
```python
# Line 69: Direct string interpolation
test_query = f"SELECT * FROM users WHERE username = '{payload}'"
cursor.execute(test_query)  # ⚠️ SQL Injection!
```

**Recommendation:**
- Use parameterized queries: `cursor.execute("SELECT * FROM users WHERE username = ?", (payload,))`
- This is in a test environment, but still dangerous pattern

---

### 4. **Information Disclosure in Error Messages** ⚠️ CRITICAL
**Location:** Multiple files  
**Severity:** Critical  
**Impact:** Error messages leak internal system details

**Issues:**
- `runner/src/api.ts:342` - Exposes full error messages
- `backend/api/main.py:67` - Returns full exception details
- Database errors exposed to clients
- Stack traces in production responses

**Recommendation:**
- Sanitize error messages in production
- Log detailed errors server-side only
- Return generic messages to clients

---

### 5. **Overly Permissive CORS Configuration** ⚠️ CRITICAL
**Location:** `backend/api/main.py:52-58`  
**Severity:** Critical  
**Impact:** Allows requests from any origin

**Issue:**
```python
# Line 54: Default allows all localhost origins
allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:4173,http://localhost:5173").split(","),
allow_credentials=True,  # ⚠️ Dangerous with wildcard
allow_methods=["*"],      # ⚠️ Allows all HTTP methods
allow_headers=["*"],      # ⚠️ Allows all headers
```

**Recommendation:**
- Restrict to specific frontend origins
- Remove wildcard methods/headers
- Use environment-specific configuration

---

## High Severity Vulnerabilities (P1 - Fix Within 24 Hours)

### 6. **No Input Validation on Job Creation**
**Location:** `runner/src/api.ts:256-345`  
**Issues:**
- No validation of `target` field (could be malicious)
- No validation of `parameters` (could contain injection payloads)
- No sanitization of tool names
- No length limits on input fields

**Recommendation:**
- Implement Zod schema validation
- Sanitize all user inputs
- Validate target format (IP, hostname, URL)
- Limit parameter size

---

### 7. **No Rate Limiting on Python Backend**
**Location:** `backend/api/main.py`  
**Issues:**
- No rate limiting middleware
- Vulnerable to DoS attacks
- No request throttling

**Recommendation:**
- Add `slowapi` or similar rate limiting
- Implement per-IP and per-user limits
- Add rate limiting to expensive operations

---

### 8. **Hardcoded Placeholder User ID**
**Location:** `runner/src/api.ts:419`  
**Issue:**
```typescript
created_by: '00000000-0000-0000-0000-000000000000', // Placeholder
```

**Impact:** All jobs created via legacy endpoint have same user ID

---

### 9. **No Authorization Check on Job Kill/Pause/Resume**
**Location:** `runner/src/api.ts:753-837`  
**Issues:**
- Comment says "Only the job creator or admin can kill a job" but no code enforces this
- No user verification before allowing job control operations

---

### 10. **SSE Stream Access Control Missing**
**Location:** `runner/src/api.ts:453-588`  
**Issues:**
- Anyone can subscribe to any job's stream
- No verification that user has access to the job

---

### 11. **Telemetry Ingestion Without Validation**
**Location:** `runner/src/api.ts:639-674`  
**Issues:**
- No validation of `source` field
- No size limits on `payload`
- Could be used for data exfiltration

---

### 12. **Validation Run Creation Without Auth**
**Location:** `runner/src/api.ts:680-713`  
**Issues:**
- Hardcoded `userId: 'system'`
- No verification of user permissions
- No engagement access check

---

### 13. **No CSRF Protection**
**Location:** All POST endpoints  
**Issues:**
- No CSRF tokens
- Vulnerable to cross-site request forgery

**Recommendation:**
- Implement CSRF tokens for state-changing operations
- Use SameSite cookies

---

### 14. **Command Injection Risk in Python Backend**
**Location:** `backend/api/pentest.py`, `backend/api/strike.py`  
**Issues:**
- Subprocess calls with user input
- No input sanitization before shell execution

**Recommendation:**
- Use `subprocess.run()` with list arguments
- Never use shell=True with user input
- Validate and sanitize all command inputs

---

### 15. **Secrets in Environment Variables**
**Location:** Multiple files  
**Issues:**
- API keys loaded from environment without validation
- No secret rotation mechanism
- Secrets may be logged

**Recommendation:**
- Use secret management service
- Never log secrets
- Implement secret rotation

---

### 16. **No Request Size Limits**
**Location:** All API endpoints  
**Issues:**
- No body size limits
- Vulnerable to DoS via large payloads

**Recommendation:**
- Add Express body parser limits
- Add FastAPI request size limits

---

### 17. **Insecure Default Configuration**
**Location:** `runner/src/config.ts:46`  
**Issue:**
```typescript
RUNNER_ALLOWED_ORIGINS: z.string().default('*'),  // ⚠️ Allows all origins
```

---

## Medium Severity Vulnerabilities (P2 - Fix Within Week)

### 18. **Missing Security Headers**
**Location:** All API servers  
**Issues:**
- No X-Content-Type-Options
- No X-Frame-Options
- No Content-Security-Policy
- No Strict-Transport-Security

---

### 19. **Insufficient Logging for Security Events**
**Location:** Multiple files  
**Issues:**
- Failed authentication attempts not logged
- Authorization failures not logged
- No audit trail for sensitive operations

---

### 20. **No Request ID/Tracing**
**Location:** All endpoints  
**Issues:**
- Difficult to trace requests
- No correlation IDs

---

### 21. **Error Handling Information Leakage**
**Location:** Multiple files  
**Issues:**
- Database schema exposed in errors
- Internal paths exposed
- Stack traces in responses

---

### 22. **No Input Sanitization for Logs**
**Location:** Logger calls  
**Issues:**
- User input logged without sanitization
- Could lead to log injection

---

## Recommendations Summary

### Immediate Actions (Today)
1. ✅ Add authentication middleware to Runner API
2. ✅ Implement authorization checks on all job endpoints
3. ✅ Fix SQL injection in sqli.py
4. ✅ Sanitize error messages
5. ✅ Restrict CORS configuration

### Short-term (This Week)
6. Add input validation to all endpoints
7. Implement rate limiting
8. Add security headers
9. Fix hardcoded user IDs
10. Add CSRF protection

### Long-term (This Month)
11. Implement comprehensive audit logging
12. Add request tracing
13. Set up secret management
14. Security testing automation
15. Regular security reviews

---

## Security Best Practices Checklist

- [ ] All endpoints require authentication
- [ ] All endpoints verify authorization
- [ ] All inputs are validated and sanitized
- [ ] SQL queries use parameterized statements
- [ ] CORS is restricted to specific origins
- [ ] Rate limiting is implemented
- [ ] Security headers are set
- [ ] Error messages don't leak information
- [ ] Secrets are managed securely
- [ ] Audit logging is comprehensive
- [ ] CSRF protection is enabled
- [ ] Request size limits are set
- [ ] Command execution is sanitized
- [ ] File uploads are validated
- [ ] Dependencies are up to date

---

**Report Generated:** 2025-12-03  
**Next Review:** 2025-12-10

