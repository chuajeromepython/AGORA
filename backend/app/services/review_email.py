"""Emails for the ID review steps: meeting invitation, approval and rejection."""
import html
import logging

import httpx

from app.core.config import settings
from app.services.email import BREVO_URL, EmailSendError

log = logging.getLogger("agora.email")


def _send(to_email: str, subject: str, paragraphs: list[str]) -> None:
    text = "\n\n".join(paragraphs)
    if not settings.brevo_api_key or not settings.brevo_sender_email:
        log.warning("DEV MODE (Brevo not configured). Email to %s: %s\n%s", to_email, subject, text)
        return

    body = "".join(
        f"<p>{html.escape(p).replace(chr(10), '<br>')}</p>" for p in paragraphs
    )
    payload = {
        "sender": {"name": settings.brevo_sender_name, "email": settings.brevo_sender_email},
        "to": [{"email": to_email}],
        "subject": subject,
        "htmlContent": f'<div style="font-family:Arial,sans-serif;line-height:1.5">{body}</div>',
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
        raise EmailSendError("Could not reach Brevo") from exc
    if resp.status_code >= 300:
        log.error("Brevo rejected the email (%s): %s", resp.status_code, resp.text[:300])
        raise EmailSendError(f"Brevo returned {resp.status_code}")


def send_meeting_invite(to_email: str, school: str, meet_link: str, schedule: str, note: str) -> None:
    paragraphs = [
        "Hello,",
        f"We have reviewed the IDs submitted for {school}. The next step is a short online "
        "appointment so we can confirm your identity.",
        f"Schedule: {schedule} (Philippine time)\nGoogle Meet link: {meet_link}",
        "Please join on time and have both IDs you uploaded with you.",
    ]
    if note:
        paragraphs.append(note)
    paragraphs.append("Thank you,\nThe AGORA Team")
    _send(to_email, "Your AGORA verification appointment", paragraphs)


def send_decision(
    to_email: str, school: str, approved: bool, note: str,
    credentials: tuple[str, str] | None = None,
) -> None:
    if approved:
        username, password = credentials
        login_url = f"{settings.frontend_origin}/login"
        subject = "Congratulations! Your AGORA school account is ready"
        paragraphs = [
            "Hello,",
            f"Congratulations! {school} has been approved, and welcome to AGORA.",
            f"Account type: School Administrator\nUsername: {username}\nTemporary password: {password}",
            f"Log in here: {login_url}",
            "Please keep this email private and do not share your password.",
        ]
    else:
        subject = "Update on your AGORA access request"
        paragraphs = [
            "Hello,",
            f"We were not able to approve the access request for {school}.",
        ]
    if note:
        paragraphs.append(note)
    paragraphs.append("Thank you,\nThe AGORA Team")
    _send(to_email, subject, paragraphs)