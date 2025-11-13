# Quick Guide: Change Logo & Favicon

## ✅ Setup Complete!

The application is now configured to use custom logos and favicons. Just add your files!

## 🎨 How to Change Logo

### Option 1: Quick SVG Logo (Recommended)

```bash
# Copy your logo to the public folder
cp /path/to/your-logo.svg /home/falcon/Downloads/aegis/aegis/public/logo.svg
```

**That's it!** The logo will automatically appear in:
- Sidebar navigation
- Login/sign-up page
- Anywhere else using the Logo component

### Option 2: PNG Logo (Alternative)

```bash
# If you don't have SVG, use PNG
cp /path/to/your-logo.png /home/falcon/Downloads/aegis/aegis/public/logo.png
```

### Logo Requirements
- **Format**: SVG (preferred) or PNG
- **Size**: Any size (SVG scales perfectly)
- **Background**: Transparent (recommended)
- **Location**: Must be in `public/` folder

## 🔖 How to Change Favicon

### Step 1: Create Favicon

**Easy way**: Use online generator:
1. Go to: https://realfavicongenerator.net/
2. Upload your logo/image
3. Download generated files

### Step 2: Replace Files

```bash
cd /home/falcon/Downloads/aegis/aegis/public

# Replace favicon.ico
cp /path/to/favicon.ico ./favicon.ico

# Optional: Add PNG versions for better browser support
cp /path/to/favicon-32x32.png ./favicon-32x32.png
cp /path/to/favicon-16x16.png ./favicon-16x16.png
cp /path/to/apple-touch-icon.png ./apple-touch-icon.png
```

### Step 3: Clear Browser Cache

- **Hard refresh**: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)
- Or use incognito/private window

## 📁 Files You Need to Add

```
aegis/public/
├── logo.svg          ← Add your logo here (or logo.png)
├── favicon.ico       ← Replace existing favicon
└── (optional PNG favicons)
```

## 🚀 Quick Test

1. **Add your logo file:**
   ```bash
   cp your-logo.svg public/logo.svg
   ```

2. **Refresh browser** (hard refresh: `Ctrl+Shift+R`)

3. **Check:**
   - Logo in sidebar ✅
   - Logo on login page ✅
   - Favicon in browser tab ✅

## 📝 What Changed

- ✅ Created reusable `<Logo />` component
- ✅ Updated Sidebar to use new Logo component
- ✅ Updated Auth page to use new Logo component
- ✅ Added favicon links in index.html
- ✅ Logo automatically falls back to Shield icon if no custom logo

## 🎯 Current Status

**Ready to use!** Just add your logo and favicon files to the `public/` folder.

The app will automatically:
- Use your logo if found in `public/logo.svg` or `public/logo.png`
- Fall back to Shield icon if logo not found
- Support multiple sizes and variants

---

**Need help?** See `CUSTOMIZE_LOGO_AND_FAVICON.md` for detailed instructions.

