"""Daily digest fan-out worker and scheduler trigger."""

from arq.connections import RedisSettings, create_pool
import uuid

from sqlalchemy import select

from app.config import settings
from app.db.engine import AsyncSessionLocal
from app.models.notification_queue import NotificationQueue
from app.models.subscription import Subscription
from app.services.notifications import CHANNEL_JOBS, queue_daily_digest


async def generate_and_send_digest(ctx: dict) -> dict:
    queued = 0
    enqueued = 0
    redis = await create_pool(RedisSettings.from_dsn(settings.REDIS_URL))
    try:
        async with AsyncSessionLocal() as session:
            subscription_ids = list(
                (
                    await session.scalars(
                        select(Subscription.id).where(
                            Subscription.is_active.is_(True),
                            Subscription.status == "active",
                        )
                    )
                ).all()
            )
        for subscription_id in subscription_ids:
            queue_ids = await queue_daily_digest(subscription_id)
            queued += len(queue_ids)
            for queue_id in queue_ids:
                async with AsyncSessionLocal() as session:
                    channel = await session.scalar(
                        select(NotificationQueue.channel).where(
                            NotificationQueue.id == uuid.UUID(queue_id)
                        )
                    )
                worker_name = CHANNEL_JOBS.get(channel or "")
                if channel == "sms":
                    worker_name = "send_sms_digest"
                if worker_name:
                    await redis.enqueue_job(worker_name, queue_id)
                    enqueued += 1
        return {"subscriptions": len(subscription_ids), "queued": queued, "enqueued": enqueued}
    finally:
        await redis.aclose()


async def trigger_daily_digest() -> dict:
    redis = await create_pool(RedisSettings.from_dsn(settings.REDIS_URL))
    try:
        job = await redis.enqueue_job("generate_and_send_digest")
        return {"enqueued": bool(job)}
    finally:
        await redis.aclose()
