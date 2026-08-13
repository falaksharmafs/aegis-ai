from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class WeatherOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    location: str
    latitude: float
    longitude: float
    temperature: Optional[float]
    humidity: Optional[float]
    rainfall_mm: Optional[float]
    wind_speed_kmh: Optional[float]
    condition: Optional[str]
    flood_risk: str
    recorded_at: datetime
