from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./campusbite.db"
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"
    AI_RATE_LIMIT_PER_MINUTE: int = 10
    CORS_ORIGINS: str = "http://localhost:5173"
    
    REMINDER_AFTER_MINUTES: int = 15
    REMINDER_CHECK_INTERVAL_SECONDS: int = 60

    AI_MOCK_MODE: bool = False

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()