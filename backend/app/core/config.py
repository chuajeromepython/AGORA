from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./agora.db"
    secret_key: str = "dev-only-secret-change-me-before-deploying-0123456789"
    access_token_expire_minutes: int = 60
    frontend_origin: str = "http://localhost:5173"


settings = Settings()
