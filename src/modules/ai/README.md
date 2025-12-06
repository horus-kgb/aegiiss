# AI Security Module

This module provides AI-powered security assistance features.

## Features

1. **AI Security Copilot** - Chat interface for security questions and guidance
2. **AI Anomaly Detector** - ML-based pattern detection in logs
3. **AI Report Writer** - Automated report generation from scan results

## Architecture

All AI features are:
- Optional and sandboxed
- API-driven (no direct model execution in frontend)
- Isolated from core engines
- Non-breaking additions

## Usage

Import from `@/modules/ai`:

```typescript
import { SecurityCopilot } from '@/modules/ai/copilot';
import { AnomalyDetector } from '@/modules/ai/anomaly';
import { ReportWriter } from '@/modules/ai/reports';
```

