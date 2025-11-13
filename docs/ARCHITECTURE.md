# AEGIS Architecture Documentation

## Overview

AEGIS is a comprehensive cybersecurity platform built with React, TypeScript, and Supabase. This document outlines the system architecture, design patterns, and key components.

## Tech Stack

### Frontend
- **React 18**: UI framework with hooks and concurrent features
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: High-quality component library
- **React Router**: Client-side routing
- **React Query (TanStack Query)**: Server state management

### Backend & Services
- **Supabase**: Backend-as-a-Service
  - PostgreSQL database with Row-Level Security
  - Authentication & authorization
  - Real-time subscriptions
  - Storage buckets for artifacts
  - Edge Functions for serverless operations

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui base components
│   ├── layout/         # Layout components (Header, Sidebar)
│   ├── dashboard/      # Dashboard-specific components
│   ├── jobs/            # Job management components
│   ├── projects/       # Project management components
│   ├── tools/          # Security tool components
│   └── ErrorBoundary.tsx
├── hooks/              # Custom React hooks
│   ├── useAuth.tsx     # Authentication state
│   ├── useJobs.tsx     # Job management
│   ├── useProjects.tsx # Project management
│   ├── useProfile.tsx  # User profile
│   └── useLabMode.tsx  # Lab mode safety
├── lib/                # Utility functions
│   ├── env.ts          # Environment configuration
│   ├── validation.ts   # Input validation
│   ├── runner.ts       # External runner integration
│   └── jobExecutor.ts  # Job execution logic
├── pages/              # Page components (routes)
│   ├── offensive/      # Offensive security tools
│   └── defensive/      # Defensive security tools
└── integrations/       # External service integrations
    └── supabase/       # Supabase client and types
```

## Architecture Patterns

### Authentication & Authorization

**Authentication Flow:**
1. User authenticates via Supabase Auth
2. Session stored in localStorage
3. `useAuth` hook provides auth state
4. Protected routes check authentication

**Authorization:**
- Role-Based Access Control (RBAC) via `RoleProtectedRoute`
- Roles: admin, red, blue, purple, viewer
- Row-Level Security (RLS) at database level

### State Management

**Server State:**
- React Query for all server data
- Automatic caching and refetching
- Optimistic updates for mutations
- Real-time updates via Supabase subscriptions

**Client State:**
- React hooks (useState, useReducer)
- Context API for global state (auth, lab mode)
- No external state management library needed

### Data Flow

```
User Action
  ↓
Component Event Handler
  ↓
React Query Mutation/Query
  ↓
Supabase Client
  ↓
PostgreSQL Database (with RLS)
  ↓
Response → React Query Cache
  ↓
Component Re-render
```

## Key Components

### Error Handling
- **ErrorBoundary**: Catches React errors
- **Error logging**: Console in dev, Sentry-ready in prod
- **Graceful degradation**: Fallback UI for errors

### Performance Optimization
- **Code splitting**: Lazy loading for routes
- **Memoization**: useMemo, useCallback for expensive operations
- **React Query caching**: Reduces redundant API calls

### Security Features
- **Input validation**: Zod schemas for all inputs
- **XSS prevention**: React's built-in escaping + sanitization
- **CSRF protection**: Supabase handles tokens
- **SQL injection**: Parameterized queries (Supabase default)

## Database Schema

### Core Tables
- `profiles`: User profile information
- `projects`: Security engagements
- `engagements`: Specific project engagements
- `jobs`: Tool execution jobs
- `findings`: Security findings from jobs
- `workflows`: Automated workflows
- `audit_logs`: Activity tracking

### Row-Level Security
All tables have RLS enabled with policies:
- Users can only access their own data
- Admins have broader access
- Read/write permissions based on role

## Job Execution Flow

1. **Job Creation**: User creates job via UI
2. **Validation**: Parameters validated against schemas
3. **Authorization**: Check user permissions and lab mode
4. **Execution**: 
   - Try external runner first
   - Fallback to Supabase Edge Function
   - Final fallback to local simulation
5. **Results**: Store logs, artifacts, findings
6. **Real-time Updates**: Broadcast status changes

## API Design

### Supabase Client Usage
```typescript
// Query data
const { data } = await supabase.from('jobs').select('*');

// Insert data
await supabase.from('jobs').insert({ name, tool, ... });

// Real-time subscription
supabase.channel('jobs')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'jobs' })
  .subscribe();
```

### Edge Functions
- `process-job`: Serverless job execution
- Invoked from client or via webhooks
- Can access database directly

## Deployment

### Environment Variables
- Required: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- Optional: `VITE_RUNNER_URL`, `VITE_RUNNER_KEY`

### Build Process
```bash
npm run build  # Production build
npm run dev    # Development server
```

### Deployment Targets
- Frontend: Vercel, Netlify, or static hosting
- Supabase: Hosted or self-hosted
- Runner: Docker container or serverless

## Security Considerations

1. **Environment Variables**: Never commit `.env.local`
2. **API Keys**: Use service role keys only server-side
3. **RLS Policies**: Always test with non-admin users
4. **Input Validation**: Validate on client and server
5. **Rate Limiting**: Implement at Edge Function level
6. **Audit Logging**: Track all sensitive operations

## Performance Considerations

1. **React Query**: Configured with 5min stale time
2. **Code Splitting**: Routes loaded on demand
3. **Memoization**: Used for expensive computations
4. **Database Indexes**: Ensure indexes on foreign keys
5. **Real-time Subscriptions**: Clean up on unmount

## Future Enhancements

- [ ] WebSocket for real-time job logs
- [ ] Advanced workflow builder UI
- [ ] Integration with more security tools
- [ ] Report generation and export
- [ ] Multi-tenancy support
- [ ] Advanced analytics dashboard

