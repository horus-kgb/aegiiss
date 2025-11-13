# Testing Login & Email Confirmation

## Current Status

You're seeing the **Sign In** page with an **"Email not confirmed"** error. This is expected if:

1. You just created an account and haven't confirmed your email yet
2. Supabase email confirmation is enabled in your project settings

## Solutions

### Option 1: Confirm Email (Recommended for Production)

1. **Check your email inbox** for a confirmation email from Supabase
2. **Click the confirmation link** in the email
3. **Return to the app** and sign in again

### Option 2: Disable Email Confirmation (For Local Testing)

If you're testing locally and want to skip email confirmation:

1. Go to Supabase Dashboard → Your Project
2. Navigate to: **Authentication** → **Providers** → **Email**
3. **Disable** "Confirm email" toggle
4. **Save changes**
5. Try signing in again

### Option 3: Use Supabase Local Dev (Inbucket)

If you see the message "Local dev: email verifications appear in Inbucket", you're using local Supabase:

1. Open http://127.0.0.1:54324 (Inbucket)
2. Check for the confirmation email
3. Click the confirmation link
4. Return and sign in

## Quick Test Accounts

For rapid testing, you can:

1. **Use a test email** you have access to
2. **Create a simple test account** with password like: `TestPassword123!`
3. **Check Inbucket** (if local) or your email for confirmation

## What You Should See After Login

Once successfully logged in, you'll see:

1. **Dashboard** (`/`)
   - Metrics cards
   - Active jobs
   - Recent activity

2. **Sidebar Navigation** with:
   - Dashboard
   - Projects
   - Offensive Tools
   - Defensive Tools
   - Telemetry (Phase 2)
   - Detection Validation (Phase 2)
   - Jobs
   - Reports
   - Settings

## Testing Without Full Auth

If Supabase isn't fully configured, you can still:

1. **Explore the UI structure** (some pages may redirect to auth)
2. **Test form validations**
3. **See the design and layout**
4. **Check responsive design**

## Next Steps After Login

1. **Create a Project**
   - Navigate to `/projects`
   - Click "New Project"
   - Fill form and submit

2. **Create an Engagement**
   - Open a project
   - Create engagement
   - **Enable Lab Mode** (important for tool execution)

3. **Test Tool Execution**
   - Go to `/offensive` or `/defensive`
   - Select a tool (e.g., Nmap)
   - Execute with test target

4. **Monitor Jobs**
   - Go to `/jobs`
   - View job progress
   - Check logs and findings

## Troubleshooting

### "Email not confirmed" persists
- Check Supabase dashboard for user status
- Verify email confirmation link was clicked
- Try signing up again with a different email

### Can't access Supabase Dashboard
- Check `.env.local` has correct `VITE_SUPABASE_URL`
- Verify Supabase project is active
- Check if you have project access

### No confirmation email received
- Check spam folder
- Verify email in Supabase dashboard
- Use Inbucket if running local Supabase
- Disable email confirmation for testing

---

**Current View**: Sign In page with email confirmation required
**Action Needed**: Confirm email or disable confirmation for testing

