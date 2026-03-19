# Paradise Backend

FastAPI backend for the Paradise monitoring system.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Set up PostgreSQL database:
```bash
createdb paradise
```

4. Run migrations:
```bash
alembic upgrade head
```

5. Start Redis:
```bash
redis-server
```

6. Start Celery worker:
```bash
celery -A app.core.celery_app worker --loglevel=info
```

7. Start Celery beat (scheduler):
```bash
celery -A app.core.celery_app beat --loglevel=info
```

8. Start the API server:
```bash
uvicorn app.main:app --reload
```

## API Endpoints

### Monitors
- `POST /api/monitors` - Create a new monitor
- `GET /api/monitors` - List all monitors
- `GET /api/monitors/{id}` - Get monitor details
- `DELETE /api/monitors/{id}` - Delete a monitor
- `PATCH /api/monitors/{id}/pause` - Pause a monitor
- `PATCH /api/monitors/{id}/resume` - Resume a monitor

### Tasks
- `GET /api/tasks/monitor/{monitor_id}` - Get tasks for a monitor
- `GET /api/tasks/{id}` - Get task details

### Reports
- `GET /api/reports/monitor/{monitor_id}` - Get reports for a monitor
- `GET /api/reports/{id}` - Get report details

## Architecture

```
FastAPI (API Layer)
    ↓
SQLAlchemy (ORM)
    ↓
PostgreSQL (Database)

Celery (Task Queue)
    ↓
Redis (Broker)
    ↓
Agents (Scraper + Analyzer)
```
