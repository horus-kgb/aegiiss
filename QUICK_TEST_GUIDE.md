# Quick Visual Testing Guide

## 🚀 Start the Application

### Step 1: Install Dependencies (if not already done)

```bash
# From project root
npm install

# Install runner dependencies
cd runner && npm install && cd ..
```

### Step 2: Configure Environment

Create `.env.local` file with your Supabase credentials:

```bash
cp .env.example .env.local
# Then edit .env.local with your actual Supabase URL and key
```

**Note**: For visual testing without Supabase, you can still run the app - some features will show mock data or errors.

### Step 3: Start Development Servers

**Terminal 1 - Frontend:**
```bash
npm run dev
```

**Terminal 2 - Tool Runner (Optional):**
```bash
cd runner
npm run dev
```

### Step 4: Access the Application

Open your browser to:
- **Frontend**: http://localhost:5173 (or port shown in terminal)
- **Tool Runner API**: http://localhost:3001/health

## 📋 Visual Testing Checklist

### ✅ Authentication
1. Navigate to `/auth` - Login page should load
2. Try signing up (requires Supabase setup)
3. Check error handling for invalid credentials

### ✅ Dashboard
1. After login, view main dashboard (`/`)
2. Check metrics cards display
3. Verify active jobs widget
4. Check recent activity feed

### ✅ Projects Page
1. Navigate to `/projects`
2. View project list (or empty state)
3. Click "New Project" button
4. Fill in project creation form
5. Submit and verify project appears

### ✅ Engagements
1. Open a project
2. Create new engagement
3. Toggle "Lab Mode" switch
4. Edit scope YAML
5. Save engagement

### ✅ Tools & Jobs (Phase 1)
1. Navigate to `/offensive` or `/defensive`
2. Browse tool cards
3. Click on a tool (e.g., Nmap)
4. Fill tool execution form:
   - Select engagement
   - Enter target (e.g., `example.com`)
   - Configure parameters
5. Submit job
6. View job in `/jobs` page
7. Monitor real-time logs (if runner is running)

### ✅ Telemetry Explorer (Phase 2)
1. Navigate to `/telemetry`
2. View telemetry events table
3. Test filters:
   - Filter by source (Zeek, Suricata, etc.)
   - Filter by event type
   - Filter by date range
4. Export CSV (should download file)

### ✅ Detection Validation (Phase 2)
1. Navigate to `/detection-validation`
2. View validation runs dashboard
3. Click "Run Validation" button
4. Fill validation form (if implemented)
5. View validation results and scores

### ✅ Job Monitoring
1. Navigate to `/jobs`
2. View active and completed jobs
3. Click on a job to see:
   - Real-time logs
   - Artifacts list
   - Findings discovered
4. Test job cancellation (kill button)

## 🐛 Common Issues & Solutions

### Frontend won't start
```bash
# Check if port 5173 is in use
lsof -i :5173

# Or use different port
npm run dev -- --port 3000
```

### "Missing Supabase credentials" error
- Check `.env.local` exists
- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set
- Restart dev server after changing `.env.local`

### Tool Runner won't start
```bash
# Check Redis is running (if using BullMQ)
docker ps | grep redis

# Or start Redis
docker-compose up -d redis

# Check environment variables
cd runner
cat .env  # Or check if SUPABASE_SERVICE_KEY is set
```

### No data visible
- Supabase database may not have migrations applied
- Check browser console for errors
- Verify Supabase project is active

## 📸 What to Look For

### UI Elements
- ✅ Responsive sidebar navigation
- ✅ Header with user menu
- ✅ Card-based layouts
- ✅ Loading states (spinners)
- ✅ Error messages (toast notifications)
- ✅ Empty states when no data
- ✅ Filter and search functionality

### Functionality
- ✅ Form validation (try submitting empty forms)
- ✅ Real-time updates (if Supabase realtime enabled)
- ✅ Navigation between pages
- ✅ Role-based UI (different views for admin/red/blue)
- ✅ Job status updates
- ✅ File uploads (artifacts)

## 🎯 Quick Visual Test Scenarios

### Scenario 1: Basic Navigation
1. Open app → Login → Dashboard
2. Navigate through all main pages:
   - Projects → Engagements → Tools → Jobs → Reports
3. Verify sidebar highlights active page
4. Check mobile responsiveness (resize browser)

### Scenario 2: Create and Run Job
1. Create project → Create engagement (lab_mode=true)
2. Go to Offensive Tools → Select Nmap
3. Fill execution form → Submit
4. Navigate to Jobs page
5. Watch job progress (if runner connected)

### Scenario 3: View Data
1. Navigate to Telemetry Explorer
2. Check if events display (may be empty initially)
3. Navigate to Detection Validation
4. Check dashboard metrics
5. View Reports page

## 🔍 Browser Developer Tools

Open browser DevTools (F12) and check:

**Console Tab:**
- Look for JavaScript errors
- Check network requests
- Verify Supabase connection

**Network Tab:**
- Verify API calls to Supabase
- Check Tool Runner API calls (if runner running)
- Look for failed requests

**Application/Storage Tab:**
- Check localStorage for auth tokens
- Verify Supabase session storage

## 🎨 UI Testing Checklist

- [ ] All pages load without errors
- [ ] Navigation works smoothly
- [ ] Forms validate input correctly
- [ ] Error messages display properly
- [ ] Loading states appear during async operations
- [ ] Responsive design works on different screen sizes
- [ ] Dark/light theme works (if implemented)
- [ ] Tooltips and help text appear
- [ ] Modals/dialogs open and close correctly
- [ ] Tables sort and filter properly

---

**Ready to start? Run `npm run dev` and open http://localhost:5173** 🚀

