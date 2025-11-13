# Visual Testing Guide - AEGIS

## 🌐 Application is Running!

**Frontend URL**: http://localhost:8082

The development server is running and ready for visual testing.

## 📋 Step-by-Step Visual Test Plan

### 1. **Initial Load & Authentication**

1. Open browser to http://localhost:8082
2. You should see:
   - **Login/Auth page** (if not logged in)
   - Clean, modern UI with Tailwind styling
   - Responsive navigation
3. **What to check:**
   - ✅ Page loads without errors
   - ✅ No console errors (F12 → Console)
   - ✅ UI is responsive

### 2. **Navigation & Layout**

1. After login (or if already logged in):
   - **Sidebar Navigation** (left side)
     - Dashboard icon
     - Projects
     - Offensive Tools
     - Defensive Tools
     - Telemetry (Phase 2)
     - Detection Validation (Phase 2)
     - Jobs
     - Reports
     - Settings

2. **Header** (top)
   - User menu/avatar
   - Notifications (if any)
   - Theme toggle (if implemented)

3. **What to check:**
   - ✅ Sidebar collapses/expands
   - ✅ Active page highlighted
   - ✅ Smooth transitions

### 3. **Dashboard Page** (`/`)

**Visual Elements:**
- Metrics cards (Total Jobs, Active, Completed, etc.)
- Active Jobs widget
- Recent Activity feed
- Charts/graphs (if implemented)

**Test Actions:**
1. View dashboard
2. Click on metric cards
3. Check if data loads (may be empty initially)
4. Verify loading states appear

### 4. **Projects Page** (`/projects`)

**Visual Elements:**
- Project cards grid/list
- "New Project" button
- Search bar
- Filter options
- Project statistics

**Test Actions:**
1. Click "New Project" button
2. Fill in project creation form:
   - Project name
   - Description
   - (Optional) Organization
3. Submit form
4. Verify project appears in list
5. Click on project card
6. Test search/filter functionality

### 5. **Create Engagement** (within Project)

**Visual Elements:**
- Engagement form
- **Lab Mode toggle** (important!)
- Scope YAML editor
- Status selector

**Test Actions:**
1. Create engagement
2. **Toggle Lab Mode ON** (required for destructive tools)
3. Edit scope YAML:
   ```yaml
   targets:
     - example.com
     - 192.168.1.0/24
   ```
4. Save engagement
5. Verify engagement appears in list

### 6. **Tool Execution** (`/offensive` or `/defensive`)

**Visual Elements:**
- Tool cards grid
- Tool categories (recon, vuln, exploit, etc.)
- Tool execution modal/dialog
- Parameter forms

**Test Actions:**
1. Navigate to Offensive Tools (`/offensive`)
2. Browse tool cards:
   - Nmap (Alpha Scanner)
   - Nuclei (Beta Engine)
   - Amass
   - SQLMap
   - etc.
3. Click on a tool (e.g., Nmap)
4. Tool execution dialog opens
5. Fill in parameters:
   - Select engagement (with lab_mode=true)
   - Enter target: `example.com`
   - Configure ports: `80,443`
   - Select scan type: `-sV`
6. Click "Run" or "Execute"
7. Job should be created

### 7. **Jobs Page** (`/jobs`)

**Visual Elements:**
- Job list/table
- Status badges (queued, running, completed, failed)
- Progress indicators
- Real-time log viewer
- Artifacts list
- Findings list

**Test Actions:**
1. Navigate to Jobs (`/jobs`)
2. View job list
3. Click on a job to view details
4. **Watch for:**
   - Real-time log updates (if runner connected)
   - Progress bar updates
   - Status changes
   - Artifact downloads
   - Findings discovery

### 8. **Telemetry Explorer** (`/telemetry`) - Phase 2

**Visual Elements:**
- Telemetry events table
- Filter panel:
  - Source dropdown (Zeek, Suricata, osquery, etc.)
  - Event type filter
  - Date range picker
  - Search box
- Export CSV button

**Test Actions:**
1. Navigate to Telemetry Explorer
2. View events table (may be empty)
3. Test filters:
   - Select source: "zeek"
   - Select event type
   - Set date range
   - Search for keywords
4. Click "Export CSV"
5. Verify download starts

### 9. **Detection Validation** (`/detection-validation`) - Phase 2

**Visual Elements:**
- Validation runs dashboard
- Score cards (Total Runs, Average Score, Completed)
- Runs table with:
  - Run name
  - Status badge
  - Score percentage
  - Detection rate
  - Timestamp
- "Run Validation" button

**Test Actions:**
1. Navigate to Detection Validation
2. View dashboard metrics
3. Click "Run Validation" (if implemented)
4. View run history
5. Click on a run to see details

### 10. **Reports Page** (`/reports`)

**Visual Elements:**
- Report list
- Findings summary
- Compliance heatmap
- Export options

**Test Actions:**
1. Navigate to Reports
2. View available reports
3. Check findings aggregation
4. Test report export

## 🎨 UI/UX Visual Checks

### Color & Styling
- [ ] Consistent color scheme throughout
- [ ] Proper contrast for readability
- [ ] Hover effects on interactive elements
- [ ] Focus states for accessibility
- [ ] Loading spinners/skeletons

### Responsiveness
- [ ] Desktop view (1920x1080)
- [ ] Tablet view (768px width)
- [ ] Mobile view (375px width)
- [ ] Sidebar collapses on mobile
- [ ] Tables scroll horizontally on small screens

### Interactions
- [ ] Button clicks respond
- [ ] Forms validate input
- [ ] Modals open/close smoothly
- [ ] Dropdowns work correctly
- [ ] Tabs switch properly
- [ ] Tooltips appear on hover

### Error States
- [ ] Error messages display clearly
- [ ] Empty states show helpful messages
- [ ] Loading states don't flash
- [ ] Network errors handled gracefully

## 🔍 Browser Console Checks

Open DevTools (F12) and verify:

**Console Tab:**
- ✅ No red errors
- ✅ Warnings are acceptable
- ✅ Supabase connection logs (if configured)
- ✅ API calls logged

**Network Tab:**
- ✅ Requests to Supabase succeed (if configured)
- ✅ No 404 errors
- ✅ Assets load correctly
- ✅ API calls to Tool Runner (if running)

## 🧪 Test Scenarios to Try

### Scenario A: Complete Job Flow
1. Create Project → Create Engagement (lab_mode=true)
2. Go to Offensive Tools → Select Nmap
3. Execute job with target `example.com`
4. Navigate to Jobs → Watch job progress
5. View logs, artifacts, and findings

### Scenario B: Data Exploration
1. Navigate to Telemetry Explorer
2. Apply various filters
3. Export data as CSV
4. Navigate to Detection Validation
5. View validation metrics

### Scenario C: Navigation Flow
1. Start at Dashboard
2. Navigate through all main sections
3. Verify breadcrumbs (if present)
4. Check back button works
5. Test direct URL navigation

## 📸 Screenshots to Capture

For documentation, capture:
1. Dashboard overview
2. Project creation form
3. Engagement with Lab Mode ON
4. Tool execution dialog
5. Job details with logs
6. Telemetry Explorer with filters
7. Detection Validation dashboard

## ⚠️ Expected Behaviors

### Without Supabase Setup
- ✅ UI loads and displays
- ⚠️ Login won't work (redirects to auth)
- ⚠️ Data operations show errors
- ✅ Navigation still works
- ✅ Forms validate locally

### With Supabase Setup
- ✅ Full authentication
- ✅ Real-time data updates
- ✅ Job execution works
- ✅ Database persistence
- ✅ User roles enforced

## 🐛 Common Visual Issues

### Issue: Blank white page
**Check:**
- Browser console for errors
- Network tab for failed requests
- Environment variables set correctly

### Issue: Styles look broken
**Check:**
- Tailwind CSS loading
- Browser cache (hard refresh: Ctrl+Shift+R)
- Build assets present

### Issue: Navigation not working
**Check:**
- React Router is working
- Routes are defined correctly
- Authentication state

---

## 🚀 Quick Start Commands

```bash
# Start frontend (already running on port 8082)
npm run dev

# Start Tool Runner (optional, in separate terminal)
cd runner && npm run dev

# Run E2E tests (visual browser testing)
npm run test:e2e:headed
```

**Your application is ready for visual testing at: http://localhost:8082** 🎉

