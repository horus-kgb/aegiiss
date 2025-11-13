# 🚀 AEGIS Quick Start Guide

## First Time Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
# Copy example configuration
cp .env.example .env.local

# Edit .env.local with your Supabase credentials
nano .env.local  # or use your preferred editor
```

**Required:**
- `VITE_SUPABASE_URL` - From Supabase dashboard
- `VITE_SUPABASE_ANON_KEY` - From Supabase dashboard

**Optional:**
- `VITE_RUNNER_URL` - External job runner URL
- `VITE_RUNNER_KEY` - Runner API key

### 3. Apply Database Migrations
```bash
# If using Supabase CLI
supabase migration up

# Or manually in Supabase SQL editor
# Run: supabase/migrations/20250115000000_performance_indexes.sql
```

### 4. Start Development Server
```bash
# Web version (http://localhost:8080)
npm run dev

# OR Desktop version (Electron wrapper)
npm run electron:dev
```

---

## 📖 Common Commands

### Development
```bash
npm run dev              # Web development server
npm run electron:dev     # Desktop app development
npm run lint             # Check code quality
npm run preview          # Preview production build
```

### Building
```bash
npm run build                    # Web production build
npm run electron:build:win       # Windows installer
npm run electron:build:mac       # macOS installer
npm run electron:build:linux     # Linux installer
npm run electron:dist            # All platforms
```

### Testing
```bash
npm run test:e2e         # Run E2E tests headless
npm run test:e2e:headed  # Run E2E tests with browser
```

---

## 🔧 Configuration

### Session Timeout
The authentication session timeout is now configurable:
- Default: 5000ms (5 seconds)
- Configure via localStorage key: `aegis-session-timeout`
- Or through Settings UI (coming soon)

### Lab Mode
Lab Mode enables destructive security tools:
- Secure modal with audit trail
- Requires detailed justification
- Logged for compliance

### Report Exports
Reports can be exported in multiple formats:
- JSON: Full structured data
- CSV: Spreadsheet-compatible

---

## 🐛 Troubleshooting

### "Missing environment variables" Error
**Solution:** Check that `.env.local` exists and has correct values
```bash
cp .env.example .env.local
# Edit with your credentials
```

### Electron App Won't Start
**Solution:** Ensure Vite dev server is running first
```bash
# Terminal 1
npm run dev

# Terminal 2
npm run electron:dev
```

### Slow Database Queries
**Solution:** Apply the performance indexes migration
```bash
supabase migration up
```

### Build Errors
**Solution:** Clean and reinstall dependencies
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Documentation

- **Architecture:** See `docs/ARCHITECTURE.md`
- **Security:** See `docs/SECURITY.md`
- **Improvements:** See `IMPROVEMENTS_COMPLETE.md`
- **Electron Setup:** See `electron/` directory

---

## 🆘 Need Help?

1. Check the documentation files
2. Review error messages carefully
3. Check browser console for errors
4. Verify environment variables are set
5. Ensure Supabase project is active

---

**Happy Hacking! 🔐**
