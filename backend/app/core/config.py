from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    # API
    API_V1_STR: str = "/api"
    PROJECT_NAME: str = "Paradise"

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173", "https://xn--mxa.site", "http://xn--mxa.site"]

    # Database
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/paradise"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # Celery
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/2"

    # OpenAI API
    OPENAI_API_KEY: str = ""
    OPENAI_BASE_URL: str = "https://api.oaipro.com/v1"
    OPENAI_MODEL: str = "gpt-5.2-2025-12-11"

    # Monitoring
    MIN_INTERVAL_HOURS: int = 1  # Minimum time between checks

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
