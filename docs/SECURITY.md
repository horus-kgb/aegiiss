# Security Best Practices

This document outlines security best practices for the AEGIS cybersecurity platform.

## Authentication & Authorization

### Password Requirements
- Minimum 8 characters
- Must include uppercase and lowercase letters
- Must include at least one number
- Must include at least one special character
- Strong passwords (12+ characters with all requirements) are recommended

### Role-Based Access Control (RBAC)
The platform implements role-based access control with the following roles:
- **admin**: Full system access
- **red**: Offensive security tools access
- **blue**: Defensive security tools access
- **purple**: Both offensive and defensive tools access
- **viewer**: Read-only access

## Input Validation & Sanitization

### SQL Injection Prevention
**IMPORTANT**: Supabase uses parameterized queries by default. Never concatenate user input directly into SQL queries.

✅ **Correct**:
```typescript
await supabase.from('jobs').insert({ name: userInput });
await supabase.from('jobs').update({ name: userInput }).eq('id', id);
```

❌ **Incorrect**:
```typescript
// NEVER do this
const query = `SELECT * FROM jobs WHERE name = '${userInput}'`;
```

### XSS Prevention
- All user-generated content is sanitized before rendering
- Use React's built-in XSS protection (automatic escaping)
- Use the `sanitizeHtml` function for manual HTML rendering

### Command Injection Prevention
- Never execute system commands with user input directly
- Use the `sanitizeCommand` function for command-line tool parameters
- Always validate and sanitize inputs before passing to external tools

## Environment Variables

### Required Variables
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

### Optional Variables
- `VITE_RUNNER_URL`: External job runner URL (if using)
- `VITE_RUNNER_KEY`: External job runner API key

### Security Notes
- Never commit `.env.local` to version control
- Use different keys for development and production
- Rotate keys periodically
- Never expose service role keys in frontend code

## Rate Limiting

Rate limiting should be implemented at the Supabase Edge Function level or via a reverse proxy (e.g., Cloudflare). The `validateRateLimit` function in `validation.ts` is a placeholder for client-side awareness but does not enforce limits.

Recommended rate limits:
- Authentication endpoints: 5 requests per minute per IP
- API endpoints: 100 requests per minute per user
- Job creation: 10 jobs per minute per user

## Lab Mode

Lab mode is a safety mechanism that prevents destructive operations on non-lab environments. Always verify lab mode is enabled before executing:
- Destructive scans
- Exploitation attempts
- Data exfiltration tools

## Data Protection

### Row-Level Security (RLS)
All database tables have Row-Level Security enabled:
- Users can only access their own data
- Policies enforce proper access controls
- Audit logs track all data access

### Audit Logging
All critical operations are logged:
- Job creation and execution
- Project and engagement management
- User authentication events
- Administrative actions

## Session Management

- Sessions are managed by Supabase Auth
- Auto-refresh is enabled for seamless user experience
- Session timeout: 1 week (configurable)
- Sessions are stored securely in localStorage (HTTPS required)

## Reporting Security Issues

If you discover a security vulnerability, please:
1. Do not create a public issue
2. Email security@yourdomain.com with details
3. Allow time for the issue to be addressed before disclosure

## Compliance

This platform is designed to support:
- SOC 2 compliance
- ISO 27001 alignment
- OWASP Top 10 mitigation
- NIST Cybersecurity Framework

