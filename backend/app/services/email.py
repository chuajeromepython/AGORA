"""Sends email through Brevo's transactional API."""
import html
import logging

import httpx

from app.core.config import settings

log = logging.getLogger("agora.email")

BREVO_URL = "https://api.brevo.com/v3/smtp/email"


class EmailSendError(Exception):
    """The email could not be sent (Brevo unreachable, or it rejected the message)."""


def send_verification_code(to_email: str, school_name: str, code: str, ttl_minutes: int) -> None:
    if not settings.brevo_api_key or not settings.brevo_sender_email:
        # Dev mode: no Brevo settings, so show the code here instead of emailing it.
        log.warning("DEV MODE (Brevo not configured). Verification code for %s: %s", to_email, code)
        return

    school = html.escape(school_name)
    payload = {
        "sender": {"name": settings.brevo_sender_name, "email": settings.brevo_sender_email},
        "to": [{"email": to_email}],
        "subject": f"Your AGORA verification code: {code}",
        "htmlContent": f"""
<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;color:#111">
  <h2 style="color:#14532d;margin-bottom:8px">Verify your email</h2>
  <p>Someone requested AGORA access for <strong>{school}</strong> using this email address.
     Enter this code on the request page to confirm it:</p>
  <p style="font-size:32px;font-weight:bold;letter-spacing:8px;background:#f7fee7;
            padding:16px;text-align:center;border-radius:8px;color:#14532d">{code}</p>
  <p>This code expires in {ttl_minutes} minutes.</p>
  <p style="color:#555;font-size:13px">If you didn’t make this request, you can ignore this
     email. No account has been created.</p>
</div>""",
        "textContent": (
            f"Your AGORA verification code is {code}.\n\n"
            f"It confirms the access request for {school_name} and expires in {ttl_minutes} minutes.\n"
            "If you didn’t make this request, ignore this email."
        ),
    }
    try:
        resp = httpx.post(
            BREVO_URL,
            json=payload,
            headers={"api-key": settings.brevo_api_key, "accept": "application/json"},
            timeout=10,
        )
    except httpx.HTTPError as exc:
        log.error("Could not reach Brevo: %s", exc.__class__.__name__)
        raise EmailSendError("Could not reach Brevo") from exc
    if resp.status_code >= 300:
        # Brevo's error text explains problems such as an unverified sender; it never echoes the key.
        log.error("Brevo rejected the email (%s): %s", resp.status_code, resp.text[:300])
        raise EmailSendError(f"Brevo returned {resp.status_code}")