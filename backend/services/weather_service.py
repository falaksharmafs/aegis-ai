from typing import Optional

import httpx
from sqlalchemy.orm import Session

from config import settings
from models.weather import Weather


def get_latest_weather(db: Session, location: Optional[str] = None, limit: int = 10) -> list[Weather]:
    query = db.query(Weather)
    if location:
        query = query.filter(Weather.location.ilike(f"%{location}%"))
    return query.order_by(Weather.recorded_at.desc()).limit(limit).all()


def fetch_external_weather(latitude: float, longitude: float) -> Optional[dict]:
    """Calls OpenWeatherMap-style current-weather API. Returns None if no API key
    is configured or the request fails, so callers (e.g. the Weather Agent in
    Phase 8) can gracefully fall back to DB-cached data."""
    if not settings.WEATHER_API_KEY:
        return None

    try:
        response = httpx.get(
            "https://api.openweathermap.org/data/2.5/weather",
            params={
                "lat": latitude,
                "lon": longitude,
                "appid": settings.WEATHER_API_KEY,
                "units": "metric",
            },
            timeout=5.0,
        )
        response.raise_for_status()
        data = response.json()
        return {
            "temperature": data.get("main", {}).get("temp"),
            "humidity": data.get("main", {}).get("humidity"),
            "wind_speed_kmh": (data.get("wind", {}).get("speed") or 0) * 3.6,
            "condition": (data.get("weather") or [{}])[0].get("main", "unknown"),
            "rainfall_mm": data.get("rain", {}).get("1h", 0.0),
        }
    except httpx.HTTPError:
        return None
