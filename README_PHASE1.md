# AEGIS - Phase 1: Sandbox Implementation

## Overview

Phase 1 delivers a working sandbox environment where security tools (starting with Nmap) can be executed in Docker containers from the AEGIS UI, with streaming logs, artifact storage, and basic finding parsing.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Supabase account and project
- Redis (via Docker Compose)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd aegis
   git checkout phase-1-sandbox
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   VITE_RUNNER_URL=http://localhost:3001
   SUPABASE_SERVICE_KEY=your-service-role-key  # For runner service
   ```

3. **Set up Supabase database**
   ```bash
   # Apply migrations
   supabase db reset  # Or apply migrations manually via Supabase dashboard
   ```
   
   Or manually run the migrations:
   - `supabase/migrations/20250115010000_phase1_schema.sql`
   - `supabase/migrations/20250115010001_phase1_seed_data.sql`

4. **Create Supabase Storage bucket**
   ```sql
   -- Run in Supabase SQL editor
   INSERT INTO storage.buckets (id, name, public) VALUES ('artifacts', 'artifacts', false);
   
   -- Set bucket policies
   CREATE POLICY "Authenticated users can upload artifacts" ON storage.objects
     FOR INSERT WITH CHECK (bucket_id = 'artifacts' AND auth.role() = 'authenticated');
   
   CREATE POLICY "Users can view own artifacts" ON storage.objects
     FOR SELECT USING (bucket_id = 'artifacts');
   ```

5. **Build Nmap Docker image**
   ```bash
   cd tools/nmap-runner
   docker build -t aegis/nmap-runner:1.0.0 .
   cd ../..
   ```

6. **Start infrastructure (Postgres, Redis)**
   ```bash
   docker-compose up -d postgres redis
   ```

7. **Install and start Tool Runner**
   ```bash
   cd runner
   npm install
   npm run dev  # Development mode
   # Or: npm run build && npm start  # Production
   ```

8. **Install and start Frontend**
   ```bash
   npm install
   npm run dev
   ```

9. **Access the application**
   - Frontend: http://localhost:5173 (or Vite default port)
   - Tool Runner API: http://localhost:3001
   - API Health: http://localhost:3001/health

## 📁 Project Structure

```
aegis/
├── src/                    # Frontend React application
│   ├── components/         # UI components
│   ├── pages/             # Page components
│   ├── hooks/             # React hooks
│   └── lib/               # Utilities (api.ts, validation.ts, etc.)
├── runner/                # Tool Runner microservice
│   ├── src/
│   │   ├── api.ts         # REST API server
│   │   ├── worker.ts      # BullMQ worker
│   │   ├── docker.ts      # Docker execution engine
│   │   ├── manifest.ts    # Tool manifest parser
│   │   ├── parsers.ts     # Output parsers (Nmap, etc.)
│   │   └── storage.ts     # Supabase Storage integration
│   └── package.json
├── tools/                  # Tool manifests and Docker images
│   ├── nmap.yaml          # Nmap tool manifest
│   └── nmap-runner/       # Nmap Docker image
├── supabase/
│   └── migrations/        # Database migrations
└── docker-compose.yml      # Local development infrastructure
```

## 🧪 Testing

### Run Tests

```bash
# Tool Runner tests
cd runner
npm test

# Frontend tests
npm test
```

### Manual Testing Flow

1. **Create a user account** via Supabase Auth UI or frontend
2. **Create a project** in the UI
3. **Create an engagement** with scope YAML:
   ```yaml
   targets:
     - example.com
     - 127.0.0.1
   ```
4. **Run Nmap job**:
   - Select engagement
   - Choose Nmap tool
   - Enter target (e.g., `example.com`)
   - Submit job
5. **Monitor job**:
   - View real-time logs
   - Check artifacts after completion
   - Review parsed findings

## 🎯 Phase 1 Acceptance Criteria

✅ **Able to run Nmap job in Docker container from AEGIS UI**
   - Job created via frontend
   - Job queued in BullMQ
   - Worker picks up and executes in Docker
   - Real-time log streaming to database

✅ **Streaming logs**
   - Logs appear in real-time in UI
   - Stored in database `jobs.logs` array
   - Updated via Supabase realtime subscriptions

✅ **Storing artifacts**
   - Nmap XML output uploaded to Supabase Storage
   - Artifact metadata stored in `artifacts` table
   - Downloadable via signed URLs

✅ **Parsed findings**
   - Nmap output parsed for open ports
   - Findings created in `findings` table
   - Severity and framework mappings included

## 🔧 API Endpoints

### Tool Runner API

- `GET /health` - Health check
- `POST /api/jobs` - Create job
  ```json
  {
    "jobId": "uuid",
    "engagementId": "uuid",
    "toolName": "nmap",
    "target": "example.com",
    "parameters": {
      "ports": "80,443",
      "scan_type": "-sV"
    }
  }
  ```
- `GET /api/jobs/:id` - Get job status, logs, artifacts, findings
- `POST /api/jobs/:id/kill` - Kill running job

## 🐳 Docker Images

### Build Nmap Runner

```bash
cd tools/nmap-runner
docker build -t aegis/nmap-runner:1.0.0 .
```

The image includes:
- Alpine Linux base
- Nmap and scripts
- Entrypoint script that reads env vars

## 📝 Environment Variables

### Frontend (.env.local)
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous key
- `VITE_RUNNER_URL` - Tool Runner API URL (default: http://localhost:3001)

### Tool Runner (.env)
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_SERVICE_KEY` - Supabase service role key (for full DB access)
- `REDIS_HOST` - Redis host (default: localhost)
- `REDIS_PORT` - Redis port (default: 6379)
- `DOCKER_SOCKET_PATH` - Docker socket path (default: /var/run/docker.sock)
- `SUPABASE_STORAGE_BUCKET` - Storage bucket name (default: artifacts)
- `WORKER_CONCURRENCY` - Concurrent job workers (default: 5)
- `LOG_LEVEL` - Logging level (default: info)

## 🐛 Troubleshooting

### Job not running
- Check Redis connection: `docker-compose ps redis`
- Check Tool Runner logs: `cd runner && npm run dev`
- Verify Docker daemon is running: `docker ps`

### Artifacts not uploading
- Verify Supabase Storage bucket exists and has policies
- Check Tool Runner logs for storage errors
- Ensure service role key has storage access

### Logs not streaming
- Verify Supabase realtime is enabled on `jobs` table
- Check browser console for WebSocket errors
- Ensure Supabase project has realtime enabled

## 📚 Next Steps (Phase 2)

After Phase 1 is complete, Phase 2 will add:
- Enhanced RBAC and scope validation
- Lab mode enforcement for destructive tools
- Kill-switch API implementation
- Approval workflows

See `PHASE2_CHECKLIST.md` for detailed Phase 2 tasks.

## 📄 License

MIT License

