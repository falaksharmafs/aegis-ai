from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class HospitalOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    address: Optional[str]
    latitude: float
    longitude: float
    total_beds: int
    available_beds: int
    contact_number: Optional[str]
    specialties: Optional[str]
    updated_at: datetime
