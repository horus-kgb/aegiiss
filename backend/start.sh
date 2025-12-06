#!/bin/bash
# Start AEGIS Backend API Server

cd "$(dirname "$0")"

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Install dependencies if needed
if [ ! -d "venv" ]; then
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
fi

# Start server
uvicorn backend.api.main:app --host 0.0.0.0 --port 8000 --reload

