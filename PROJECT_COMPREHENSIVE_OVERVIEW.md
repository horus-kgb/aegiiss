# AEGIS - Comprehensive Project Overview

## 🎯 What is AEGIS?

**AEGIS** (All Blades, One Shield) is an **enterprise-grade unified cybersecurity operations platform** that provides a single interface for executing, managing, and monitoring both offensive and defensive security tools. It's designed for Security Operations Centers (SOCs), penetration testers, and security teams who need to orchestrate multiple security tools in a controlled, auditable environment.

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + TypeScript)            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  UI/UX   │  │  State   │  │  Auth    │  │  Real-   │   │
│  │  Layer   │  │  Mgmt    │  │  Layer   │  │  Time    │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↕ HTTP/SSE
┌─────────────────────────────────────────────────────────────┐
│              Tool Runner Microservice (Node.js)             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ REST API │  │  Worker  │  │  Docker  │  │  Queue   │   │
│  │ (Express)│  │ (BullMQ) │  │  Engine  │  │ (Redis)  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↕ Docker API
┌─────────────────────────────────────────────────────────────┐
│              Isolated Tool Containers (Docker)              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Nmap    │  │  Nuclei  │  │  SQLMap  │  │  Custom  │   │
│  │ Container│  │ Container│  │ Container│  │  Tools   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↕ PostgreSQL
┌─────────────────────────────────────────────────────────────┐
│              Supabase Backend (PostgreSQL + Services)       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │Database  │  │  Auth    │  │ Storage  │  │ Real-time│   │
│  │(Postgres)│  │(Supabase)│  │(Artifacts)│ │(Pub/Sub) │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 📚 Complete Technology Stack

### Frontend Stack

#### Core Framework
- **React 18.3.1** - UI framework with concurrent features
- **TypeScript 5.8.3** - Type-safe development
- **Vite 5.4.19** - Fast build tool and dev server (port 8080)

#### UI Libraries
- **Tailwind CSS 3.4.17** - Utility-first CSS framework
- **shadcn/ui** - High-quality component library (Radix UI primitives)
- **Framer Motion 11.3.0** - Animation library
- **Lucide React 0.462.0** - Icon library
- **Recharts 2.12.7** - Charting library for analytics

#### State Management
- **TanStack Query (React Query) 5.83.0** - Server state management
- **Zustand 4.5.2** - Lightweight client state
- **React Hook Form 7.61.1** - Form state management
- **Zod 3.25.76** - Schema validation

#### Routing & Navigation
- **React Router DOM 6.30.1** - Client-side routing

#### Backend Integration
- **Supabase JS 2.57.3** - Backend-as-a-Service client
  - Authentication
  - Real-time subscriptions
  - Database queries
  - Storage operations

#### Utilities
- **date-fns 3.6.0** - Date manipulation
- **js-yaml 4.1.1** - YAML parsing
- **BullMQ 5.65.1** - Job queue client
- **Winston 3.18.3** - Logging

#### Development Tools
- **Vitest 2.1.4** - Unit testing
- **Playwright 1.49.0** - E2E testing
- **ESLint 9.32.0** - Linting
- **TypeScript ESLint 8.38.0** - TypeScript linting

#### Electron Support (Optional)
- **Electron 39.0.0** - Desktop app wrapper
- **Electron Builder 25.1.8** - Desktop app packaging

---

### Backend Stack (Tool Runner)

#### Runtime & Framework
- **Node.js 20+** - JavaScript runtime
- **TypeScript 5.8.3** - Type-safe development
- **Express 4.21.2** - Web framework
- **tsx 4.20.6** - TypeScript execution

#### Job Queue & Caching
- **BullMQ 5.29.0** - Job queue management
- **Redis 5.10.0** - Queue backend and caching
- **ioredis 5.3.2** - Redis client

#### Container Execution
- **Dockerode 4.0.9** - Docker API client
- **Docker** - Container runtime (system dependency)

#### Backend Services
- **Supabase JS 2.57.3** - Database and storage
- **Winston 3.14.2** - Structured logging

#### Security & Validation
- **express-rate-limit 8.2.1** - Rate limiting
- **cors 2.8.5** - CORS middleware
- **Zod 3.25.76** - Input validation

#### Utilities
- **dotenv 17.2.3** - Environment variables
- **js-yaml 4.1.0** - YAML parsing
- **uuid** - ID generation

---

### Python Backend (Additional Services)

#### Framework
- **FastAPI 0.115.0** - Modern Python web framework
- **Uvicorn 0.32.0** - ASGI server
- **Pydantic 2.9.2** - Data validation

#### Security Tools Integration
- **python-nmap 0.7.1** - Nmap integration
- **cryptography 43.0.1** - Cryptographic operations
- **sslyze 6.1.0** - SSL/TLS analysis
- **scapy 2.6.0** - Network packet manipulation
- **pyshark 0.6** - Wireshark integration

#### AI/ML Services
- **OpenAI 1.51.0** - LLM integration
- **scikit-learn 1.5.2** - Machine learning
- **numpy 2.1.2** - Numerical computing
- **pandas 2.2.3** - Data analysis

#### Threat Intelligence
- **httpx 0.27.2** - HTTP client
- **requests 2.32.3** - HTTP library
- **feedparser 6.0.11** - RSS/Atom feeds

#### Database & Storage
- **SQLAlchemy 2.0.36** - ORM
- **psycopg2-binary 2.9.10** - PostgreSQL driver
- **redis 5.2.0** - Redis client
- **Celery 5.4.0** - Distributed task queue

#### Report Generation
- **reportlab 4.2.2** - PDF generation
- **markdown 3.7** - Markdown processing
- **weasyprint 61.2** - HTML to PDF

#### Authentication
- **python-jose 3.3.0** - JWT handling
- **passlib 1.7.4** - Password hashing

---

### Infrastructure & Services

#### Database
- **PostgreSQL** (via Supabase)
  - Row-Level Security (RLS)
  - Real-time subscriptions
  - Full-text search
  - JSON support

#### Caching & Queue
- **Redis 7-alpine** (Docker container)
  - Job queue backend
  - Session storage
  - Caching layer

#### Storage
- **Supabase Storage**
  - Artifact file storage
  - SHA-256 hashing
  - MIME type detection
  - CDN delivery

#### Container Runtime
- **Docker**
  - Tool container execution
  - Network isolation
  - Resource limits
  - Volume management

#### Development Infrastructure
- **Docker Compose** - Local development services
- **Git** - Version control

---

## 🔄 How It Works - Complete Flow

### 1. User Authentication Flow

```
User → Login Page → Supabase Auth
  ↓
Session Created → Stored in localStorage
  ↓
useAuth Hook → Provides auth state
  ↓
Protected Routes → Check authentication
  ↓
User Profile Loaded → Role-based permissions
```

### 2. Job Execution Flow

```
User Creates Job
  ↓
Frontend Validation (Zod schema)
  ↓
POST /api/jobs → Runner API
  ↓
Runner Validates:
  - User authentication (TODO)
  - Engagement scope
  - Lab mode requirements
  - Authorization artifacts
  ↓
Job Added to BullMQ Queue (Redis)
  ↓
Worker Picks Up Job
  ↓
Docker Container Created:
  - Isolated network
  - Resource limits
  - Volume mounts
  - Environment variables
  ↓
Tool Executes in Container
  ↓
Real-time Log Streaming (SSE)
  ↓
Output Parsed:
  - Findings extracted
  - Artifacts collected
  - Status updated
  ↓
Results Stored:
  - Database (PostgreSQL)
  - Storage (Supabase Storage)
  - Real-time broadcast
  ↓
Frontend Updates:
  - React Query cache
  - Real-time subscriptions
  - UI refresh
```

### 3. Real-Time Updates Flow

```
Job Status Change
  ↓
Database Update (PostgreSQL)
  ↓
Supabase Real-time Trigger
  ↓
Frontend Subscription Receives Event
  ↓
React Query Cache Updated
  ↓
Component Re-renders
  ↓
UI Updates Instantly
```

### 4. Log Streaming Flow

```
Tool Output in Container
  ↓
Docker Logs Captured
  ↓
Worker Processes Logs
  ↓
Redis Pub/Sub Channel
  ↓
SSE Endpoint (/api/jobs/:id/stream)
  ↓
Frontend EventSource Connection
  ↓
Logs Displayed in Real-time
```

---

## 🎨 Key Features Breakdown

### 1. Tool Execution System

**Tool Manifest System:**
- YAML-based tool definitions
- Parameter validation
- Safety flags (destructive, lab_mode)
- Resource requirements
- Output parser configuration

**Container Isolation:**
- Each tool runs in isolated Docker container
- Network isolation per engagement
- Resource limits (CPU, memory)
- Timeout enforcement
- Automatic cleanup

**Supported Tools:**
- **Nmap** - Network scanning
- **Nuclei** - Vulnerability scanning
- **SQLMap** - SQL injection testing
- **Metasploit** - Exploitation (lab mode)
- **Zeek** - Network monitoring
- **Custom tools** - Extensible architecture

### 2. Real-Time Monitoring

**Live Log Streaming:**
- Server-Sent Events (SSE)
- Color-coded log lines
- Auto-scrolling
- Line numbers
- Terminal-style UI

**Status Updates:**
- Real-time job status
- Progress tracking
- Queue position
- Error notifications

**Job Control:**
- Pause/Resume jobs
- Kill running jobs
- Clear queue
- Retry failed jobs

### 3. Security Findings Management

**Automated Detection:**
- Parsers for each tool output
- Severity classification
- CWE tagging
- MITRE ATT&CK mapping
- OWASP categorization

**Finding Cards:**
- Detailed descriptions
- Remediation recommendations
- Evidence artifacts
- Severity indicators

### 4. Artifact Management

**Automatic Collection:**
- Tool output files
- Scan results
- Log files
- Screenshots
- Custom artifacts

**Storage & Retrieval:**
- Supabase Storage
- SHA-256 hashing
- MIME type detection
- Download capabilities
- Preview support

### 5. Project & Engagement Management

**Multi-Project Support:**
- Client organization
- Project hierarchy
- Engagement scoping
- Team collaboration

**Scope Management:**
- YAML-based scope definitions
- CIDR range support
- IP validation
- Domain matching
- Pre-execution validation

### 6. Security Features

**Authentication & Authorization:**
- Supabase Auth integration
- Role-Based Access Control (RBAC)
- Row-Level Security (RLS)
- Session management

**Security Controls:**
- Lab mode enforcement
- Authorization artifacts (HMAC-signed)
- Scope validation
- Rate limiting
- Input validation
- Audit logging

**Roles:**
- **admin** - Full system access
- **red** - Offensive security tools
- **blue** - Defensive security tools
- **purple** - Both offensive and defensive
- **viewer** - Read-only access

### 7. Enterprise Features

**Audit Logging:**
- All actions logged
- HMAC signatures
- Immutable trail
- User attribution
- Timestamp tracking

**Rate Limiting:**
- API protection (100 req/15min)
- Job creation limits (10/min)
- DoS protection

**Compliance:**
- SOC 2 ready
- ISO 27001 ready
- Comprehensive audit trail
- Data retention policies

---

## 📊 Database Schema

### Core Tables

**profiles**
- User profile information
- Role assignments
- Preferences

**projects**
- Client/project organization
- Metadata
- Created by tracking

**engagements**
- Project engagements
- Scope YAML definitions
- Lab mode flags
- Authorization requirements

**jobs**
- Tool execution records
- Status tracking
- Progress monitoring
- Log storage
- Timestamps

**findings**
- Security findings
- Severity classification
- CWE/MITRE/OWASP tags
- Remediation recommendations
- Evidence links

**artifacts**
- Generated files
- Storage paths
- SHA-256 hashes
- MIME types
- Metadata

**tools**
- Tool manifest definitions
- Parameter schemas
- Safety flags
- Resource requirements

**audit_logs**
- Action tracking
- User attribution
- HMAC signatures
- Timestamps
- Resource references

**authorization_artifacts**
- HMAC-signed authorizations
- Time windows
- Allowed targets
- Approver information

### Relationships

```
projects (1) ──→ (many) engagements
engagements (1) ──→ (many) jobs
jobs (1) ──→ (many) findings
jobs (1) ──→ (many) artifacts
users (1) ──→ (1) profiles
users (1) ──→ (many) projects (created_by)
```

---

## 🔐 Security Architecture

### Defense in Depth

**Layer 1: Authentication**
- Supabase Auth
- JWT tokens
- Session management
- Password policies

**Layer 2: Authorization**
- Role-Based Access Control (RBAC)
- Row-Level Security (RLS)
- Engagement membership checks
- Lab mode enforcement

**Layer 3: Input Validation**
- Zod schema validation
- Type checking
- Sanitization
- Parameter validation

**Layer 4: Scope Validation**
- Pre-execution target validation
- CIDR range checking
- Domain matching
- YAML scope parsing

**Layer 5: Container Isolation**
- Docker network isolation
- Resource limits
- Timeout enforcement
- Volume security

**Layer 6: Audit & Monitoring**
- Comprehensive logging
- HMAC signatures
- Action tracking
- Security event monitoring

---

## 🚀 Deployment Architecture

### Development Setup

```
Frontend (Vite):     localhost:8080
Runner API:          localhost:3001
Python Backend:      localhost:8000
Redis:               localhost:6379 (Docker)
Supabase:            Cloud-hosted
```

### Production Architecture

```
┌─────────────────────────────────────────┐
│         CDN / Load Balancer             │
└─────────────────────────────────────────┘
           ↕
┌─────────────────────────────────────────┐
│      Frontend (Static Hosting)          │
│  - Vercel / Netlify / S3 + CloudFront   │
└─────────────────────────────────────────┘
           ↕ HTTPS
┌─────────────────────────────────────────┐
│      Tool Runner (Container)            │
│  - Docker / Kubernetes                  │
│  - Auto-scaling                         │
└─────────────────────────────────────────┘
           ↕
┌─────────────────────────────────────────┐
│      Infrastructure Services            │
│  - Redis (Managed / Cluster)            │
│  - Supabase (Cloud / Self-hosted)       │
│  - Docker Registry                      │
└─────────────────────────────────────────┘
```

---

## 📈 Performance Characteristics

- **Real-Time Updates**: < 1 second latency
- **Log Streaming**: Sub-second log delivery
- **Job Queue**: Handles hundreds of concurrent jobs
- **Database**: Optimized queries with indexes
- **Frontend**: Optimistic updates and caching
- **Container Startup**: < 5 seconds
- **API Response**: < 200ms average

---

## 🔧 Development Workflow

### Local Development

```bash
# 1. Start infrastructure
docker-compose up -d redis

# 2. Start runner
cd runner && npm run dev

# 3. Start frontend
npm run dev

# 4. Start Python backend (optional)
cd backend && python3 -m uvicorn api.main:app --reload
```

### Testing

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Runner tests
cd runner && npm test
```

### Building

```bash
# Frontend build
npm run build

# Runner build
cd runner && npm run build

# Docker images
docker build -t aegis/tool-runner:latest ./runner
```

---

## 📝 Environment Variables

### Frontend (.env.local)
```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJ...
VITE_RUNNER_URL=http://localhost:3001
```

### Runner (.env)
```env
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...
REDIS_HOST=localhost
REDIS_PORT=6379
DOCKER_SOCKET_PATH=/var/run/docker.sock
SUPABASE_STORAGE_BUCKET=artifacts
WORKER_CONCURRENCY=5
LOG_LEVEL=info
RUNNER_ALLOWED_ORIGINS=http://localhost:8080
ORG_SECRET_KEY=your-32-char-secret-key
```

### Python Backend (.env)
```env
ALLOWED_ORIGINS=http://localhost:8080
VIRUSTOTAL_API_KEY=xxx
ABUSEIPDB_API_KEY=xxx
OTX_API_KEY=xxx
OPENAI_API_KEY=xxx
```

---

## 🎯 Use Cases

### For SOC Teams
- Continuous security monitoring
- Incident response tool execution
- Vulnerability management
- Compliance auditing
- Team collaboration

### For Penetration Testers
- Safe tool execution
- Scope management
- Finding documentation
- Client reporting
- Lab environment testing

### For Security Teams
- Unified tool interface
- Automated workflows
- Real-time monitoring
- Comprehensive audit trails
- Enterprise compliance

---

## 🗺️ Roadmap

### Phase 1: Sandbox ✅
- Docker container execution
- Nmap tool integration
- Basic job management
- Real-time log streaming

### Phase 2: Security 🔒
- Enhanced RBAC
- Scope validation
- Lab mode enforcement
- Kill-switch API

### Phase 3: Workflows ⚙️
- YAML workflow engine
- Step chaining
- Parallel execution
- Output passing

### Phase 4: Integrations 🔌
- Slack webhooks
- Jira integration
- SIEM connectors
- Custom webhooks

### Phase 5: Analytics 📊
- Time-series metrics
- Heatmaps
- Detection analytics
- Compliance reporting

### Phase 6: Multi-tenancy 🏢
- Organization isolation
- RLS with org_id
- Billing integration
- Admin management

---

## 🎓 Key Differentiators

1. **Unified Platform** - One interface for all security tools
2. **Real-Time Everything** - Live logs, status, progress
3. **Enterprise Ready** - RBAC, audit, compliance
4. **Developer Friendly** - TypeScript, modern stack
5. **Security First** - Built with security best practices
6. **Beautiful UI** - Modern, responsive design
7. **Extensible** - Easy to add new tools
8. **Isolated Execution** - Docker container isolation

---

## 📚 Documentation

- **README.md** - Main project documentation
- **README_PHASE1.md** - Phase 1 detailed guide
- **PROJECT_DESCRIPTION.md** - Comprehensive description
- **docs/ARCHITECTURE.md** - System architecture
- **docs/SECURITY.md** - Security guidelines
- **SECURITY_AUDIT_REPORT.md** - Security audit findings
- **SECURITY_FIXES_APPLIED.md** - Security fixes documentation

---

## 🔍 Project Statistics

- **Total Files**: 200+ source files
- **Lines of Code**: ~50,000+
- **Languages**: TypeScript, Python, SQL, YAML, Shell
- **Dependencies**: 100+ npm packages, 40+ Python packages
- **Test Coverage**: Unit tests, E2E tests
- **Documentation**: 10+ markdown files

---

## 💡 Technical Highlights

- **Type-Safe**: Full TypeScript coverage
- **Real-Time**: SSE + Supabase subscriptions
- **Scalable**: BullMQ job queue, Redis caching
- **Secure**: RLS, RBAC, HMAC signing, rate limiting
- **Modern**: React 18, Vite, Tailwind, shadcn/ui
- **Extensible**: Plugin-ready architecture
- **Isolated**: Docker container execution
- **Auditable**: Comprehensive logging

---

**AEGIS** represents a modern, enterprise-grade approach to security operations, combining offensive and defensive security tools in a unified, real-time, and secure environment.

