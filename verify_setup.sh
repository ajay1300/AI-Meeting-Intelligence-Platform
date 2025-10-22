#!/bin/bash

echo "🔍 Verifying AI Meeting Intelligence Platform Setup..."
echo ""

# Check Python
echo "1. Checking Python..."
if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 --version)
    echo "   ✅ $PYTHON_VERSION"
else
    echo "   ❌ Python 3 not found"
    exit 1
fi

# Check Node.js
echo "2. Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "   ✅ Node.js $NODE_VERSION"
else
    echo "   ❌ Node.js not found"
fi

# Check FFmpeg
echo "3. Checking FFmpeg..."
if command -v ffmpeg &> /dev/null; then
    FFMPEG_VERSION=$(ffmpeg -version | head -n1)
    echo "   ✅ FFmpeg installed"
else
    echo "   ⚠️  FFmpeg not found (required for video processing)"
    echo "      Install: brew install ffmpeg (macOS) or apt-get install ffmpeg (Linux)"
fi

# Check virtual environment
echo "4. Checking virtual environment..."
if [ -d ".venv" ]; then
    echo "   ✅ Virtual environment exists"
else
    echo "   ❌ Virtual environment not found"
    echo "      Run: python3 -m venv .venv"
    exit 1
fi

# Check .env file
echo "5. Checking .env file..."
if [ -f ".env" ]; then
    if grep -q "OPENAI_API_KEY=sk-" .env; then
        echo "   ✅ .env file exists with API key"
    else
        echo "   ⚠️  .env file exists but API key not set"
        echo "      Edit .env and add your OPENAI_API_KEY"
    fi
else
    echo "   ❌ .env file not found"
    echo "      Run: cp .env.example .env"
    exit 1
fi

# Check backend dependencies
echo "6. Checking backend dependencies..."
source .venv/bin/activate
if python -c "import fastapi" 2>/dev/null; then
    echo "   ✅ Backend dependencies installed"
else
    echo "   ❌ Backend dependencies not installed"
    echo "      Run: pip install -r backend/requirements.txt"
    exit 1
fi

# Check frontend dependencies
echo "7. Checking frontend dependencies..."
if [ -d "frontend/node_modules" ]; then
    echo "   ✅ Frontend dependencies installed"
else
    echo "   ❌ Frontend dependencies not installed"
    echo "      Run: cd frontend && npm install"
fi

# Check database
echo "8. Checking database..."
if [ -f "backend/data/app.db" ]; then
    echo "   ✅ Database initialized"
else
    echo "   ℹ️  Database will be created on first run"
fi

# Test OpenAI connection
echo "9. Testing OpenAI API connection..."
python -c "
import sys
sys.path.insert(0, 'backend')
from app.services.openai_client import get_openai_client
try:
    client = get_openai_client()
    print('   ✅ OpenAI API key valid')
except Exception as e:
    print(f'   ❌ OpenAI API error: {e}')
    sys.exit(1)
" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "   ✅ OpenAI connection successful"
else
    echo "   ❌ OpenAI connection failed"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Setup verification complete!"
echo ""
echo "🚀 Ready to start the application:"
echo ""
echo "   Terminal 1: ./start_backend.sh"
echo "   Terminal 2: ./start_frontend.sh"
echo ""
echo "   Then open: http://localhost:3000"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

