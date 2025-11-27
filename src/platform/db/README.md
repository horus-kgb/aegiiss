# Core Data Layer

## Overview

The Core Data Layer provides comprehensive data management with Zod schemas, TypeScript types, database adapters, query helpers, versioned models, and data mappers. This layer does not touch or modify existing DB tables.

## Features

- **Zod Schemas**: Validation schemas for all data models
- **Types**: TypeScript types for type safety
- **Database Adapters**: Abstraction layer for database operations
- **Query Helpers**: Reusable query patterns
- **Versioned Models**: Support for schema evolution
- **Mappers**: Transform data between DB and platform formats

## Usage

```typescript
import { db } from '@/platform';

// Use schemas for validation
const validated = db.schemas.job.parse(jobData);

// Use adapters for database operations
const job = await db.adapters.jobs.findById('123');

// Use query helpers
const activeJobs = await db.queries.jobs.findActive();
```

## Safety

- Does not modify existing database tables
- Uses platform's own data structures
- Optional enhancement layer
- No breaking changes

