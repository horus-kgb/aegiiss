# Real Tool Execution Implementation Guide

This document describes the implementation of **real tool execution** in AEGIS, including all safety controls, authorization requirements, and operational procedures.

## Overview

AEGIS now supports executing real security tools (Nmap, Nuclei, SQLMap, Suricata, Zeek, osquery, Trivy) in isolated Docker containers with comprehensive safety controls.

## Safety Features Implemented

### 1. Authorization Artifacts

**Required for**: All destructive tools (`destructive: true`) and tools requiring lab mode (`requires_lab_mode: true`)

**Process**:
1. Before executing a destructive tool, the system verifies a signed authorization artifact exists
2. Authorization artifact includes:
   - HMAC signature (prevents tampering)
   - Allowed targets (IPs, hostnames, CIDR ranges)
   - Time window (validity period)
   - Approver user ID
   - Optional: Specific tools allowed

**Creating Authorization Artifact**:
```typescript
import { createAuthorizationArtifact } from './authorization/artifact.js';

const artifactId = await createAuthorizationArtifact(
  engagementId,
  approverUserId,
  ['192.168.1.0/24', 'example.com'], // Allowed targets
  new Date(), // Start time
  new Date(Date.now() + 24 * 60 * 60 * 1000), // End time (24 hours)
  null, // Allowed tools (null = all)
  null, // Consent file path
  secretKey
);
```

### 2. Network Isolation

- **Per-engagement Docker networks**: Each engagement gets its own isolated Docker network
- **No egress by default**: Containers cannot access external networks unless explicitly enabled
- **Egress control**: Requires admin role + dual approval (manual operator action)

**Implementation**:
- Network name: `aegis-engagement-{engagementId}`
- Network mode: `bridge` (internal) or `none` (completely isolated)
- Subnet: Deterministic 172.x.0.0/24 based on engagement ID hash

### 3. Resource Limits

Every container execution enforces:
- **CPU**: Configurable (default: 0.5 cores)
- **Memory**: Configurable (default: 512MB)
- **PIDs**: Maximum 100 processes
- **Timeout**: Configurable (default: 15 minutes)
- **Read-only root filesystem**: Prevents writes to container filesystem
- **Capability dropping**: All capabilities dropped by default
- **No new privileges**: Prevents privilege escalation

### 4. Lab Mode Enforcement

Tools with `requires_lab_mode: true` will only execute if:
- `engagement.lab_mode === true`
- Valid authorization artifact exists
- Target is within allowed scope

### 5. RBAC (Role-Based Access Control)

- **Red/Purple/Admin**: Can submit offensive runs
- **Blue/Viewer**: Cannot submit offensive runs
- Checked server-side before job queuing

## Tool Manifests

All tools are defined in `tools/*.yaml` with:

```yaml
name: tool-name
image: docker-image:tag
command: ["command", "args"]
parameters:
  - name: param_name
    type: string
    required: true
output:
  - path: /out/output.json
    type: json
    parser: tool-name
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 900
```

### Available Tools

1. **Nmap** (`tools/nmap.yaml`)
   - Network port scanner
   - Non-destructive, no lab mode required

2. **Nuclei** (`tools/nuclei.yaml`)
   - Vulnerability scanner
   - Non-destructive, no lab mode required

3. **SQLMap** (`tools/sqlmap.yaml`)
   - SQL injection tool
   - **Destructive, requires lab mode**

4. **Suricata** (`tools/suricata.yaml`)
   - IDS/IPS
   - Non-destructive, no lab mode required

5. **Zeek** (`tools/zeek.yaml`)
   - Network analysis
   - Non-destructive, no lab mode required

6. **osquery** (`tools/osquery.yaml`)
   - Endpoint querying
   - Non-destructive, no lab mode required

7. **Trivy** (`tools/trivy.yaml`)
   - Container/image scanning
   - Non-destructive, no lab mode required

## API Endpoints

### POST /api/jobs
Create and queue a job for execution.

**Request**:
```json
{
  "jobId": "uuid",
  "engagementId": "uuid",
  "toolName": "nmap",
  "target": "192.168.1.1",
  "parameters": {
    "ports": "80,443",
    "scan_type": "-sV"
  }
}
```

**Validations**:
- Tool manifest exists
- Engagement lab_mode if tool requires it
- Authorization artifact for destructive tools
- Target in engagement scope

### POST /api/jobs/:id/kill
Kill a running job and stop its container.

**Response**:
```json
{
  "success": true,
  "message": "Job killed successfully"
}
```

### POST /api/authorization/verify
Verify authorization artifact validity.

**Request**:
```json
{
  "engagementId": "uuid",
  "target": "192.168.1.1",
  "toolName": "sqlmap"
}
```

**Response**:
```json
{
  "valid": true,
  "artifact": {
    "id": "uuid",
    "allowed_targets": ["192.168.1.0/24"],
    "time_window": {
      "start": "2025-01-16T00:00:00Z",
      "end": "2025-01-17T00:00:00Z"
    }
  }
}
```

## Parsers

Real parsers extract findings from tool outputs:

- **Nmap**: Parses XML to find open ports, services, version info
- **Nuclei**: Parses JSON lines to extract vulnerabilities
- **SQLMap**: Detects SQL injection and data extraction
- **Suricata**: Parses EVE JSON alerts
- **Zeek**: Analyzes TSV log files
- **osquery**: Processes JSON query results
- **Trivy**: Extracts CVEs and vulnerabilities

## Operational Checklist

### Before Running Live Tools

1. **Legal Authorization**
   - [ ] Obtain written authorization for target scope
   - [ ] Verify engagement scope is accurate
   - [ ] Confirm lab_mode is appropriate for tools

2. **Network Isolation**
   - [ ] Verify Docker networking is isolated
   - [ ] Confirm no egress unless explicitly approved
   - [ ] Test network isolation in non-production first

3. **Authorization Artifacts**
   - [ ] Create authorization artifact for engagement
   - [ ] Verify HMAC secret is secure (32+ characters)
   - [ ] Set appropriate time window
   - [ ] Include all allowed targets

4. **Resource Limits**
   - [ ] Review CPU/memory limits per tool
   - [ ] Set appropriate timeouts
   - [ ] Monitor container resource usage

5. **Monitoring**
   - [ ] Enable audit logging
   - [ ] Set up alerts for job failures
   - [ ] Monitor for unauthorized access attempts

### Enabling Egress (Admin Only)

**WARNING**: Egress allows containers to access external networks. This should only be enabled with:
- Dual admin approval
- Explicit justification
- Limited time window
- Audit logging

**Process** (not implemented via API - manual operator action):
1. Admin updates database to set `allow_egress: true` for engagement
2. Second admin approves in audit log
3. Containers for that engagement can access external networks
4. Egress is automatically disabled after time window

### Environment Variables

Required for Tool Runner:

```bash
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Docker
DOCKER_SOCKET_PATH=/var/run/docker.sock

# Authorization (REQUIRED)
ORG_SECRET_KEY=your-32-character-minimum-secret-key

# Storage
SUPABASE_STORAGE_BUCKET=artifacts

# Worker
WORKER_CONCURRENCY=5
JOB_TIMEOUT_MS=900000
```

## Testing

### Unit Tests

```bash
cd runner
npm test
```

Tests cover:
- Authorization artifact verification
- Parameter validation
- Security checks
- Parser correctness

### Integration Tests

```bash
# Requires Docker and Redis
docker-compose up -d redis
npm run test:integration
```

## Limitations & Notes

1. **Metasploit**: Not included by default. Requires explicit license and approval.

2. **Artifact Extraction**: Currently uses helper containers to read from volumes. In production, consider direct volume mounting or API.

3. **Egress Control**: Currently disabled by default. Enabling requires manual database changes and audit logging.

4. **Sigma Rules**: Detection validation uses Sigma rules but transpiler is basic. Full Elastic/Splunk integration requires additional work.

5. **Network Isolation**: Per-engagement networks are created automatically. Cleanup on engagement completion should be implemented.

## Security Considerations

1. **HMAC Secret**: Must be at least 32 characters. Store securely (env var, secret manager).

2. **Service Role Key**: Tool Runner uses Supabase service role key (bypasses RLS). Protect this key.

3. **Docker Socket**: Tool Runner requires Docker socket access. Run with minimal privileges.

4. **Audit Logs**: Immutable logs with action_hash (HMAC) for integrity verification.

5. **No Shell Injection**: All commands come from validated manifests, not user input.

## Next Steps

1. **Egress Approval UI**: Build admin UI for egress approval workflow
2. **Consent File Upload**: Add UI for uploading engagement authorization PDFs
3. **Network Cleanup**: Auto-cleanup engagement networks after completion
4. **Enhanced Monitoring**: Prometheus metrics, Grafana dashboards
5. **K8s Support**: Document Kubernetes deployment with network policies

## Support

For issues or questions:
- Review audit logs: `SELECT * FROM audit_logs WHERE action = 'job_created' ORDER BY created_at DESC;`
- Check job logs: `SELECT logs FROM jobs WHERE id = 'job-id';`
- Verify authorization: `SELECT * FROM authorization_artifacts WHERE engagement_id = 'engagement-id';`

