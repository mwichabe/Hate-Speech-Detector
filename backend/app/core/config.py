from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "Hate Speech Detection API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    DATABASE_URL: str = "postgresql://postgres:password@localhost:5432/hate_speech_db"

    SECRET_KEY: str = "your-super-secret-key-change-in-production-min-32-chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    ALLOWED_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]

    MODEL_NAME: str = "unitary/toxic-bert"
    MODEL_CACHE_DIR: str = "./model_cache"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
