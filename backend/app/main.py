from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import monitors, reports, tasks, chat
from app.core.config import settings

app = FastAPI(
    title="Paradise API",
    description="AI-Powered Continuous Research & Monitoring System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(monitors.router, prefix="/api/monitors", tags=["monitors"])
app.include_router(reports.router, prefix="/api/reports", tags=["reports"])
app.include_router(tasks.router, prefix="/api/tasks", tags=["tasks"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])

@app.get("/")
async def root():
    return {"message": "Paradise API is running", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
