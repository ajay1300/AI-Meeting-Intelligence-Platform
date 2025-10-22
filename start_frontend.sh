#!/bin/bash

# AI Meeting Intelligence Platform - Frontend Startup Script

echo "🚀 Starting AI Meeting Intelligence Frontend..."

# Check if node_modules exists
if [ ! -d "frontend/node_modules" ]; then
    echo "❌ Dependencies not installed. Installing..."
    cd frontend
    npm install
    cd ..
fi

# Start React development server
echo "✅ Starting React development server on http://localhost:3000"
echo ""
cd frontend
npm start

