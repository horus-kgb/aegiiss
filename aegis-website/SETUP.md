# Aegis Website Setup Guide

## 🚀 Quick Start

This is a completely separate, self-contained Next.js website for Aegis marketing. It does NOT depend on or import anything from the main Aegis project.

### Installation

```bash
cd aegis-website
npm install
```

### Development

```bash
npm run dev
```

Visit http://localhost:3000

### Production Build

```bash
npm run build
npm start
```

## 📁 Project Structure

```
aegis-website/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Home page
│   ├── product/           # Product overview
│   ├── features/          # Features listing
│   ├── pricing/           # Pricing plans
│   ├── about/             # About page
│   ├── contact/           # Contact form
│   ├── docs/              # Documentation placeholder
│   └── api/               # API routes
├── components/            # Reusable components
│   ├── navbar.tsx
│   ├── footer.tsx
│   ├── hero.tsx
│   └── feature-card.tsx
├── lib/                  # Utilities
├── public/               # Static assets
└── styles/               # Global styles
```

## 🎨 Branding

- **Primary Color**: #00A3FF (Neon Blue)
- **Background**: Black (#000000)
- **Theme**: Dark mode, cyber-security aesthetic
- **Font**: Inter (Google Fonts)

## ✅ Features

- ✅ Next.js 14 App Router
- ✅ TypeScript
- ✅ TailwindCSS
- ✅ Framer Motion animations
- ✅ SEO metadata on all pages
- ✅ Sitemap generation
- ✅ Robots.txt
- ✅ Mobile responsive
- ✅ Contact form API route
- ✅ Production-ready

## 🔒 Isolation

This website is 100% isolated from the main Aegis project:
- No imports from `/src`
- No imports from `/aegis`
- No imports from `/backend`
- No imports from `/runner`
- Completely standalone

## 📝 Environment Variables

No environment variables required for basic functionality. The contact form API route is a placeholder and can be extended with email services if needed.

## 🚀 Deployment

This website can be deployed independently to:
- Vercel (recommended for Next.js)
- Netlify
- Any static hosting service
- Self-hosted Node.js server

## 📧 Contact Form

The contact form at `/api/contact` is a placeholder. To enable email sending:

1. Install an email service (e.g., Resend, SendGrid)
2. Update `app/api/contact/route.ts`
3. Add environment variables for API keys

## 🎯 Next Steps

1. Add custom logo/images to `/public`
2. Configure email service for contact form
3. Add analytics (Google Analytics, Plausible, etc.)
4. Set up custom domain
5. Configure production environment variables

