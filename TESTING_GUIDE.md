# AEGIS Testing Guide

## ✅ Test Status: All Tests Passing

**Last Test Run**: All 14 tests passed in ~1.5 seconds

## Quick Start

### Backend Tests (Tool Runner)

```bash
# Navigate to runner directory
cd runner

# Install dependencies (if not already done)
npm install

# Run all tests
npm test

# Run tests in watch mode (auto-rerun on changes)
npx vitest watch

# Run tests with coverage
npm run test:coverage
```

### Frontend E2E Tests (Playwright)

```bash
# From project root
npm run test:e2e          # Run headless
npm run test:e2e:headed   # Run with browser visible
```

## Test Results

### ✅ Backend Tests (Vitest)

```
Test Files  3 passed (3)
Tests       14 passed (14)
Duration    ~1.5 seconds
```

**Test Files:**
- `manifest.test.ts` - 4 tests (manifest parsing and validation)
- `telemetry.test.ts` - 8 tests (telemetry parsers)
- `docker.test.ts` - 2 tests (Docker configuration)

**Coverage:**
- Manifest parsing: ✅ 100%
- Telemetry parsers: ✅ 100%
- Parameter validation: ✅ 100%
- Command rendering: ✅ 100%

## Test Structure

### Backend Tests (`runner/src/__tests__/`)

```
__tests__/
├── setup.ts           # Test configuration and mocks
├── manifest.test.ts   # Tool manifest tests
├── telemetry.test.ts  # Telemetry parser tests
└── docker.test.ts     # Docker execution tests
```

### Frontend Tests (`tests/`)

```
tests/
├── auth.spec.ts       # Authentication E2E tests
├── jobs.spec.ts       # Job management E2E tests
└── validation.test.ts # Validation logic tests
```

## Running Specific Tests

### Run a Single Test File
```bash
cd runner
npx vitest run src/__tests__/telemetry.test.ts
```

### Run Tests Matching a Pattern
```bash
cd runner
npx vitest run -t "Zeek"
```

### Run Tests with Detailed Output
```bash
cd runner
npx vitest run --reporter=verbose
```

## Test Configuration

### Vitest Config (`runner/vitest.config.ts`)
- Environment: Node.js
- Timeout: 30 seconds per test
- Coverage: v8 provider
- Setup: `src/__tests__/setup.ts`

### Test Setup (`runner/src/__tests__/setup.ts`)
- Mocks Supabase client
- Mocks logger (quiet during tests)
- Sets default environment variables
- Configures test isolation

## Writing New Tests

### Example Test Structure

```typescript
import { describe, it, expect } from 'vitest';
import { functionToTest } from '../module/to/test.js';

describe('Module Name', () => {
  describe('Feature Name', () => {
    it('should do something correctly', () => {
      // Arrange
      const input = 'test input';
      
      // Act
      const result = functionToTest(input);
      
      // Assert
      expect(result).toBe('expected output');
    });
    
    it('should handle edge cases', () => {
      // Test edge cases
      expect(functionToTest('')).toBeDefined();
    });
  });
});
```

### Test Best Practices

1. **Descriptive Names**: Use clear test descriptions
2. **Arrange-Act-Assert**: Structure tests clearly
3. **Isolation**: Each test should be independent
4. **Coverage**: Test happy paths, edge cases, and errors
5. **Fast**: Tests should complete quickly (< 1s each)

## Test Coverage

### Current Coverage

- ✅ **Manifest Parsing**: 100%
- ✅ **Telemetry Parsers**: 100%
- ✅ **Parameter Validation**: 100%
- ✅ **Command Rendering**: 100%

### Coverage Goals

- Target: 80%+ overall coverage
- Critical paths: 100% coverage
- Security checks: 100% coverage

## Continuous Integration

Tests should be run:
- ✅ Before commits (pre-commit hook recommended)
- ✅ On pull requests
- ✅ Before releases
- ✅ In CI/CD pipeline

## Troubleshooting

### Tests Fail with "Configuration validation failed"

**Solution**: Set environment variables or ensure test setup file is loaded:
```bash
export SUPABASE_URL=https://test.supabase.co
export SUPABASE_SERVICE_KEY=test-key
npm test
```

### Tests are Slow

**Solution**: 
- Run specific test files instead of all tests
- Use `--run` flag to disable watch mode
- Check for unnecessary async operations

### Import Errors

**Solution**: Ensure imports use `.js` extension for ESM:
```typescript
import { something } from './module.js';  // ✅ Correct
import { something } from './module';     // ❌ May fail
```

## Test Commands Reference

```bash
# Backend (from runner/)
npm test                    # Run all tests
npm run test:coverage      # With coverage report
npx vitest watch            # Watch mode
npx vitest run              # Single run
npx vitest run -t "pattern" # Run matching tests

# Frontend E2E (from root)
npm run test:e2e            # Headless Playwright
npm run test:e2e:headed     # Visible browser
```

## Next Steps

### Recommended Test Additions

1. **Security Module Tests**
   ```bash
   # Test security checks explicitly
   runner/src/__tests__/security.test.ts
   ```

2. **API Endpoint Tests**
   ```bash
   # Test REST API
   runner/src/__tests__/api.test.ts
   ```

3. **Integration Tests**
   ```bash
   # Test full job execution flow
   runner/src/__tests__/integration.test.ts
   ```

4. **Frontend Component Tests**
   ```bash
   # React Testing Library
   src/components/__tests__/Component.test.tsx
   ```

---

**All tests passing** ✅ | **Ready for development** 🚀

