#!/bin/bash

echo "🚀 Starting Paradise Backend..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Copying from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit .env with your configuration before continuing."
    exit 1
fi

# Check if PostgreSQL is running
echo "📊 Checking PostgreSQL..."
if ! pg_isready -q; then
    echo "❌ PostgreSQL is not running. Please start PostgreSQL first."
    exit 1
fi

# Check if Redis is running
echo "📦 Checking Redis..."
if ! redis-cli ping > /dev/null 2>&1; then
    echo "❌ Redis is not running. Please start Redis first."
    exit 1
fi

# Run migrations
echo "🔄 Running database migrations..."
alembic upgrade head

# Start Celery worker in background
echo "🔧 Starting Celery worker..."
celery -A app.core.celery_app worker --loglevel=info &
CELERY_WORKER_PID=$!

# Start Celery beat in background
echo "⏰ Starting Celery beat..."
celery -A app.core.celery_app beat --loglevel=info &
CELERY_BEAT_PID=$!

# Start FastAPI server
echo "🌐 Starting FastAPI server..."
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Cleanup on exit
trap "kill $CELERY_WORKER_PID $CELERY_BEAT_PID" EXIT
