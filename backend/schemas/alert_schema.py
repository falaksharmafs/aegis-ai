from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class AlertCreate(BaseModel):
    title: str
    description: Optional[str] = None
    alert_type: str  # fire | flood | earthquake | storm | other
    severity: str = "medium"  # low | medium | high | critical
    latitude: float
    longitude: float
    incident_id: Optional[int] = None


class AlertOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: Optional[str]
    alert_type: str
    severity: str
    latitude: float
    longitude: float
    status: str
    incident_id: Optional[int]
    created_at: datetime
