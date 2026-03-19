#!/bin/bash

echo "🚀 Starting Paradise Frontend..."

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start development server
echo "🌐 Starting Vite dev server..."
npm run dev
