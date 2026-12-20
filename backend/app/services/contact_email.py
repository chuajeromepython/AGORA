"""Email for the landing page contact form."""
import html
import logging

import httpx

from app.core.config import settings
from app.services.email import BREVO_URL, EmailSendError

log = logging.getLogger("agora.email")


def send_contact_message(
    full_name: str,
    email: str,
    role: str,
    institution: str,
    subject: str,
    message: str,
) -> None:
    """Email a contact form message to the AGORA inbox.

    The message is sent FROM the configured contact sender. The visitor's address goes in
    Reply-To, so pressing Reply in the inbox answers the visitor directly.
    """
    mail_subject = f"[AGORA Contact] {subject} - {full_name}"
    text = (
        f"New message from the AGORA contact form\n\n"
        f"Name: {full_name}\n"
        f"Email: {email}\n"
        f"Role: {role}\n"
        f"Institution: {institution}\n"
        f"Subject: {subject}\n\n"
        f"Message:\n{message}\n"
    )

    if not settings.brevo_api_key:
        log.warning("DEV MODE (Brevo not configured). Contact form message:\n%s", text)
        return

    rows = [
        ("Name", full_name),
        ("Email", email),
        ("Role", role),
        ("Institution", institution),
        ("Subject", subject),
    ]
    table = "".join(
        f'<tr><td style="padding:4px 12px 4px 0;color:#555"><strong>{label}</strong></td>'
        f"<td>{html.escape(value)}</td></tr>"
        for label, value in rows
    )
    body = html.escape(message).replace("\n", "<br>")
    payload = {
        "sender": {"name": settings.contact_sender_name, "email": settings.contact_sender_email},
        "to": [{"email": settings.contact_recipient_email}],
        "replyTo": {"name": full_name, "email": email},
        "subject": mail_subject,
        "htmlContent": f"""
<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111;line-height:1.5">
  <h2 style="color:#14532d;margin-bottom:8px">New message from the AGORA contact form</h2>
  <table style="border-collapse:collapse;font-size:14px">{table}</table>
  <p style="margin:16px 0 4px;color:#555"><strong>Message</strong></p>
  <div style="background:#f7fee7;padding:14px 16px;border-radius:8px">{body}</div>
  <p style="color:#888;font-size:12px;margin-top:20px">Press Reply to answer {html.escape(full_name)} directly.</p>
</div>""",
        "textContent": text,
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
        log.error("Brevo rejected the email (%s): %s", resp.status_code, resp.text[:300])
        raise EmailSendError(f"Brevo returned {resp.status_code}")