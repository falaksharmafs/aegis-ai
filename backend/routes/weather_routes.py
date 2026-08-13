from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from core.dependencies import get_current_user
from schemas.weather_schema import WeatherOut
from services import weather_service

router = APIRouter(prefix="/weather", tags=["Weather"])


@router.get("", response_model=list[WeatherOut])
def get_weather(
    location: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return weather_service.get_latest_weather(db, location=location)
