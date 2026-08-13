from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class ResourceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    resource_type: str
    name: str
    quantity: int
    status: str
    latitude: Optional[float]
    longitude: Optional[float]
    updated_at: datetime
