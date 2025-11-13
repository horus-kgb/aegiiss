# AEGIS Project File Tree

## Complete File Structure

```
aegis/
├── .gitignore                          # Git ignore rules
├── .env.example                        # Environment variable template
├── Makefile                            # Development convenience commands
├── README.md                           # Main project documentation
├── README_PHASE1.md                    # Phase 1 detailed guide
├── PHASE2_CHECKLIST.md                 # Phase 2 task checklist
├── PROJECT_TREE.md                     # This file
├── demo.sh                             # Demonstration script
├── docker-compose.yml                  # Local dev infrastructure
├── package.json                        # Frontend dependencies
├── tsconfig.json                       # TypeScript config
├── vite.config.ts                      # Vite build config
│
├── src/                                # Frontend React application
│   ├── main.tsx                        # React entry point
│   ├── App.tsx                         # Main app component with routes
│   ├── index.css                       # Global styles
│   │
│   ├── components/                     # React components
│   │   ├── ui/                         # shadcn/ui components
│   │   ├── layout/                     # Layout components (Header, Sidebar)
│   │   ├── dashboard/                  # Dashboard components
│   │   ├── jobs/                       # Job management components
│   │   ├── projects/                   # Project components
│   │   └── tools/                      # Tool execution components
│   │
│   ├── pages/                          # Page components (routes)
│   │   ├── Auth.tsx                    # Authentication page
│   │   ├── Index.tsx                   # Dashboard/home
│   │   ├── Projects.tsx                # Project management
│   │   ├── Jobs.tsx                    # Job monitoring
│   │   ├── offensive/                  # Offensive tools pages
│   │   └── defensive/                  # Defensive tools pages
│   │
│   ├── hooks/                          # Custom React hooks
│   │   ├── useAuth.tsx                 # Authentication state
│   │   ├── useJobs.tsx                 # Job management
│   │   ├── useProjects.tsx             # Project management
│   │   └── useProfile.tsx              # User profile
│   │
│   ├── lib/                            # Utilities
│   │   ├── api.ts                      # Tool Runner API client (NEW)
│   │   ├── env.ts                      # Environment config
│   │   ├── validation.ts               # Input validation
│   │   └── utils.ts                    # Helper functions
│   │
│   └── integrations/                  # External integrations
│       └── supabase/                    # Supabase client
│           ├── client.ts
│           └── types.ts
│
├── runner/                             # Tool Runner microservice
│   ├── package.json                    # Runner dependencies
│   ├── tsconfig.json                   # TypeScript config
│   ├── Dockerfile                       # Runner Docker image
│   │
│   └── src/                            # Runner source code
│       ├── index.ts                    # Main entry point
│       ├── api.ts                      # REST API server
│       ├── worker.ts                   # BullMQ worker
│       ├── docker.ts                   # Docker execution engine
│       ├── manifest.ts                 # Tool manifest parser
│       ├── parsers.ts                  # Output parsers (Nmap, etc.)
│       ├── storage.ts                  # Supabase Storage integration
│       ├── supabase.ts                 # Supabase client & helpers
│       ├── config.ts                   # Configuration management
│       ├── logger.ts                   # Structured logging
│       ├── types.ts                    # TypeScript types
│       ├── database.types.ts          # Database type definitions
│       │
│       └── __tests__/                  # Tests
│           ├── manifest.test.ts        # Manifest parser tests
│           └── docker.test.ts          # Docker execution tests
│
├── tools/                               # Security tool manifests & images
│   ├── nmap.yaml                       # Nmap tool manifest
│   │
│   └── nmap-runner/                    # Nmap Docker image
│       ├── Dockerfile                  # Nmap container image
│       └── entrypoint.sh               # Nmap execution script
│
├── supabase/                            # Supabase configuration
│   ├── config.toml                     # Supabase project config
│   │
│   ├── migrations/                     # Database migrations
│   │   ├── 20250115010000_phase1_schema.sql      # Phase 1 schema
│   │   └── 20250115010001_phase1_seed_data.sql   # Seed data
│   │
│   └── functions/                      # Supabase Edge Functions
│       └── process-job/                # Job processing function
│
└── docs/                                # Documentation
    ├── ARCHITECTURE.md                 # System architecture
    └── SECURITY.md                      # Security guidelines
```

## Key Files Created/Modified in Phase 1

### Database
- `supabase/migrations/20250115010000_phase1_schema.sql` - Core schema with RLS
- `supabase/migrations/20250115010001_phase1_seed_data.sql` - Seed data & triggers

### Tool Runner
- `runner/src/index.ts` - Main entry (worker + API)
- `runner/src/api.ts` - REST API endpoints
- `runner/src/worker.ts` - BullMQ job processor
- `runner/src/docker.ts` - Docker container execution
- `runner/src/manifest.ts` - Tool manifest YAML parser
- `runner/src/parsers.ts` - Output parsers (Nmap XML)
- `runner/src/storage.ts` - Supabase Storage integration
- `runner/src/config.ts` - Environment config
- `runner/src/logger.ts` - Winston logging

### Tools
- `tools/nmap.yaml` - Nmap tool manifest
- `tools/nmap-runner/Dockerfile` - Nmap Docker image
- `tools/nmap-runner/entrypoint.sh` - Nmap execution script

### Frontend
- `src/lib/api.ts` - Tool Runner API client (NEW)

### Documentation
- `README.md` - Updated main README
- `README_PHASE1.md` - Phase 1 detailed guide
- `PHASE2_CHECKLIST.md` - Phase 2 task list
- `Makefile` - Development convenience commands
- `demo.sh` - Demonstration script

### Infrastructure
- `docker-compose.yml` - Local dev services (Postgres, Redis)

## File Count Summary

- **Database migrations**: 2 files
- **Tool Runner source**: 11 TypeScript files
- **Tool manifests/images**: 3 files
- **Frontend API integration**: 1 new file
- **Documentation**: 6 files
- **Configuration**: 4 files (Makefile, docker-compose, etc.)

**Total new/modified files in Phase 1: ~30+**

## Next Phase Files (Not Yet Created)

- `runner/src/scope.ts` - Scope validation (Phase 2)
- `runner/src/__tests__/security.test.ts` - Security tests (Phase 2)
- `src/pages/WorkflowEditor.tsx` - Workflow builder (Phase 3)
- `runner/src/workflow-engine.ts` - Workflow executor (Phase 3)
- `runner/src/integrations/` - Integration connectors (Phase 4)
- `src/pages/Analytics.tsx` - Analytics dashboard (Phase 5)
- `supabase/migrations/...phase6...sql` - Multi-tenant RLS (Phase 6)

