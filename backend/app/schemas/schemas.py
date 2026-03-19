from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from app.models.models import MonitorStatus, TaskStatus

class MonitorCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    keywords: List[str] = Field(..., min_items=1)
    platforms: List[str] = Field(..., min_items=1)
    total_duration_hours: int = Field(..., ge=10)  # At least 10 hours

class MonitorResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    keywords: List[str]
    platforms: List[str]
    total_duration_hours: int
    interval_hours: float
    status: MonitorStatus
    created_at: datetime
    started_at: Optional[datetime]
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True

class TaskResponse(BaseModel):
    id: int
    monitor_id: int
    execution_number: int
    status: TaskStatus
    scheduled_at: datetime
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    error_message: Optional[str]

    class Config:
        from_attributes = True

class ReportResponse(BaseModel):
    id: int
    monitor_id: int
    task_id: Optional[int]
    summary: Optional[str]
    trends: Optional[list]
    key_events: Optional[list]
    sentiment_score: Optional[float]
    changes: Optional[dict]
    created_at: datetime

    class Config:
        from_attributes = True
