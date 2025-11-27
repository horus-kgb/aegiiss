# AEGIS - Comprehensive Project Description

## Executive Summary

**AEGIS** (All Blades, One Shield) is an enterprise-grade, unified security operations platform designed for both **Security Operations Center (SOC)** teams and **ethical hackers/penetration testers**. It provides a comprehensive, real-time security tool execution framework with advanced job management, live log streaming, automated finding detection, artifact management, and enterprise-ready features.

---

## Core Architecture

### Technology Stack

**Frontend:**
- **React 18** with TypeScript
- **Vite** for build tooling
- **TanStack Query (React Query)** for data fetching and caching
- **Supabase** for backend-as-a-service (PostgreSQL, Auth, Real-time, Storage)
- **Tailwind CSS** with shadcn/ui components
- **React Router** for navigation
- **Zod** for schema validation

**Backend (Runner):**
- **Node.js/TypeScript** with Express
- **BullMQ** for job queue management
- **Redis** for queue and caching
- **Docker** for isolated tool execution
- **Server-Sent Events (SSE)** for real-time log streaming
- **Supabase** for database and authentication

**Security Tools Integration:**
- **Nmap** - Network scanning and enumeration
- **Nuclei** - Vulnerability scanning
- **SQLMap** - SQL injection testing
- **Metasploit** - Exploitation framework (lab mode only)
- Extensible architecture for additional tools

---

## Key Features

### 1. **Unified Security Tool Execution**

- **Single Interface** for all security tools (offensive and defensive)
- **Tool Manifest System** - YAML-based tool definitions with parameters, validation, and safety checks
- **Scope Validation** - Robust YAML-based scope checking with CIDR range support, IP validation, and domain matching
- **Lab Mode** - Safety toggle for destructive tools (Metasploit, exploitation tools)
- **Authorization Artifacts** - HMAC-signed authorization records for audit compliance

### 2. **Real-Time Job Management**

- **Live Log Streaming** via Server-Sent Events (SSE)
- **Real-Time Status Updates** using Supabase subscriptions
- **Intelligent Polling** - 1 second for active jobs, 5 seconds for inactive
- **Job Control** - Pause, Resume, Stop/Cancel operations
- **Progress Tracking** - Real-time progress indicators with visual feedback
- **Job Queue** - Active and completed job management
- **Job Monitor** - Comprehensive job details with tabs for logs, findings, and artifacts

### 3. **Advanced Logging & Monitoring**

- **Live Log Viewer** with syntax highlighting and color coding:
  - Error lines (red)
  - Warning lines (yellow)
  - Success lines (green)
  - Info/scanning lines (blue)
- **Line Numbers** for log navigation
- **Auto-Scrolling** for running jobs
- **Terminal-Style** dark theme for better readability
- **SSE Connection Status** indicators

### 4. **Security Findings Management**

- **Automated Finding Detection** from tool outputs
- **Severity Classification** (Low, Medium, High, Critical)
- **CWE, MITRE ATT&CK, OWASP** framework tagging
- **Recommended Fixes** for each finding
- **Finding Cards** with detailed descriptions and remediation guidance

### 5. **Artifact Management**

- **Automatic Artifact Collection** from tool executions
- **File Storage** via Supabase Storage
- **SHA-256 Hashing** for integrity verification
- **MIME Type Detection**
- **Download & Preview** capabilities
- **Artifact Metadata** (size, hash, type)

### 6. **Project & Engagement Management**

- **Multi-Project Support** - Organize work by client/project
- **Engagement Scoping** - Define allowed targets per engagement
- **YAML Scope Definitions** - Flexible scope management
- **Project-Based Job Organization**

### 7. **Enterprise Security Features**

- **Row-Level Security (RLS)** - Database-level access control
- **Role-Based Access Control (RBAC)** - Admin, Red Team, Blue Team, Purple Team, Viewer roles
- **Audit Logging** - Comprehensive action tracking with HMAC signatures
- **Rate Limiting** - API protection (100 req/15min general, 10 req/min for job creation)
- **Input Validation** - Zod schemas for all user inputs
- **Scope Compliance** - Pre-execution target validation

### 8. **User Experience**

- **Responsive Design** - Works on desktop, tablet, and mobile
- **Mobile Sidebar** - Sheet-based navigation for smaller screens
- **Dark Theme** - Modern, professional UI
- **Real-Time Updates** - Instant feedback on job status changes
- **Toast Notifications** - User-friendly success/error messages
- **Loading States** - Skeleton loaders and progress indicators
- **Empty States** - Helpful guidance when no data is available

---

## Database Schema

### Core Tables

**profiles** - User profile information with roles
**projects** - Project/client organization
**engagements** - Engagement definitions with scope YAML
**jobs** - Job execution records with status, progress, logs
**findings** - Security findings with severity and remediation
**artifacts** - Generated files and outputs
**tools** - Tool manifest definitions
**audit_logs** - Comprehensive audit trail
**authorization_artifacts** - HMAC-signed authorization records

### Relationships

- Projects → Engagements (one-to-many)
- Engagements → Jobs (one-to-many)
- Jobs → Findings (one-to-many)
- Jobs → Artifacts (one-to-many)
- Users → Profiles (one-to-one)
- Users → Projects (created_by)

---

## Security Architecture

### 1. **Scope Validation**

- **YAML-Based Scope Definitions** in engagements
- **CIDR Range Support** (e.g., `192.168.1.0/24`)
- **Exact IP Matching**
- **Wildcard Domain Matching** (e.g., `*.example.com`)
- **Pre-Execution Validation** - All jobs validated before execution

### 2. **Authorization & Audit**

- **HMAC-SHA256** signed authorization artifacts
- **Action Hash** tracking for audit logs
- **Immutable Audit Trail** - All actions logged with timestamps
- **User Attribution** - Every action tied to authenticated user

### 3. **Rate Limiting**

- **API Rate Limiting** - 100 requests per 15 minutes per IP
- **Job Creation Limiting** - 10 jobs per minute per IP
- **Protection Against** - DoS, resource exhaustion, abuse

### 4. **Input Validation**

- **Zod Schema Validation** for all inputs
- **Sanitization** of user-provided data
- **Type Safety** with TypeScript
- **Parameter Validation** per tool manifest

### 5. **Isolated Execution**

- **Docker Containers** for tool execution
- **Network Isolation** - Controlled egress for security
- **Volume Management** - Secure artifact storage
- **Resource Limits** - CPU and memory constraints

---

## Real-Time Capabilities

### Current Implementation

1. **Supabase Real-Time Subscriptions**
   - Jobs table updates instantly
   - Status changes propagate immediately
   - Progress updates in real-time

2. **Server-Sent Events (SSE)**
   - Live log streaming from runner
   - Real-time log updates without polling
   - Connection status indicators
   - Automatic reconnection on failure

3. **Intelligent Polling**
   - 1 second intervals for active jobs
   - 5 second intervals for inactive jobs
   - Automatic adjustment based on job status

4. **Auto-Scrolling Logs**
   - Follows live updates automatically
   - Manual scroll override when user scrolls up
   - Smooth scrolling animations

---

## Enterprise Features (Current & Planned)

### ✅ Currently Implemented

- Multi-project organization
- Role-based access control
- Comprehensive audit logging
- Real-time job monitoring
- Live log streaming
- Automated finding detection
- Artifact management
- Scope validation
- Rate limiting
- Input validation

### 🚧 Planned Enterprise Features

- **Multi-Tenancy** - Organization-level isolation
- **SIEM Integration** - Splunk, QRadar, ELK connectors
- **Webhook Support** - Slack, Teams, custom integrations
- **Notification System** - Browser notifications, email alerts
- **Advanced Analytics** - Time-series metrics, ML-based insights
- **Client Portal** - Secure client access with limited views
- **Automated Reporting** - PDF/HTML report generation
- **Workflow Automation** - Multi-tool orchestration
- **Compliance Reporting** - SOC 2, ISO 27001 templates

---

## Use Cases

### For SOC Teams

1. **Continuous Monitoring** - Run defensive tools on schedule
2. **Incident Response** - Quick tool execution for threat investigation
3. **Vulnerability Management** - Automated scanning and tracking
4. **Compliance Auditing** - Comprehensive audit trails
5. **Team Collaboration** - Shared projects and findings

### For Ethical Hackers

1. **Penetration Testing** - Execute offensive tools safely
2. **Scope Management** - Ensure testing stays within bounds
3. **Finding Documentation** - Automated finding capture
4. **Client Reporting** - Artifact collection and organization
5. **Lab Environment** - Safe testing with lab mode

---

## Deployment Architecture

### Development Setup

1. **Frontend**: Vite dev server (localhost:5173)
2. **Backend Runner**: Node.js/Express (configurable port)
3. **Redis**: Docker container for job queue
4. **Supabase**: Cloud-hosted backend

### Production Considerations

- **Frontend**: Static site hosting (Vercel, Netlify, or self-hosted)
- **Runner**: Containerized deployment (Docker/Kubernetes)
- **Redis**: Managed Redis service or container
- **Supabase**: Production Supabase project
- **Storage**: Supabase Storage for artifacts
- **CDN**: For artifact delivery

---

## Security Best Practices

1. **Least Privilege** - Role-based access with minimal permissions
2. **Defense in Depth** - Multiple layers of validation
3. **Audit Everything** - Comprehensive logging
4. **Input Validation** - All user inputs validated
5. **Scope Enforcement** - Pre-execution validation
6. **Rate Limiting** - API protection
7. **Secure Storage** - Encrypted artifact storage
8. **HMAC Signing** - Authorization artifact integrity

---

## Extensibility

### Adding New Tools

1. Create tool manifest YAML
2. Define parameters and validation
3. Add tool execution logic in runner
4. Tool automatically appears in UI

### Custom Integrations

- **Webhook System** (planned) - Custom event handlers
- **API Endpoints** - RESTful API for external integrations
- **Plugin Architecture** (planned) - Custom tool plugins

---

## Performance Characteristics

- **Real-Time Updates**: < 1 second latency
- **Log Streaming**: Sub-second log delivery
- **Job Queue**: Handles hundreds of concurrent jobs
- **Database**: Optimized queries with indexes
- **Frontend**: Optimistic updates and caching

---

## Compliance & Standards

- **CWE** - Common Weakness Enumeration tagging
- **MITRE ATT&CK** - Attack technique mapping
- **OWASP** - Top 10 and framework alignment
- **Audit Trail** - SOC 2, ISO 27001 ready
- **Data Retention** - Configurable retention policies

---

## Project Status

**Current Version**: Production-ready MVP
**Active Development**: Enterprise features, SIEM integration
**Production Use**: Suitable for small to medium teams
**Scalability**: Designed for enterprise scale

---

## Key Differentiators

1. **Unified Platform** - One tool for all security operations
2. **Real-Time Everything** - Live logs, status, progress
3. **Enterprise Ready** - RBAC, audit, compliance features
4. **Developer Friendly** - TypeScript, modern stack, extensible
5. **Security First** - Built with security best practices
6. **Beautiful UI** - Modern, responsive, professional design

---

## Technical Highlights

- **Type-Safe** - Full TypeScript coverage
- **Real-Time** - SSE + Supabase subscriptions
- **Scalable** - BullMQ job queue, Redis caching
- **Secure** - RLS, RBAC, HMAC signing, rate limiting
- **Modern** - React 18, Vite, Tailwind, shadcn/ui
- **Extensible** - Plugin-ready architecture

---

## Future Roadmap

1. **Multi-Tenancy** - Organization isolation
2. **SIEM Connectors** - Splunk, QRadar, ELK
3. **Advanced Analytics** - ML-based insights
4. **Workflow Engine** - Multi-tool orchestration
5. **Client Portal** - Secure client access
6. **Mobile App** - iOS/Android native apps
7. **API Gateway** - Public API for integrations
8. **Marketplace** - Community tool sharing

---

This platform represents a modern, enterprise-grade approach to security operations, combining the power of offensive and defensive security tools in a unified, real-time, and secure environment.

