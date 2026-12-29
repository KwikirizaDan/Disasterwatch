"""Authenticated subscription management."""

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.dependencies import CurrentUser, DbSession
from app.models.district import District
from app.models.event_category import EventCategory
from app.models.subscription import Subscription
from app.schemas.subscription import SubscriptionOut, SubscriptionUpsert
from app.utils.security import normalize_ug_phone


router = APIRouter()


async def _current_subscription(db: DbSession, user_id) -> Subscription | None:
    return await db.scalar(
        select(Subscription)
        .where(Subscription.user_id == user_id)
        .order_by(Subscription.created_at.desc())
        .limit(1)
    )


@router.get("/subscription", response_model=SubscriptionOut)
async def get_subscription(user: CurrentUser, db: DbSession):
    subscription = await _current_subscription(db, user.id)
    if subscription:
        return subscription
    subscription = Subscription(
        user_id=user.id,
        phone=user.phone,
        phone_number=user.phone,
        email=user.email,
        plan="free",
        status="active",
        is_active=True,
        channels=["sms"],
    )
    db.add(subscription)
    await db.flush()
    return subscription


@router.post("/subscription", response_model=SubscriptionOut)
async def update_subscription(
    payload: SubscriptionUpsert,
    user: CurrentUser,
    db: DbSession,
):
    subscription = await _current_subscription(db, user.id)
    if subscription is None:
        if payload.plan != "free":
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail="Complete a payment before activating a paid plan",
            )
        subscription = Subscription(user_id=user.id, plan="free")
        db.add(subscription)
    elif payload.plan != "free" and subscription.plan == "free":
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Complete a payment before activating a paid plan",
        )

    if payload.district_ids:
        found = set(
            (
                await db.scalars(
                    select(District.id).where(
                        District.id.in_(payload.district_ids),
                        District.is_active.is_(True),
                    )
                )
            ).all()
        )
        missing = set(payload.district_ids) - found
        if missing:
            raise HTTPException(status_code=422, detail="One or more districts do not exist")

    if payload.categories:
        found_categories = set(
            (
                await db.scalars(
                    select(EventCategory.slug).where(
                        EventCategory.slug.in_(payload.categories),
                        EventCategory.is_active.is_(True),
                    )
                )
            ).all()
        )
        missing_categories = set(payload.categories) - found_categories
        if missing_categories:
            raise HTTPException(
                status_code=422,
                detail=f"Unknown categories: {', '.join(sorted(missing_categories))}",
            )

    phone = payload.phone or payload.whatsapp_phone
    try:
        normalized_phone = normalize_ug_phone(phone) if phone else user.phone
        normalized_whatsapp = (
            normalize_ug_phone(payload.whatsapp_phone) if payload.whatsapp_phone else None
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    subscription.phone = normalized_phone
    subscription.phone_number = normalized_phone
    subscription.whatsapp_phone = normalized_whatsapp
    subscription.telegram_chat_id = payload.telegram_chat_id
    subscription.email = payload.email or user.email
    subscription.district_ids = payload.district_ids
    subscription.categories = payload.categories
    subscription.channels = payload.channels
    subscription.preferred_language = payload.preferred_language
    subscription.min_severity = payload.min_severity
    subscription.plan = payload.plan if payload.plan == "free" else subscription.plan
    subscription.status = "active"
    subscription.is_active = True
    subscription.unsubscribed_at = None
    await db.flush()
    await db.refresh(subscription)
    return subscription


@router.delete("/subscription", status_code=status.HTTP_204_NO_CONTENT)
async def delete_subscription(user: CurrentUser, db: DbSession):
    """Unsubscribe and erase the contact details (AUTH.md § 7). Payments keep their record."""
    subscriptions = (await db.scalars(select(Subscription).where(Subscription.user_id == user.id))).all()
    for subscription in subscriptions:
        await db.delete(subscription)
    await db.flush()
