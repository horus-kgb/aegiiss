# AEGIS - Advanced Enterprise-Grade Information Security Platform

A comprehensive cybersecurity operations platform for offensive and defensive security tooling, workflow automation, and security project management.

## 🎯 Project Overview

AEGIS provides a unified interface for executing security tools in isolated Docker containers, managing security projects and engagements, tracking findings, and automating workflows. Built with modern TypeScript/React frontend and Node.js microservices architecture.

## 🏗️ Architecture

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL + Auth + Real-time + Storage)
- **Tool Runner**: Node.js/TypeScript microservice with Docker execution
- **Job Queue**: BullMQ with Redis
- **Container Runtime**: Docker (each tool in isolated container)

## 📋 Phase Implementation

The project is organized into 6 phases:

### Phase 1: Sandbox (Current)
- ✅ Docker container execution for security tools
- ✅ Nmap tool integration with streaming logs
- ✅ Artifact storage in Supabase Storage
- ✅ Basic finding parsing and storage
- ✅ Job queue with BullMQ
- ✅ REST API for job management

**Branch**: `phase-1-sandbox`

### Phase 2: Security
- 🔒 Enhanced RBAC enforcement
- 🔒 Scope validation (prevent out-of-scope targets)
- 🔒 Lab mode enforcement for destructive tools
- 🔒 Kill-switch API implementation

**Branch**: `phase-2-security`

### Phase 3: Workflows
- ⚙️ YAML workflow engine
- ⚙️ Sequential and parallel step execution
- ⚙️ Output passing between steps
- ⚙️ Workflow run tracking

**Branch**: `phase-3-workflows`

### Phase 4: Integrations
- 🔌 Slack webhook notifications
- 🔌 Jira ticket creation (mock)
- 🔌 SIEM connector stubs
- 🔌 Custom webhook handlers

**Branch**: `phase-4-integrations`

### Phase 5: Analytics
- 📊 Time-to-detection metrics
- 📊 Findings heatmaps
- 📊 Detection rate analytics
- 📊 Compliance framework mappings

**Branch**: `phase-5-analytics`

### Phase 6: Multi-tenancy
- 🏢 Organization isolation
- 🏢 RLS policies with org_id
- 🏢 Admin org management
- 🏢 Billing metadata placeholders

**Branch**: `phase-6-multitenancy`

## 🚀 Quick Start (Phase 1)

See [README_PHASE1.md](./README_PHASE1.md) for detailed Phase 1 setup instructions.

**Quick Commands:**

```bash
# Clone and checkout Phase 1
git clone <repo-url>
cd aegis
git checkout phase-1-sandbox

# Set up environment
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# Start infrastructure
docker-compose up -d redis

# Build Nmap tool image
cd tools/nmap-runner && docker build -t aegis/nmap-runner:1.0.0 . && cd ../..

# Start Tool Runner
cd runner && npm install && npm run dev

# Start Frontend (in another terminal)
npm install && npm run dev
```

## 📁 Project Structure

```
aegis/
├── src/                      # Frontend React app
│   ├── components/          # UI components
│   ├── pages/              # Route pages
│   ├── hooks/              # React hooks
│   └── lib/                # Utilities & API client
├── runner/                  # Tool Runner microservice
│   ├── src/
│   │   ├── api.ts          # REST API
│   │   ├── worker.ts       # BullMQ worker
│   │   ├── docker.ts       # Docker execution
│   │   ├── manifest.ts     # Tool manifest parser
│   │   ├── parsers.ts      # Output parsers
│   │   └── storage.ts      # Supabase Storage
│   └── Dockerfile
├── tools/                   # Tool manifests & Docker images
│   ├── nmap.yaml           # Nmap tool manifest
│   └── nmap-runner/        # Nmap Docker image
├── supabase/
│   └── migrations/         # Database migrations
├── docker-compose.yml       # Local dev infrastructure
└── README_PHASE1.md         # Phase 1 detailed docs
```

## 🔧 Key Features

### Tool Execution
- Isolated Docker container execution
- Resource limits (CPU, memory, timeout)
- Real-time log streaming
- Artifact storage and retrieval
- Automatic finding extraction

### Security
- Role-based access control (admin, red, blue, purple, viewer)
- Scope validation for engagements
- Lab mode for destructive operations
- Audit logging
- Row-Level Security (RLS) policies

### Project Management
- Project and engagement organization
- YAML scope definitions
- Job history and tracking
- Finding aggregation and reporting

## 🛠️ Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS + shadcn/ui components
- React Query for server state
- Supabase client for auth & real-time

### Backend
- Supabase (PostgreSQL + Auth + Realtime + Storage)
- Node.js/TypeScript microservices
- BullMQ + Redis for job queue
- Docker for container execution
- Express for REST API

## 📝 Environment Variables

### Frontend (.env.local)
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_RUNNER_URL=http://localhost:3001
```

### Tool Runner (.env)
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
REDIS_HOST=localhost
REDIS_PORT=6379
DOCKER_SOCKET_PATH=/var/run/docker.sock
SUPABASE_STORAGE_BUCKET=artifacts
WORKER_CONCURRENCY=5
LOG_LEVEL=info
RUNNER_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:4173
```

## 🧪 Testing

```bash
# Tool Runner tests
cd runner && npm test

# Frontend tests
npm test

# E2E tests (Playwright)
npm run test:e2e
```

## 📚 Documentation

- [Phase 1 Implementation Guide](./README_PHASE1.md) - Detailed setup and usage
- [Phase 2 Checklist](./PHASE2_CHECKLIST.md) - Security hardening tasks
- [Architecture Documentation](./docs/ARCHITECTURE.md) - System design
- [Security Guide](./docs/SECURITY.md) - Security best practices

## 🔐 Security Considerations

- All database tables use Row-Level Security (RLS)
- Input validation with Zod schemas
- Container isolation with resource limits
- Scope validation prevents out-of-scope attacks
- Audit logging for all sensitive operations
- Lab mode required for destructive tools

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch from the appropriate phase branch
3. Make your changes
4. Add tests
5. Ensure linting passes
6. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🗺️ Roadmap

- [x] Phase 1: Sandbox (Docker execution, Nmap tool)
- [ ] Phase 2: Security (RBAC, scope validation, kill-switch)
- [ ] Phase 3: Workflows (YAML engine, step chaining)
- [ ] Phase 4: Integrations (Slack, Jira, SIEM)
- [ ] Phase 5: Analytics (metrics, heatmaps, compliance)
- [ ] Phase 6: Multi-tenancy (org isolation, billing)

## 💬 Support

For issues and questions:
- Open an issue on GitHub
- Check documentation in `docs/` directory
- Review phase-specific README files

---

**Built with ❤️ for security professionals**




