from sqlalchemy import Column, Integer, String, DateTime, JSON, ForeignKey, Enum, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
import enum

class MonitorStatus(str, enum.Enum):
    ACTIVE = "active"
    PAUSED = "paused"
    COMPLETED = "completed"

class TaskStatus(str, enum.Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"

class Monitor(Base):
    __tablename__ = "monitors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String)
    keywords = Column(JSON)  # List of keywords to track
    platforms = Column(JSON)  # List of platforms to scrape

    # Time configuration
    total_duration_hours = Column(Integer, nullable=False)  # Total monitoring period
    interval_hours = Column(Float, nullable=False)  # Calculated as total_duration / 10

    status = Column(Enum(MonitorStatus), default=MonitorStatus.ACTIVE)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    started_at = Column(DateTime(timezone=True))
    completed_at = Column(DateTime(timezone=True))

    # Relationships
    tasks = relationship("MonitorTask", back_populates="monitor")
    reports = relationship("Report", back_populates="monitor")

class MonitorTask(Base):
    __tablename__ = "monitor_tasks"

    id = Column(Integer, primary_key=True, index=True)
    monitor_id = Column(Integer, ForeignKey("monitors.id"))

    execution_number = Column(Integer)  # 1-10 for the 10 checkpoints
    status = Column(Enum(TaskStatus), default=TaskStatus.PENDING)

    scheduled_at = Column(DateTime(timezone=True), nullable=False)
    started_at = Column(DateTime(timezone=True))
    completed_at = Column(DateTime(timezone=True))

    # Results
    data_collected = Column(JSON)  # Raw scraped data
    error_message = Column(String)

    # Relationships
    monitor = relationship("Monitor", back_populates="tasks")

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    monitor_id = Column(Integer, ForeignKey("monitors.id"))
    task_id = Column(Integer, ForeignKey("monitor_tasks.id"))

    # Analysis results
    summary = Column(String)
    trends = Column(JSON)  # Identified trends
    key_events = Column(JSON)  # Important events
    sentiment_score = Column(Float)

    # Comparison with previous
    changes = Column(JSON)  # What changed since last report

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    monitor = relationship("Monitor", back_populates="reports")
