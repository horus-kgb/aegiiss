# AEGIS Enterprise Real-Time & SOC/Hacker Guide

## 🎯 Overview

This document outlines how AEGIS can function as a **real-time enterprise platform** for both **Security Operations Centers (SOC)** and **Ethical Hackers/Penetration Testers**.

---

## 🔴 Current Real-Time Capabilities

### ✅ What's Already Working

1. **Supabase Real-Time Subscriptions**
   - Jobs table changes trigger instant UI updates
   - No page refresh needed
   - Automatic cache invalidation

2. **Smart Polling**
   - Active jobs: 1-second polling
   - Inactive jobs: 5-second polling
   - Reduces server load while maintaining responsiveness

3. **Live Log Streaming**
   - Auto-scrolling logs in JobMonitor
   - Real-time log updates as jobs execute
   - Visual indicators for running jobs

4. **SSE Endpoint (Available but Not Used)**
   - Runner has `/api/jobs/:id/stream` endpoint
   - Server-Sent Events for live updates
   - Can be integrated for even better real-time experience

---

## 🚀 Enhancing Real-Time Features

### 1. **WebSocket/SSE Integration for Live Logs**

**Current:** Polling every 1 second  
**Enhanced:** Direct WebSocket/SSE connection for instant log streaming

```typescript
// Enhanced useJobs hook with SSE
export const useJobLogs = (jobId: string) => {
  const [logs, setLogs] = useState<string[]>([]);
  
  useEffect(() => {
    if (!jobId) return;
    
    const runnerUrl = import.meta.env.VITE_RUNNER_URL;
    const eventSource = new EventSource(`${runnerUrl}/api/jobs/${jobId}/stream`);
    
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'log') {
        setLogs(prev => [...prev, data.message]);
      } else if (data.type === 'progress') {
        // Update progress in real-time
      }
    };
    
    return () => eventSource.close();
  }, [jobId]);
  
  return logs;
};
```

### 2. **Real-Time Dashboard Updates**

**For SOC Teams:**
- Live threat detection dashboard
- Real-time alert aggregation
- Active incident tracking
- Team collaboration features

**For Ethical Hackers:**
- Live engagement progress
- Real-time finding discovery
- Collaborative note-taking
- Evidence collection timeline

### 3. **Push Notifications**

- Browser notifications for critical findings
- Slack/Teams integration for alerts
- Email notifications for job completion
- Mobile app notifications (future)

---

## 🏢 Enterprise Features for SOC Teams

### 1. **Security Operations Center (SOC) Use Cases**

#### **A. Threat Detection & Monitoring**
- **Real-time log aggregation** from security tools
- **Automated alerting** for critical findings
- **Threat intelligence integration** (VirusTotal, AbuseIPDB)
- **SIEM integration** (Splunk, ELK, QRadar)

#### **B. Incident Response**
- **Automated playbook execution**
- **Evidence collection and chain of custody**
- **Timeline reconstruction**
- **Team collaboration tools**

#### **C. Compliance & Reporting**
- **Automated compliance reports** (SOC 2, ISO 27001)
- **Audit trail** for all actions
- **Regulatory compliance** tracking
- **Executive dashboards**

### 2. **Required Enterprise Enhancements**

#### **Multi-Tenancy (Phase 6)**
```sql
-- Organization isolation
ALTER TABLE projects ADD COLUMN org_id UUID REFERENCES orgs(id);
ALTER TABLE engagements ADD COLUMN org_id UUID REFERENCES orgs(id);
ALTER TABLE jobs ADD COLUMN org_id UUID REFERENCES orgs(id);

-- RLS policies with org_id
CREATE POLICY "Users can only access their org's data"
  ON public.jobs FOR SELECT
  USING (
    org_id IN (
      SELECT org_id FROM public.user_org_memberships 
      WHERE user_id = auth.uid()
    )
  );
```

#### **SIEM/SOAR Integration (Phase 4)**
```typescript
// SIEM connector example
export class SIEMConnector {
  async sendFinding(finding: Finding) {
    // Send to Splunk
    await this.splunkClient.send({
      index: 'security',
      source: 'aegis',
      sourcetype: 'security_finding',
      event: finding
    });
    
    // Send to QRadar
    await this.qradarClient.sendLog({
      category: 'Security Finding',
      severity: finding.severity,
      payload: finding
    });
  }
}
```

#### **Advanced Analytics (Phase 5)**
- **Time-to-detection metrics**
- **Threat trend analysis**
- **Finding heatmaps**
- **Compliance framework mappings** (OWASP, NIST, MITRE ATT&CK)

---

## 🔓 Enterprise Features for Ethical Hackers

### 1. **Penetration Testing Use Cases**

#### **A. Engagement Management**
- **Client project organization**
- **Scope definition and validation**
- **Authorization artifact management**
- **Timeline tracking**

#### **B. Evidence Collection**
- **Automated artifact storage**
- **Chain of custody tracking**
- **Evidence hash verification**
- **Secure artifact sharing with clients**

#### **C. Reporting**
- **Automated report generation**
- **Finding severity classification**
- **Remediation recommendations**
- **Executive summaries**

### 2. **Required Enhancements**

#### **Client Collaboration**
```typescript
// Client portal integration
export interface ClientPortal {
  // Share findings with clients
  shareFindings(engagementId: string, clientEmail: string): Promise<void>;
  
  // Client can view their engagement status
  getClientView(engagementId: string): Promise<EngagementStatus>;
  
  // Secure artifact download for clients
  generateClientDownloadLink(artifactId: string): Promise<string>;
}
```

#### **Advanced Reporting**
- **PDF report generation** with branding
- **Executive dashboards** for clients
- **Remediation tracking**
- **Vulnerability lifecycle management**

---

## 🔄 Real-Time Architecture Enhancements

### 1. **Current Architecture**

```
Frontend (React)
  ↓ Polling (1-5s)
Supabase Database
  ↓ Real-time subscriptions
PostgreSQL (with RLS)
```

### 2. **Enhanced Real-Time Architecture**

```
Frontend (React)
  ↓ WebSocket/SSE
Message Broker (Redis Pub/Sub)
  ↓
Tool Runner (Node.js)
  ↓
Docker Containers (Tools)
  ↓
Log Aggregator
  ↓
Supabase Database
  ↓ Real-time subscriptions
PostgreSQL (with RLS)
```

### 3. **Implementation Plan**

#### **Phase 1: SSE Integration** (Quick Win)
- Use existing `/api/jobs/:id/stream` endpoint
- Replace polling with EventSource
- Instant log updates

#### **Phase 2: WebSocket Upgrade** (Better Performance)
- Implement WebSocket server
- Bi-directional communication
- Lower latency than SSE

#### **Phase 3: Message Broker** (Enterprise Scale)
- Redis Pub/Sub for distributed systems
- Multiple runner instances
- Load balancing support

---

## 📊 Enterprise Dashboard Features

### **SOC Dashboard**
```
┌─────────────────────────────────────────────────┐
│  Real-Time Threat Dashboard                    │
├─────────────────────────────────────────────────┤
│  Active Incidents: 3                           │
│  Critical Findings: 12                          │
│  Tools Running: 5                               │
│  Team Members Active: 8                        │
├─────────────────────────────────────────────────┤
│  [Live Alert Feed]                              │
│  [Threat Map]                                   │
│  [Active Tools]                                 │
│  [Team Activity]                                │
└─────────────────────────────────────────────────┘
```

### **Ethical Hacker Dashboard**
```
┌─────────────────────────────────────────────────┐
│  Engagement Dashboard                          │
├─────────────────────────────────────────────────┤
│  Active Engagements: 4                         │
│  Findings Discovered: 47                        │
│  Tools Executed: 23                             │
│  Evidence Collected: 156 files                  │
├─────────────────────────────────────────────────┤
│  [Engagement Timeline]                          │
│  [Finding Severity Breakdown]                   │
│  [Tool Execution History]                       │
│  [Evidence Collection]                          │
└─────────────────────────────────────────────────┘
```

---

## 🔐 Enterprise Security Features

### **Already Implemented:**
- ✅ RBAC (Role-Based Access Control)
- ✅ Row-Level Security (RLS)
- ✅ Audit Logging
- ✅ Authorization Artifacts (HMAC-signed)
- ✅ Scope Validation
- ✅ Lab Mode Enforcement

### **Additional Enterprise Security:**

#### **1. Multi-Factor Authentication (MFA)**
```typescript
// Supabase supports MFA out of the box
await supabase.auth.mfa.enroll({
  factorType: 'totp'
});
```

#### **2. IP Whitelisting**
```sql
-- Add IP restrictions to profiles
ALTER TABLE profiles ADD COLUMN allowed_ips TEXT[];
CREATE POLICY "IP whitelist check"
  ON public.jobs FOR INSERT
  USING (
    current_setting('request.headers')::json->>'x-forwarded-for' 
    = ANY((SELECT allowed_ips FROM profiles WHERE user_id = auth.uid()))
  );
```

#### **3. Session Management**
- Session timeout policies
- Concurrent session limits
- Device fingerprinting
- Suspicious activity detection

---

## 📈 Scalability Considerations

### **Current Limitations:**
- Single runner instance
- Polling-based updates (not ideal for 1000+ jobs)
- No horizontal scaling

### **Enterprise Scaling:**

#### **1. Horizontal Scaling**
```yaml
# docker-compose.yml
services:
  runner-1:
    image: aegis/runner:latest
    environment:
      - WORKER_ID=1
  runner-2:
    image: aegis/runner:latest
    environment:
      - WORKER_ID=2
  redis:
    image: redis:7-alpine
  nginx:
    image: nginx:alpine
    # Load balancer for runners
```

#### **2. Database Optimization**
- Connection pooling (PgBouncer)
- Read replicas for analytics
- Partitioning for large tables
- Index optimization

#### **3. Caching Strategy**
- Redis for job status cache
- CDN for artifact delivery
- Browser caching for static assets

---

## 🔌 Integration Roadmap

### **Phase 1: Core Integrations** (Current)
- ✅ Supabase (Database, Auth, Storage)
- ✅ Docker (Container execution)
- ✅ BullMQ (Job queue)

### **Phase 2: Security Integrations** (Next)
- 🔄 SIEM connectors (Splunk, QRadar, ELK)
- 🔄 Threat intelligence (VirusTotal, AbuseIPDB)
- 🔄 Vulnerability databases (CVE, CWE)

### **Phase 3: Collaboration** (Future)
- 📅 Slack/Teams notifications
- 📅 Jira ticket creation
- 📅 Email notifications
- 📅 Client portal

### **Phase 4: Advanced Analytics** (Future)
- 📊 Custom dashboards
- 📊 ML-based threat detection
- 📊 Predictive analytics
- 📊 Compliance automation

---

## 🎯 Quick Wins for Enterprise Readiness

### **1. Enable SSE Streaming** (1-2 days)
- Use existing `/api/jobs/:id/stream` endpoint
- Replace polling with EventSource
- Instant real-time updates

### **2. Add Webhook Support** (2-3 days)
- Webhook configuration UI
- Event triggers (job completed, finding discovered)
- Integration with Slack, Teams, etc.

### **3. Enhanced Audit Logging** (1 day)
- Export audit logs
- Compliance report generation
- Search and filter capabilities

### **4. Multi-Tenancy** (1 week)
- Organization management
- RLS policies with org_id
- Team management

---

## 📋 Enterprise Checklist

### **SOC Requirements:**
- [x] Real-time job monitoring
- [x] Role-based access control
- [x] Audit logging
- [ ] SIEM integration
- [ ] Automated alerting
- [ ] Compliance reporting
- [ ] Multi-tenant support
- [ ] Team collaboration

### **Ethical Hacker Requirements:**
- [x] Engagement management
- [x] Scope validation
- [x] Authorization artifacts
- [x] Evidence collection
- [ ] Client portal
- [ ] Advanced reporting
- [ ] Remediation tracking
- [ ] Timeline reconstruction

---

## 🚀 Next Steps

1. **Immediate (This Week):**
   - Enable SSE streaming for logs
   - Add webhook support
   - Enhance audit log exports

2. **Short-term (This Month):**
   - Multi-tenancy implementation
   - SIEM connector framework
   - Advanced dashboard

3. **Long-term (This Quarter):**
   - Full SIEM integration
   - Client portal
   - ML-based threat detection
   - Mobile app

---

## 📚 Additional Resources

- [Supabase Real-Time Docs](https://supabase.com/docs/guides/realtime)
- [WebSocket Best Practices](https://www.websocket.org/echo.html)
- [Enterprise Security Patterns](https://owasp.org/www-project-enterprise-security-api/)
- [SOC 2 Compliance Guide](https://www.aicpa.org/interestareas/frc/assuranceadvisoryservices/aicpasoc2report.html)

---

**Last Updated:** January 2025  
**Status:** Production-Ready with Enhancement Roadmap

