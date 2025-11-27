# 📍 How to Find Your Supabase Project URL

## Step-by-Step Visual Guide

### Step 1: Go to Supabase Dashboard
1. Open your browser
2. Go to: **https://app.supabase.com**
3. Log in with your account

### Step 2: Select Your Project
- If you have multiple projects, click on the project you want to use
- If you only have one project, it should already be selected
- If you don't have a project yet, see "Create New Project" section below

### Step 3: Go to Settings
1. Look at the **left sidebar** in the Supabase dashboard
2. Find the **⚙️ Settings** icon (gear/cog icon)
3. Click on **Settings**

### Step 4: Click on "API"
1. In the Settings menu, you'll see several options:
   - General
   - **API** ← Click this one!
   - Database
   - Auth
   - Storage
   - etc.
2. Click on **"API"**

### Step 5: Find Your Project URL
On the API settings page, you'll see a section called:

**"Project URL"** or **"Project API URL"**

It will look like this:
```
https://abcdefghijklmnop.supabase.co
```

**This is your Project URL!** Copy this entire URL.

---

## Visual Path

```
Supabase Dashboard
    ↓
[Your Project Name] (top left)
    ↓
⚙️ Settings (left sidebar)
    ↓
🔑 API (in settings menu)
    ↓
📋 Project URL: https://xxxxx.supabase.co  ← COPY THIS!
```

---

## Alternative: Find It in Project Settings

If you can't find it in API settings:

1. Click on your **project name** (top left)
2. Look for **"Project Settings"** or **"General"**
3. The Project URL should be visible there too

---

## If You Don't Have a Project Yet

### Create a New Project:

1. Go to: https://app.supabase.com
2. Click **"New Project"** button (usually green, top right)
3. Fill in:
   - **Name:** AEGIS (or any name you like)
   - **Database Password:** Create a strong password (save it!)
   - **Region:** Choose the one closest to you
   - **Pricing Plan:** Free tier (perfect for testing)
4. Click **"Create new project"**
5. Wait 2-3 minutes for it to initialize
6. Once ready, follow Steps 3-5 above to get your URL

---

## What the URL Looks Like

Your Project URL will be in this format:
```
https://[random-letters-and-numbers].supabase.co
```

Example:
```
https://abcdefghijklmnopqrstuvwxyz.supabase.co
```

**Important:**
- It always ends with `.supabase.co`
- It starts with `https://`
- The middle part is unique to your project
- Copy the ENTIRE URL including `https://` and `.supabase.co`

---

## Quick Check: Is This the Right URL?

✅ **Correct:**
- `https://abcdefghijklmnop.supabase.co`
- Starts with `https://`
- Ends with `.supabase.co`
- Has random characters in the middle

❌ **Wrong:**
- `https://app.supabase.com` (this is the dashboard, not your project)
- `https://supabase.com` (this is the website, not your project)
- Missing `https://` or `.supabase.co`

---

## After You Get the URL

Once you have your Project URL:

1. Copy it
2. Update your `.env.local` file:
   ```bash
   nano .env.local
   ```
3. Replace the placeholder:
   ```env
   VITE_SUPABASE_URL=https://your-actual-project-id.supabase.co
   ```
4. Save the file (Ctrl+X, then Y, then Enter)

---

## Still Can't Find It?

### Check These Places:

1. **Settings → API** (most common location)
2. **Settings → General** (sometimes shown here)
3. **Project Overview** (top of dashboard, sometimes visible)
4. **Browser URL bar** (when you're in your project, the URL might show it)

### Need More Help?

- Check the Supabase documentation: https://supabase.com/docs
- Look for a "Project URL" or "API URL" label in the dashboard
- The URL is usually displayed prominently in the API settings page

---

## Example Screenshot Locations

The Project URL is typically found in one of these locations:

1. **Settings → API page:**
   ```
   Project URL
   https://xxxxx.supabase.co
   [Copy] button
   ```

2. **Project Settings:**
   ```
   Project Details
   Project URL: https://xxxxx.supabase.co
   ```

3. **API Keys section:**
   ```
   Project API keys
   Project URL: https://xxxxx.supabase.co
   ```

---

**Once you have it, you can update your `.env.local` file!**

