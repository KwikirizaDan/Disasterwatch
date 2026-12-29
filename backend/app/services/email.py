"""Outbound email through Resend, shared by sign-in links and alert emails.

API reference: https://resend.com/docs/api-reference/emails/send-email
Never log recipients, links or codes.
"""

from html import escape
from typing import Any

import httpx

from app.config import settings


class EmailNotConfiguredError(RuntimeError):
    """RESEND_API_KEY or EMAIL_FROM is missing."""


class EmailSendError(RuntimeError):
    """Resend refused the email. The message never holds the recipient or body."""


def email_configured() -> bool:
    return bool(settings.RESEND_API_KEY and settings.EMAIL_FROM)


async def send_email(
    to: str,
    subject: str,
    html: str,
    text: str,
    *,
    idempotency_key: str | None = None,
    transport: httpx.AsyncBaseTransport | None = None,
) -> str | None:
    """Send one email and return Resend's email id."""
    if not email_configured():
        raise EmailNotConfiguredError("Resend is not configured")
    headers = {"Authorization": f"Bearer {settings.RESEND_API_KEY}"}
    if idempotency_key:
        headers["Idempotency-Key"] = idempotency_key[:256]
    body: dict[str, Any] = {
        "from": settings.EMAIL_FROM,
        "to": [to],
        "subject": subject,
        "html": html,
        "text": text,
    }
    if settings.EMAIL_REPLY_TO:
        body["reply_to"] = [settings.EMAIL_REPLY_TO]
    async with httpx.AsyncClient(
        base_url=settings.RESEND_BASE_URL, timeout=20, transport=transport
    ) as client:
        response = await client.post("/emails", json=body, headers=headers)
    if response.status_code >= 400:
        try:
            reason = response.json().get("message")
        except ValueError:
            reason = None
        raise EmailSendError(f"Resend refused the email ({response.status_code}): {reason or 'unknown reason'}")
    return (response.json() or {}).get("id")


def _layout(heading: str, body_html: str, footer: str) -> str:
    """A plain, accessible single-column email that renders in every client."""
    return f"""<!DOCTYPE html>
<html lang="en"><body style="margin:0;background:#f3f5f2;font-family:Arial,Helvetica,sans-serif;color:#17231b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:6px;border:1px solid #dfe6df">
<tr><td style="background:#0f5132;color:#ffffff;padding:16px 24px;font-size:15px;font-weight:bold;border-radius:6px 6px 0 0">{escape(settings.SUPERTOKENS_APP_NAME)}</td></tr>
<tr><td style="padding:24px">
<h1 style="margin:0 0 12px;font-size:20px;line-height:1.3">{escape(heading)}</h1>
{body_html}
</td></tr>
<tr><td style="padding:16px 24px;border-top:1px solid #dfe6df;font-size:12px;line-height:1.5;color:#55635a">{escape(footer)}</td></tr>
</table></td></tr></table></body></html>"""


def sign_in_email(link: str | None, code: str | None, minutes: int) -> tuple[str, str, str]:
    """Subject, HTML and text for a sign-in link (and code) email."""
    app = settings.SUPERTOKENS_APP_NAME
    subject = f"Your {app} sign-in link"
    parts_html, parts_text = [], []
    if link:
        parts_html.append(
            f'<p style="margin:0 0 20px;font-size:15px;line-height:1.5">Select the button to sign in. '
            f"It works once and expires in {minutes} minutes.</p>"
            f'<p style="margin:0 0 20px"><a href="{escape(link, quote=True)}" '
            f'style="display:inline-block;background:#0f5132;color:#ffffff;text-decoration:none;'
            f'font-weight:bold;padding:12px 20px;border-radius:4px">Sign in to {escape(app)}</a></p>'
        )
        parts_text.append(f"Sign in to {app} (expires in {minutes} minutes):\n{link}")
    if code:
        parts_html.append(
            f'<p style="margin:0 0 8px;font-size:14px">Or enter this code on the sign-in page:</p>'
            f'<p style="margin:0 0 20px;font-size:24px;font-weight:bold;letter-spacing:4px">{escape(code)}</p>'
        )
        parts_text.append(f"Or enter this code on the sign-in page: {code}")
    footer = "If you did not ask to sign in, ignore this email. Nobody can sign in without the link or code."
    return subject, _layout("Sign in", "".join(parts_html), footer), "\n\n".join(parts_text + [footer])


def alert_email(title: str, message: str, link: str | None) -> tuple[str, str, str]:
    """Subject, HTML and text for an approved alert."""
    paragraphs = "".join(
        f'<p style="margin:0 0 12px;font-size:15px;line-height:1.5">{escape(line)}</p>'
        for line in message.splitlines()
        if line.strip()
    )
    if link:
        paragraphs += (
            f'<p style="margin:8px 0 0"><a href="{escape(link, quote=True)}" style="color:#0f5132;font-weight:bold">'
            "See the event on the map</a></p>"
        )
    footer = "You get these alerts because you subscribed. Manage alerts from your account page."
    text = "\n\n".join(filter(None, [message, link and f"See the event: {link}", footer]))
    return f"Alert: {title}", _layout(title, paragraphs, footer), text
