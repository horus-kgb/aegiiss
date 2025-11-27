# 🔍 Multiple Ways to Find Your Supabase Project URL

## Method 1: Check Your Browser URL Bar (Easiest!)

When you're logged into your Supabase project, look at your browser's address bar:

```
https://app.supabase.com/project/[YOUR-PROJECT-REF]
```

The **Project Reference** (the part after `/project/`) is your project ID!

**Example:**
- Browser shows: `https://app.supabase.com/project/hikswiss`
- Your Project URL is: `https://hikswiss.supabase.co`

**To get the full URL:**
- Take the project reference (e.g., `hikswiss`)
- Add `.supabase.co` to it
- Full URL: `https://hikswiss.supabase.co`

---

## Method 2: Check General Settings

1. In Supabase dashboard, click **⚙️ Settings**
2. Click **"General"** (first option in PROJECT SETTINGS)
3. Look for:
   - **"Project URL"** or
   - **"Reference ID"** or
   - **"Project ID"**

The Project URL should be displayed there!

---

## Method 3: Check Project Overview

1. Click on your **project name** (top left, next to the Supabase logo)
2. Or go to the main dashboard/home page of your project
3. Look for a section showing project details
4. The Project URL is often displayed there

---

## Method 4: Use the API Keys Tab (Not Legacy)

1. Go to **Settings → API**
2. Click the **"API Keys"** tab (NOT "Legacy API Keys")
3. The Project URL is usually shown at the top of this tab
4. It might be labeled as "Project URL" or "API URL"

---

## Method 5: Check the "Connect" Button

1. Look at the top right of your Supabase dashboard
2. You might see a **"Connect"** button
3. Click it - it often shows connection details including the Project URL

---

## Method 6: From the Project Reference

If you can see your project reference anywhere (like in the URL or settings):

1. Find your project reference (e.g., `hikswiss`, `abcdefgh`, etc.)
2. It's usually a short string of letters/numbers
3. Your Project URL is: `https://[project-reference].supabase.co`

**Example:**
- Project reference: `hikswiss`
- Project URL: `https://hikswiss.supabase.co`

---

## Method 7: Check Database Connection String

1. Go to **Settings → Database**
2. Look for **"Connection string"** or **"Connection pooling"**
3. The connection string contains your project reference
4. Extract it and add `.supabase.co`

Example connection string:
```
postgresql://postgres:[password]@db.hikswiss.supabase.co:5432/postgres
```
The project reference is `hikswiss`, so URL is `https://hikswiss.supabase.co`

---

## Quick Check: What Does It Look Like?

Your Project URL format:
```
https://[project-reference].supabase.co
```

**Common project reference formats:**
- Short: `hikswiss`, `abc123`
- Longer: `abcdefghijklmnop`
- Mixed: `hikswiss123`

---

## Still Can't Find It?

### Try This:

1. **Look at your browser URL bar right now**
   - What does it say after `app.supabase.com/project/`?
   - That's your project reference!

2. **Check the top of the page**
   - Sometimes the Project URL is shown in the header
   - Look for any URL that ends with `.supabase.co`

3. **Check General Settings**
   - Settings → General
   - Scroll through all the fields
   - Look for "Project URL", "Reference", or "ID"

---

## Once You Find It

Your Project URL will look like one of these:
- `https://hikswiss.supabase.co`
- `https://abcdefghijklmnop.supabase.co`
- `https://yourproject123.supabase.co`

Then update your `.env.local`:
```env
VITE_SUPABASE_URL=https://your-project-reference.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## Pro Tip: Check Browser URL

**The easiest way:** Look at your browser's address bar right now while you're in Supabase. The project reference is in the URL!

