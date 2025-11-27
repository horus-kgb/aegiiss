-- Quick script to make a user an admin
-- Replace 'YOUR_EMAIL@example.com' with your actual email address

-- Option 1: Update existing profile
UPDATE public.profiles 
SET role = 'admin' 
WHERE user_id = (
  SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL@example.com'
);

-- Option 2: Create profile if it doesn't exist, or update if it does
INSERT INTO public.profiles (user_id, display_name, role)
SELECT id, email, 'admin'
FROM auth.users
WHERE email = 'YOUR_EMAIL@example.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';

-- Verify the update
SELECT 
  u.email,
  p.role,
  p.display_name,
  p.created_at
FROM auth.users u
LEFT JOIN public.profiles p ON p.user_id = u.id
WHERE u.email = 'YOUR_EMAIL@example.com';

