from celery import shared_task
from sqlalchemy.orm import Session
from datetime import datetime
from app.core.database import SessionLocal
from app.models.models import MonitorTask, Monitor, Report, TaskStatus
from app.agents.scraper import scrape_platforms
from app.agents.analyzer import AnalyzerAgent
import logging
import asyncio

logger = logging.getLogger(__name__)

@shared_task
def execute_monitor_task(task_id: int):
    """Execute a scheduled monitoring task"""
    db = SessionLocal()

    try:
        # Get task
        task = db.query(MonitorTask).filter(MonitorTask.id == task_id).first()
        if not task:
            logger.error(f"Task {task_id} not found")
            return

        # Get monitor
        monitor = db.query(Monitor).filter(Monitor.id == task.monitor_id).first()
        if not monitor:
            logger.error(f"Monitor {task.monitor_id} not found")
            return

        # Update task status
        task.status = TaskStatus.RUNNING
        task.started_at = datetime.utcnow()
        db.commit()

        # Scrape data (run async function in sync context)
        logger.info(f"Scraping data for task {task_id}")
        scraped_data = asyncio.run(scrape_platforms(monitor.platforms, monitor.keywords))

        # Save scraped data
        task.data_collected = scraped_data
        db.commit()

        # Get previous task data for comparison
        previous_task = db.query(MonitorTask).filter(
            MonitorTask.monitor_id == monitor.id,
            MonitorTask.execution_number == task.execution_number - 1,
            MonitorTask.status == TaskStatus.COMPLETED
        ).first()

        previous_data = previous_task.data_collected if previous_task else None

        # Analyze data
        logger.info(f"Analyzing data for task {task_id}")
        analyzer = AnalyzerAgent()
        analysis = analyzer.analyze(
            current_data=scraped_data,
            previous_data=previous_data,
            keywords=monitor.keywords
        )

        # Create report
        report = Report(
            monitor_id=monitor.id,
            task_id=task.id,
            summary=analysis.get("summary", ""),
            trends=analysis.get("trends", []),
            key_events=analysis.get("key_events", []),
            sentiment_score=analysis.get("sentiment_score"),
            changes=analysis.get("changes", {})
        )
        db.add(report)

        # Update task status
        task.status = TaskStatus.COMPLETED
        task.completed_at = datetime.utcnow()
        db.commit()

        logger.info(f"Task {task_id} completed successfully")

    except Exception as e:
        logger.error(f"Error executing task {task_id}: {str(e)}")
        task.status = TaskStatus.FAILED
        task.error_message = str(e)
        task.completed_at = datetime.utcnow()
        db.commit()

    finally:
        db.close()

@shared_task
def schedule_pending_tasks():
    """Check for pending tasks that should be executed"""
    db = SessionLocal()

    try:
        now = datetime.utcnow()

        # Find tasks that are due
        pending_tasks = db.query(MonitorTask).filter(
            MonitorTask.status == TaskStatus.PENDING,
            MonitorTask.scheduled_at <= now
        ).all()

        for task in pending_tasks:
            logger.info(f"Scheduling task {task.id}")
            execute_monitor_task.delay(task.id)

    finally:
        db.close()
