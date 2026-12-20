from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./agora.db"
    secret_key: str = "dev-only-secret-change-me-before-deploying-0123456789"
    access_token_expire_minutes: int = 60
    frontend_origin: str = "http://localhost:5173"

    # Brevo (transactional email). Leave blank for dev mode: codes print in the console.
    brevo_api_key: str = ""
    brevo_sender_email: str = ""
    brevo_sender_name: str = "AGORA"

    # Landing page contact form. Messages are sent FROM this address (it must be a verified
    # sender in Brevo) and delivered to the recipient, which defaults to the same inbox.
    contact_sender_email: str = "matienzo.dentalclinic@gmail.com"
    contact_sender_name: str = "AGORA Contact Form"
    contact_recipient_email: str = "matienzo.dentalclinic@gmail.com"

    # Email verification code (Request Access)
    verification_code_ttl_minutes: int = 10
    verification_max_attempts: int = 5
    verification_resend_cooldown_seconds: int = 60
    verification_max_sends_per_hour: int = 5

    # Testing only: this address can be submitted again and again. Leave blank in production.
    test_emails: str = ""  # comma-separated


settings = Settings()
