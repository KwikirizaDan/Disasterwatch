"""Authenticated payment endpoints."""

import uuid

from fastapi import APIRouter, Header, HTTPException, Query, status
from sqlalchemy import func, select

from app.dependencies import CurrentUser, DbSession
from app.models.payment import Payment
from app.schemas.payment import PaymentInitiate, PaymentList, PaymentOut
from app.services.flutterwave import (
    PaymentConfigurationError,
    PaymentProviderError,
    FlutterwaveService,
)
from app.utils.idempotency import validate_idempotency_key


router = APIRouter()
service = FlutterwaveService()


@router.post("/initiate", response_model=PaymentOut, status_code=status.HTTP_201_CREATED)
async def initiate_payment(
    payload: PaymentInitiate,
    user: CurrentUser,
    db: DbSession,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
):
    try:
        key = validate_idempotency_key(idempotency_key)
        payment, replayed = await service.initiate(db, user, payload, key)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except PaymentConfigurationError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except PaymentProviderError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    payment.payment_metadata = {**payment.payment_metadata, "idempotent_replay": replayed}
    return payment


@router.get("/me/payments", response_model=PaymentList)
async def list_my_payments(
    user: CurrentUser,
    db: DbSession,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    total = await db.scalar(
        select(func.count()).select_from(Payment).where(Payment.user_id == user.id)
    )
    payments = (
        await db.scalars(
            select(Payment)
            .where(Payment.user_id == user.id)
            .order_by(Payment.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
    ).all()
    return {"items": payments, "total": int(total or 0)}


@router.get("/{payment_id}", response_model=PaymentOut)
async def get_payment(payment_id: uuid.UUID, user: CurrentUser, db: DbSession):
    payment = await db.scalar(
        select(Payment).where(Payment.id == payment_id, Payment.user_id == user.id)
    )
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    return payment
