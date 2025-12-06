#!/bin/bash
# Start all AEGIS services for development

set -e

echo "🚀 Starting AEGIS Development Environment..."

# Check if Redis is running
if ! docker ps | grep -q aegis-redis; then
    echo "📦 Starting Redis..."
    docker-compose up -d redis
    sleep 2
fi

# Check if runner is running
if ! ps aux | grep -q "[t]sx watch src/index.ts"; then
    echo "🔧 Starting Runner..."
    cd runner
    npm run dev > /tmp/runner.log 2>&1 &
    RUNNER_PID=$!
    echo "Runner started with PID: $RUNNER_PID"
    cd ..
    sleep 3
fi

# Check if frontend is running
if ! lsof -ti:5173 > /dev/null 2>&1 && ! lsof -ti:8080 > /dev/null 2>&1; then
    echo "🌐 Starting Frontend..."
    npm run dev > /tmp/frontend.log 2>&1 &
    FRONTEND_PID=$!
    echo "Frontend started with PID: $FRONTEND_PID"
    sleep 5
fi

echo ""
echo "✅ Services Status:"
echo "=================="
echo "Redis: $(docker ps | grep aegis-redis > /dev/null && echo '✅ Running' || echo '❌ Not running')"
echo "Runner: $(curl -s http://localhost:3001/health > /dev/null 2>&1 && echo '✅ Running on http://localhost:3001' || echo '❌ Not responding')"
echo "Frontend: $(curl -s http://localhost:5173 > /dev/null 2>&1 && echo '✅ Running on http://localhost:5173' || curl -s http://localhost:8080 > /dev/null 2>&1 && echo '✅ Running on http://localhost:8080' || echo '❌ Not responding')"
echo ""
echo "📝 Logs:"
echo "  Runner: tail -f /tmp/runner.log"
echo "  Frontend: tail -f /tmp/frontend.log"
echo ""
echo "🌐 Open browser: http://localhost:5173 or http://localhost:8080"




