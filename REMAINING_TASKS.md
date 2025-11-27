# Remaining Tasks & Next Steps

## ✅ Completed

1. **Job Creation & Execution** - Working
2. **Job Monitor** - Real-time logs, progress, findings, artifacts
3. **Navigation** - Auto-navigate to job monitor after creation
4. **Progress Updates** - Real-time progress with scanning status
5. **Notifications** - Real-time notifications from jobs and findings
6. **Settings Page** - Profile updates, admin sections
7. **Sidebar** - Responsive sidebar with mobile support
8. **Autopilot Module** - Complete architecture (needs production integration)
9. **UI Fixes** - Duplicate close buttons, missing imports

## 🔄 Remaining Tasks

### 1. **Tool Pages Migration** (High Priority)

**Issue**: Tool pages still use hardcoded arrays instead of loading from database.

**Files to Update**:
- `src/pages/OffensiveTools.tsx` - Uses hardcoded `offensiveTools` array
- `src/pages/offensive/Reconnaissance.tsx` - Uses hardcoded `reconTools` array
- `src/pages/offensive/Exploitation.tsx` - Uses hardcoded `exploitTools` array
- `src/pages/offensive/PostExploitation.tsx` - Uses hardcoded tools array
- `src/pages/offensive/VulnerabilityAssessment.tsx` - Uses hardcoded tools array
- `src/pages/DefensiveTools.tsx` - Uses hardcoded `defensiveTools` array
- `src/pages/defensive/Monitoring.tsx` - Uses hardcoded tools array
- `src/pages/defensive/ThreatHunting.tsx` - Uses hardcoded tools array
- `src/pages/defensive/IncidentResponse.tsx` - Uses hardcoded tools array
- `src/pages/defensive/Forensics.tsx` - Uses hardcoded tools array

**Solution**: 
- Create a `useTools` hook that fetches all tools from database
- Filter tools by category
- Replace hardcoded arrays with database queries

**Example**:
```typescript
// Instead of:
const reconTools = [{ name: "Nmap", ... }, ...];

// Use:
const { data: tools } = useTools();
const reconTools = tools?.filter(t => t.category === 'recon') || [];
```

### 2. **Tool Manifests in Database** (High Priority)

**Issue**: Only Nmap has a complete manifest in the database. Other tools need manifests.

**Tools Needing Manifests**:
- ✅ Nmap (already in seed data)
- ❌ Nuclei
- ❌ SQLMap
- ❌ Amass
- ❌ theHarvester
- ❌ Metasploit
- ❌ Suricata
- ❌ Zeek
- ❌ osquery
- ❌ Trivy
- ❌ Masscan
- ❌ Subfinder
- ❌ DNSRecon
- ❌ Recon-ng
- ❌ And others...

**Solution**: 
- Add tool manifests to `supabase/migrations/20250115010001_phase1_seed_data.sql`
- Or create a new migration file
- Each tool needs complete YAML manifest with:
  - Image
  - Command
  - Parameters (name, type, required, default, description)
  - Output paths
  - Safety flags (destructive, requires_lab_mode, resource_limits)

**Example Manifest**:
```yaml
name: nuclei
image: projectdiscovery/nuclei:latest
command: ["nuclei", "-u", "{{params.target}}", "-o", "/out/nuclei.json", "-json"]
parameters:
  - name: target
    type: string
    required: true
    description: Target URL or domain
  - name: templates
    type: string
    default: ""
    description: Comma-separated template IDs
output:
  - path: /out/nuclei.json
    type: json
    parser: nuclei
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 600
```

### 3. **Autopilot Production Integration** (Medium Priority)

**Issue**: Autopilot module has placeholder code that needs production integration.

**Files with Placeholders**:
- `src/platform/autopilot/scheduler/bullmq-scheduler.ts` - Needs BullMQ integration
- `src/platform/autopilot/executor/index.ts` - Needs runner API integration
- `src/platform/autopilot/safety/index.ts` - Needs security checks integration
- `src/platform/autopilot/monitoring/index.ts` - Needs SSE connection
- `src/platform/autopilot/notifications/channels/email.ts` - Needs nodemailer

**Solution**: Replace placeholder code with actual implementations using existing systems.

### 4. **Tool Parameter Validation** (Medium Priority)

**Issue**: Some tools may not have complete parameter definitions, causing execution failures.

**Solution**:
- Review all tool manifests for completeness
- Ensure all required parameters are defined
- Add default values where appropriate
- Test each tool's parameter form

### 5. **Database Migration for Autopilot** (Low Priority)

**Issue**: Autopilot database tables need to be created.

**Solution**: Run migration in Supabase SQL Editor:
```sql
-- Run: supabase/migrations/20250120000000_autopilot_schema.sql
```

### 6. **Error Handling Improvements** (Low Priority)

**Issue**: Some error messages could be more user-friendly.

**Areas to Improve**:
- Tool execution failures
- Parameter validation errors
- Scope validation failures
- Network/API errors

### 7. **Testing** (Ongoing)

**Areas to Test**:
- Tool execution with various parameters
- Job monitoring and real-time updates
- Notifications
- Settings page
- Autopilot module (once integrated)

## Priority Order

1. **🔴 High Priority**:
   - Tool pages migration (load from database)
   - Add tool manifests to database
   - Complete tool parameter definitions

2. **🟡 Medium Priority**:
   - Autopilot production integration
   - Tool parameter validation improvements

3. **🟢 Low Priority**:
   - Autopilot database migration
   - Error handling improvements
   - Additional testing

## Quick Wins

1. **Add Nuclei Manifest** - Quick to add, commonly used
2. **Add SQLMap Manifest** - Important for exploitation testing
3. **Update Reconnaissance Page** - Load tools from database
4. **Update OffensiveTools Page** - Load tools from database

## Estimated Effort

- **Tool Pages Migration**: 2-3 hours
- **Tool Manifests**: 4-6 hours (depends on number of tools)
- **Autopilot Integration**: 6-8 hours
- **Testing & Polish**: 4-6 hours

**Total**: ~16-23 hours of development work

## Next Immediate Steps

1. Create a `useTools` hook that fetches all tools from database
2. Update at least one tool page (e.g., Reconnaissance) to use the hook
3. Add manifests for 2-3 most commonly used tools (Nuclei, SQLMap, Amass)
4. Test tool execution with new manifests

Would you like me to start with any of these tasks?

