# AEGIS Testing Guide

## ✅ Services Status

All services are now running:

- **Redis**: ✅ Running (Docker container `aegis-redis`)
- **Runner**: ✅ Running on http://localhost:3001
- **Frontend**: ✅ Running on http://localhost:8080

## 🌐 Testing in Browser

### 1. Open the Application

Open your browser and navigate to:
```
http://localhost:8080
```

Or if Vite is on port 5173:
```
http://localhost:5173
```

### 2. Test Runner Connection

The frontend should automatically check runner health. You can verify:

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "...",
  "uptimeSeconds": ...,
  "redis": { "status": "ok" },
  "docker": { "status": "ok" },
  "supabase": { "status": "ok" }
}
```

### 3. Test Features

#### A. Login/Authentication
- Navigate to login page
- Use your Supabase credentials
- Verify authentication works

#### B. Dashboard
- Check if dashboard loads
- Verify real-time metrics
- Test navigation

#### C. Tool Execution
- Go to any tool page (e.g., Nmap, Nuclei)
- Create a new job
- Verify job is queued and executed
- Check job logs

#### D. New Backend APIs
- **AI Copilot**: Should now use real API (not mock)
- **Threat Intel**: Test IP reputation lookup
- **Pentest**: Test Nmap scan
- **Guardian/Strike**: Test agent management

### 4. Check Console for Errors

Open browser DevTools (F12) and check:
- **Console tab**: Look for errors
- **Network tab**: Verify API calls are being made
- **Application tab**: Check localStorage/sessionStorage

## 🔧 Troubleshooting

### Runner Not Responding

1. Check if Redis is running:
   ```bash
   docker ps | grep redis
   ```

2. Check runner logs:
   ```bash
   tail -f /tmp/runner.log
   ```

3. Restart runner:
   ```bash
   cd runner
   npm run dev
   ```

### Frontend Not Loading

1. Check if Vite is running:
   ```bash
   lsof -ti:8080
   lsof -ti:5173
   ```

2. Check frontend logs:
   ```bash
   tail -f /tmp/frontend.log
   ```

3. Restart frontend:
   ```bash
   npm run dev
   ```

### API Errors

1. Check if backend API is running (if you started it):
   ```bash
   curl http://localhost:8000/api/health
   ```

2. Check environment variables:
   - `VITE_RUNNER_URL` should be `http://localhost:3001`
   - `VITE_API_URL` should be `http://localhost:8000` (if using new backend)

## 📝 Quick Start Script

Use the provided script to start all services:

```bash
./START_SERVERS.sh
```

This will:
- Start Redis if not running
- Start Runner if not running
- Start Frontend if not running
- Show status of all services

## 🎯 Expected Behavior

### Working Features:
- ✅ Login/Logout
- ✅ Dashboard with real-time stats
- ✅ Tool execution via runner
- ✅ Job monitoring
- ✅ AI Copilot (now using real API)
- ✅ Navigation between modules

### New Backend Features (if backend API is running):
- ✅ AI Copilot with real LLM
- ✅ Threat Intelligence lookups
- ✅ Penetration testing scans
- ✅ SQL Injection testing
- ✅ Phishing campaign management
- ✅ WiFi assessment
- ✅ Guardian/Strike agent management
- ✅ Plugin ecosystem
- ✅ SaaS features

## 🐛 Common Issues

### Issue: "Runner unavailable"
**Solution**: Check Redis is running and runner can connect:
```bash
docker-compose up -d redis
```

### Issue: "CORS error"
**Solution**: Check `RUNNER_ALLOWED_ORIGINS` in runner config includes your frontend URL

### Issue: "API 404 errors"
**Solution**: 
- If using new backend API, make sure it's running on port 8000
- Check `VITE_API_URL` in frontend `.env`

### Issue: "Jobs not executing"
**Solution**:
- Check Docker is running: `docker ps`
- Check runner logs for errors
- Verify tool Docker images are built

## 📊 Monitoring

### Check Service Health

```bash
# Redis
docker ps | grep redis

# Runner
curl http://localhost:3001/health

# Frontend
curl http://localhost:8080

# Backend API (if running)
curl http://localhost:8000/api/health
```

### View Logs

```bash
# Runner logs
tail -f /tmp/runner.log

# Frontend logs
tail -f /tmp/frontend.log

# Docker logs
docker logs aegis-redis
```

## 🚀 Next Steps

1. **Test all modules** in the browser
2. **Verify tool execution** works end-to-end
3. **Test new backend APIs** (if backend is running)
4. **Check for any console errors**
5. **Report any issues** you encounter

---

**Status**: ✅ All services running and ready for testing!
