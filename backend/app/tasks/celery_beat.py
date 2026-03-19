from celery.schedules import crontab
from app.core.celery_app import celery_app

# Import tasks
from app.tasks.monitor_tasks import schedule_pending_tasks

# Configure periodic tasks
celery_app.conf.beat_schedule = {
    'check-pending-tasks': {
        'task': 'app.tasks.monitor_tasks.schedule_pending_tasks',
        'schedule': 60.0,  # Check every minute
    },
}
