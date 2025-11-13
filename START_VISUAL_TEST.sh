#!/bin/bash
# Quick start script for visual testing
# Starts frontend and optionally the tool runner

set -e

echo "🚀 Starting AEGIS for Visual Testing"
echo "===================================="
echo ""

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  npm install
fi

if [ ! -d "runner/node_modules" ]; then
  echo "📦 Installing runner dependencies..."
  cd runner && npm install && cd ..
fi

# Check for environment file
if [ ! -f ".env.local" ]; then
  echo "⚠️  Warning: .env.local not found"
  echo "   Creating template from .env.example..."
  cp .env.example .env.local
  echo "   Please edit .env.local with your Supabase credentials"
  echo ""
fi

# Check if Supabase URL is set
if grep -q "your-project.supabase.co" .env.local 2>/dev/null; then
  echo "⚠️  Warning: Supabase credentials not configured in .env.local"
  echo "   Some features may not work without Supabase setup"
  echo ""
fi

echo "🌐 Starting development servers..."
echo ""
echo "Terminal 1: Frontend will start below"
echo "Terminal 2: Run 'cd runner && npm run dev' for Tool Runner (optional)"
echo ""
echo "📱 Access the application at:"
echo "   Frontend: http://localhost:5173"
echo "   API Health: http://localhost:3001/health (if runner started)"
echo ""
echo "Press Ctrl+C to stop"
echo ""
echo "Starting frontend server..."
echo ""

# Start frontend
npm run dev

