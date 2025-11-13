# Customizing Logo and Favicon

## 📝 Overview

The AEGIS application now supports custom logos and favicons. You can easily replace them with your own branding.

## 🎨 Logo Customization

### Current Logo Implementation

The logo appears in:
- **Sidebar** - Main navigation sidebar
- **Auth Page** - Login/sign-up page header
- **Header** - Top navigation (if you add it)

### How to Add Your Custom Logo

1. **Prepare your logo image:**
   - Formats: `.svg` (recommended) or `.png`
   - Recommended sizes:
     - Small: 64x64px (for sidebar)
     - Medium: 128x128px (for auth page)
     - Large: 256x256px (for high-DPI displays)

2. **Place your logo file:**
   ```bash
   # Option 1: SVG (recommended - scales perfectly)
   cp your-logo.svg /home/falcon/Downloads/aegis/aegis/public/logo.svg
   
   # Option 2: PNG (if you don't have SVG)
   cp your-logo.png /home/falcon/Downloads/aegis/aegis/public/logo.png
   ```

3. **The logo will automatically appear!**
   - The component checks for `/logo.svg` first
   - Falls back to `/logo.png` if SVG not found
   - Falls back to Shield icon if neither exists

### Logo Component Usage

The new `<Logo />` component is already integrated. You can use it anywhere:

```tsx
import { Logo } from '@/components/Logo';

// Different sizes
<Logo size="sm" showText />   // Small with text
<Logo size="md" showText />   // Medium (default)
<Logo size="lg" showText />   // Large
<Logo size="xl" showText />   // Extra large

// Icon only (no text)
<Logo size="md" iconOnly />

// Custom styling
<Logo size="lg" className="custom-class" />
```

## 🔖 Favicon Customization

### Current Favicon Location

The favicon is located at: `public/favicon.ico`

### How to Replace Favicon

1. **Create your favicon:**
   - Standard favicon: `favicon.ico` (16x16, 32x32, 48x48 sizes)
   - For modern browsers, also create:
     - `favicon-32x32.png` (32x32 PNG)
     - `favicon-16x16.png` (16x16 PNG)
     - `apple-touch-icon.png` (180x180 for iOS)

2. **Use an online favicon generator:**
   - https://realfavicongenerator.net/
   - Upload your logo/image
   - Download all generated files

3. **Replace files in `public/` folder:**
   ```bash
   # Copy your favicon files
   cp favicon.ico public/favicon.ico
   cp favicon-32x32.png public/favicon-32x32.png
   cp favicon-16x16.png public/favicon-16x16.png
   cp apple-touch-icon.png public/apple-touch-icon.png
   ```

4. **Clear browser cache:**
   - Hard refresh: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)
   - Or clear browser cache manually

### Favicon Formats Supported

The `index.html` now includes links for:
- ✅ Standard `.ico` favicon
- ✅ PNG favicons (32x32, 16x16)
- ✅ Apple Touch Icon (for iOS)

## 📂 File Structure

```
aegis/
├── public/
│   ├── favicon.ico          # Main favicon (REPLACE THIS)
│   ├── favicon-32x32.png    # 32x32 PNG favicon (OPTIONAL)
│   ├── favicon-16x16.png    # 16x16 PNG favicon (OPTIONAL)
│   ├── apple-touch-icon.png # iOS icon (OPTIONAL)
│   ├── logo.svg             # Custom logo SVG (ADD THIS)
│   └── logo.png             # Custom logo PNG (ALTERNATIVE)
├── src/
│   └── components/
│       └── Logo.tsx         # Logo component (already updated)
```

## 🎯 Quick Start Guide

### Step 1: Prepare Your Logo

1. Design or export your logo
2. Export as SVG (best) or PNG
3. Ensure it's square or has transparent background

### Step 2: Add Logo Files

```bash
cd /home/falcon/Downloads/aegis/aegis

# Copy your logo
cp /path/to/your-logo.svg public/logo.svg
# OR
cp /path/to/your-logo.png public/logo.png
```

### Step 3: Add Favicon

```bash
# Generate favicon online, then:
cp favicon.ico public/favicon.ico
```

### Step 4: Test

1. **Restart dev server** (if running):
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```

2. **Hard refresh browser** to see changes:
   - `Ctrl+Shift+R` (Windows/Linux)
   - `Cmd+Shift+R` (Mac)

3. **Check:**
   - Logo appears in sidebar
   - Logo appears on auth page
   - Favicon appears in browser tab

## 🔧 Advanced Customization

### Custom Logo Styling

You can customize the logo appearance by modifying `src/components/Logo.tsx`:

```tsx
// Change colors
className="bg-blue-500" // Instead of bg-gradient-primary

// Change size
size="lg" // Instead of default "md"

// Hide text
iconOnly={true}
```

### Different Logo for Different Pages

You can use different logos per page:

```tsx
// In Auth.tsx
<AuthLogo className="custom-auth-logo" />

// In Sidebar.tsx
<Logo size="sm" iconOnly />
```

## 📸 Logo Best Practices

### Design Guidelines

1. **SVG preferred** - Scales perfectly at any size
2. **Simple design** - Works at small sizes (favicon)
3. **High contrast** - Visible on dark/light backgrounds
4. **Square aspect** - Works best for icons
5. **Transparent background** - Blends with UI

### Recommended Sizes

- **Logo SVG**: 512x512px (scales down)
- **Favicon .ico**: 16x16, 32x32, 48x48 (multi-size)
- **PNG fallback**: 256x256px minimum

## ✅ Checklist

- [ ] Logo file added to `public/logo.svg` or `public/logo.png`
- [ ] Favicon replaced at `public/favicon.ico`
- [ ] Browser cache cleared
- [ ] Logo visible in sidebar
- [ ] Logo visible on auth page
- [ ] Favicon visible in browser tab
- [ ] Tested on different screen sizes

## 🐛 Troubleshooting

### Logo not showing

1. **Check file location**: Must be in `public/` folder
2. **Check file name**: Must be exactly `logo.svg` or `logo.png`
3. **Clear browser cache**: Hard refresh with `Ctrl+Shift+R`
4. **Check console**: Look for 404 errors in DevTools
5. **Restart dev server**: May need to restart Vite

### Favicon not updating

1. **Clear browser cache** (especially favicon cache)
2. **Check file name**: Must be `favicon.ico`
3. **Try incognito mode**: Rule out cache issues
4. **Wait a few minutes**: Some browsers cache aggressively

### Logo looks blurry

1. **Use SVG** instead of PNG (scales perfectly)
2. **Export at higher resolution** (512x512 minimum)
3. **Check image quality** before adding

---

**Files Updated:**
- ✅ `src/components/Logo.tsx` - New reusable logo component
- ✅ `src/components/layout/Sidebar.tsx` - Uses new Logo component
- ✅ `src/pages/Auth.tsx` - Uses new AuthLogo component
- ✅ `index.html` - Added favicon links

**Ready to customize!** Just add your logo files to the `public/` folder. 🎨

