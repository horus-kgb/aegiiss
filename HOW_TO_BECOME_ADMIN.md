# How to Become an Admin User

## Understanding User Roles

When you sign up for AEGIS, you're automatically assigned the **`viewer`** role by default. The available roles are:

- **`viewer`** - Default role, can view most things but limited actions
- **`red`** - Offensive security team (can access offensive tools)
- **`blue`** - Defensive security team (can access defensive tools)
- **`purple`** - Full access to both offensive and defensive tools
- **`admin`** - Full system access including Settings admin tabs, tool management, etc.

## How to Set Yourself as Admin

You need to update your role directly in the Supabase database. Here are two methods:

### Method 1: Using Supabase Dashboard (Easiest)

1. **Go to your Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard
   - Select your project

2. **Open the Table Editor**
   - Click on "Table Editor" in the left sidebar
   - Find and click on the `profiles` table

3. **Find Your User Profile**
   - Look for your user's profile row
   - You can identify it by your email address (check the `user_id` column and match it with your user ID from the `auth.users` table)

4. **Update the Role**
   - Click on the row to edit it
   - Change the `role` field from `viewer` to `admin`
   - Click "Save" or press Enter

5. **Refresh Your Browser**
   - Go back to the AEGIS application
   - Refresh the page (F5 or Ctrl+R)
   - You should now see admin features!

### Method 2: Using SQL Editor (More Direct)

1. **Go to Supabase Dashboard → SQL Editor**

2. **Run this SQL query** (replace `YOUR_EMAIL@example.com` with your actual email):

```sql
-- First, find your user ID
SELECT id, email FROM auth.users WHERE email = 'YOUR_EMAIL@example.com';

-- Then update your profile role (replace USER_ID with the ID from above)
UPDATE public.profiles 
SET role = 'admin' 
WHERE user_id = 'USER_ID_FROM_ABOVE';
```

Or if you know your user ID already:

```sql
UPDATE public.profiles 
SET role = 'admin' 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL@example.com');
```

3. **Verify the update**:

```sql
SELECT user_id, role, display_name 
FROM public.profiles 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL@example.com');
```

4. **Refresh your browser** - The changes should take effect immediately!

## What You Get as Admin

Once you're an admin, you'll have access to:

- ✅ **Settings Page** - Full access (no redirect)
- ✅ **API Keys Tab** - Manage API tokens
- ✅ **Database Tab** - Database connection and backup settings
- ✅ **Tool Management** - Can manage security tools
- ✅ **All Projects** - Can manage all projects (not just your own)
- ✅ **All Roles** - Can access offensive, defensive, and all other features

## Security Note

⚠️ **Important**: Only grant admin role to trusted users. Admins have full system access and can manage all resources.

## Quick Check: What's My Current Role?

You can check your current role by:

1. Looking at the header badge (shows your role)
2. Going to Settings → Profile tab (shows your role)
3. Running this SQL query:

```sql
SELECT role FROM public.profiles 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL@example.com');
```

## Troubleshooting

**Q: I updated my role but I still see "viewer" in the app**
- Make sure you refreshed the browser
- Clear browser cache and refresh
- Check that you updated the correct user profile

**Q: I can't find my profile in the profiles table**
- Your profile might not have been created yet
- Run this to create it manually:

```sql
INSERT INTO public.profiles (user_id, display_name, role)
SELECT id, email, 'admin'
FROM auth.users
WHERE email = 'YOUR_EMAIL@example.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
```

**Q: The Settings page still redirects me**
- Make sure you updated the role to `admin` (not `Admin` or `ADMIN` - it's case-sensitive)
- Check that your profile exists and has the correct role
- Try logging out and logging back in

