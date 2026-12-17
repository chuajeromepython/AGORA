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
<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;color:#111;line-height:1.5">
  <h2 style="color:#14532d;margin-bottom:8px">Confirm your AGORA access request</h2>
  <p>Hello,</p>
  <p>A request for AGORA access was submitted for <strong>{school}</strong> using this
     email address. To confirm that this address is yours, enter the code below on the
     AGORA request page.</p>
  <p style="font-size:32px;font-weight:bold;letter-spacing:8px;background:#f7fee7;
            padding:16px;text-align:center;border-radius:8px;color:#14532d">{code}</p>
  <p>The code expires in <strong>{ttl_minutes} minutes</strong>. Please don’t share it with anyone.</p>
  <p><strong>What happens next:</strong> once your email is confirmed, our team will review
     the request and contact you about the next steps.</p>
  <hr style="border:none;border-top:1px solid #ddd;margin:24px 0">
  <p style="color:#555;font-size:13px"><strong>Didn’t make this request?</strong> You can safely
     ignore this email. Nothing happens unless the code is entered, and no account is created.</p>
  <p style="color:#888;font-size:12px">This is an automated message from AGORA. Please don’t reply to it.</p>
</div>""",
        "textContent": (
            "Confirm your AGORA access request\n\n"
            f"A request for AGORA access was submitted for {school_name} using this email address. "
            "To confirm that this address is yours, enter this code on the AGORA request page:\n\n"
            f"    {code}\n\n"
            f"The code expires in {ttl_minutes} minutes. Please don’t share it with anyone.\n\n"
            "What happens next: once your email is confirmed, our team will review the request "
            "and contact you about the next steps.\n\n"
            "Didn’t make this request? You can safely ignore this email. Nothing happens unless "
            "the code is entered, and no account is created.\n\n"
            "This is an automated message from AGORA. Please don’t reply to it."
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