"""Africa's Talking USSD callback."""

from fastapi import APIRouter, Form
from fastapi.responses import PlainTextResponse

from app.services.ussd import USSDService


router = APIRouter()
service = USSDService()


@router.post("/ussd", response_class=PlainTextResponse)
async def ussd_handler(
    sessionId: str = Form(...),
    serviceCode: str = Form(...),
    phoneNumber: str = Form(...),
    text: str = Form(default=""),
) -> PlainTextResponse:
    response = await service.handle(
        session_id=sessionId,
        phone=phoneNumber,
        text=text,
    )
    return PlainTextResponse(response, media_type="text/plain")
