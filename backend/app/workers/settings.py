"""ARQ worker configuration."""

from arq.connections import RedisSettings

from app.config import settings
from app.workers.alert_worker import fan_out_alert, process_flutterwave_webhook
from app.workers.digest_worker import generate_and_send_digest
from app.workers.email_worker import send_email_alert
from app.workers.generic_worker import send_generic_alert
from app.workers.sms_worker import send_sms_alert, send_sms_digest
from app.workers.telegram_worker import send_telegram_alert
from app.workers.whatsapp_worker import send_whatsapp_alert


class WorkerSettings:
    functions = [
        send_sms_alert,
        send_sms_digest,
        send_whatsapp_alert,
        send_telegram_alert,
        send_generic_alert,
        send_email_alert,
        fan_out_alert,
        process_flutterwave_webhook,
        generate_and_send_digest,
    ]
    redis_settings = RedisSettings.from_dsn(settings.REDIS_URL)
    max_jobs = 20
    job_timeout = 45
    retry_jobs = True
    max_tries = 3
    keep_result = 3600
    poll_delay = 0.5
